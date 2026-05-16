import axios from 'axios';
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuid } from 'uuid';
import Patient from '../Models/Patient.js';
import Doctor from '../Models/Doctor.js';
import MedicalHistory from '../Models/MedicalHistory.js';
import Parameters from '../Models/parameterss.js';
import Appointment from '../Models/Appoinments.js';
import { uploadToIPFS, ipfsGatewayUrl } from './ipfsService.js';
import { getOrgConfig, submitTx } from './fabricService.js';

const OPENAI_API_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const DEFAULT_PROVIDER = (process.env.AI_PROVIDER || '').toLowerCase();
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const CHAT_MEMORY_LIMIT = 12;
const CHAT_MEMORY_TTL_MS = 30 * 60 * 1000;
const DEFAULT_CHAT_HOSPITAL_ID = 'HOSPITAL-001';
const chatSessionCache = new Map();

const buildPatientContext = async (patientId) => {
  if (!patientId) {
    return null;
  }

  const [patient, vitals, medicalHistory, appointments] = await Promise.all([
    Patient.findById(patientId)
      .select('fullname age sex bloodgroup email phone')
      .lean(),
    Parameters.findOne({ patient_id: patientId })
      .sort({ updatedAt: -1 })
      .lean(),
    MedicalHistory.find({ patient_id: patientId })
      .sort({ date: -1 })
      .limit(5)
      .lean(),
    Appointment.find({ patientId })
      .sort({ date: -1 })
      .limit(5)
      .lean(),
  ]);

  return {
    patient,
    vitals: vitals
      ? {
          weight: vitals.weight,
          height: vitals.height,
          bloodSugar: vitals.blood_sugar,
          cholesterolLevel: vitals.cholesterol_level,
          pressureLevel: vitals.Pressure_level,
          notes: vitals.notes,
          updatedAt: vitals.updatedAt,
        }
      : null,
    medicalHistory: medicalHistory.map((entry) => ({
      date: entry.date,
      chiefComplaint: entry.chiefComplaint,
      identifications: entry.identifications,
      chronicDiseases: entry.chronicDiseases,
      allergies: entry.allergies,
      notes: entry.notes,
      riskLevel: entry.riskLevel,
      followUpDate: entry.followUpDate,
    })),
    appointments: appointments.map((entry) => ({
      appointmentId: entry.appointmentId,
      date: entry.date,
      status: entry.status,
      doctorId: entry.doctorId,
      hospitalId: entry.hospitalId,
      description: entry.description,
    })),
  };
};

const buildSystemPrompt = () => `
You are a hospital administrative and record-summary assistant.

You may:
- help patients understand existing records already present in the provided context
- summarize diseases or chronic conditions already documented in the record
- report existing measurements such as blood sugar, cholesterol, blood pressure, height, and weight
- help with appointment questions using only the provided appointment data
- ask short follow-up questions if needed to complete an appointment request

You must not:
- diagnose a disease
- predict a disease
- estimate future disease risk
- recommend treatment plans
- prescribe medication
- change medication dosage
- provide emergency triage beyond telling the patient to contact a licensed clinician or emergency services

Rules:
- Only use facts explicitly present in the supplied patient context.
- If information is missing, say that it is not available in the current records.
- If the user asks for diagnosis, prediction, or treatment, politely refuse and advise them to speak with a licensed clinician.
- Keep responses concise, supportive, and clear for patients.
- Return plain text only.
- Do not use Markdown formatting such as **bold**, bullets with *, headings with #, or tables.
`.trim();

const buildGeminiPrompt = ({ prompt, patientContext }) => `
${buildSystemPrompt()}

Patient context:
${JSON.stringify(patientContext || { note: 'No patient context was provided.' }, null, 2)}

User request:
${prompt}
`.trim();

const getChatCacheKey = ({ patientId, sessionId }) => {
  return `${patientId || 'anonymous'}:${sessionId || 'default'}`;
};

const pruneExpiredChatSessions = () => {
  const now = Date.now();

  for (const [key, value] of chatSessionCache.entries()) {
    if (now - value.updatedAt > CHAT_MEMORY_TTL_MS) {
      chatSessionCache.delete(key);
    }
  }
};

const getConversationHistory = ({ patientId, sessionId }) => {
  pruneExpiredChatSessions();
  const cacheKey = getChatCacheKey({ patientId, sessionId });
  const cachedSession = chatSessionCache.get(cacheKey);

  if (!cachedSession) {
    return [];
  }

  return cachedSession.history;
};

const saveConversationTurn = ({ patientId, sessionId, prompt, reply }) => {
  const cacheKey = getChatCacheKey({ patientId, sessionId });
  const existingHistory = getConversationHistory({ patientId, sessionId });
  const updatedHistory = [
    ...existingHistory,
    { role: 'user', content: prompt },
    { role: 'assistant', content: reply },
  ].slice(-CHAT_MEMORY_LIMIT);

  chatSessionCache.set(cacheKey, {
    history: updatedHistory,
    updatedAt: Date.now(),
  });
};

const buildConversationHistoryText = (history) => {
  if (!history.length) {
    return 'No previous chat messages.';
  }

  return history
    .map((entry, index) => `${index + 1}. ${entry.role.toUpperCase()}: ${entry.content}`)
    .join('\n');
};

const extractOutputText = (responseData) => {
  if (typeof responseData?.output_text === 'string' && responseData.output_text.trim()) {
    return responseData.output_text.trim();
  }

  const output = Array.isArray(responseData?.output) ? responseData.output : [];
  const chunks = [];

  for (const item of output) {
    if (!Array.isArray(item?.content)) {
      continue;
    }

    for (const contentItem of item.content) {
      if (contentItem?.type === 'output_text' && typeof contentItem.text === 'string') {
        chunks.push(contentItem.text);
      }
    }
  }

  return chunks.join('\n').trim();
};

const normalizeOpenAIError = (error) => {
  const status = error?.response?.status;
  const apiError = error?.response?.data?.error;
  const apiMessage = apiError?.message || error.message;
  const apiCode = apiError?.code || '';
  const apiType = apiError?.type || '';

  if (status === 429) {
    return {
      status: 429,
      message: 'OpenAI request limit reached. Check billing, quota, or project rate limits for this API key.',
      details: apiMessage,
      code: apiCode,
      type: apiType,
    };
  }

  if (status === 401) {
    return {
      status: 401,
      message: 'OpenAI API key is invalid or missing.',
      details: apiMessage,
      code: apiCode,
      type: apiType,
    };
  }

  if (status === 403) {
    return {
      status: 403,
      message: 'This OpenAI project does not have access to the requested model or resource.',
      details: apiMessage,
      code: apiCode,
      type: apiType,
    };
  }

  if (status === 400) {
    return {
      status: 400,
      message: 'OpenAI rejected the request payload.',
      details: apiMessage,
      code: apiCode,
      type: apiType,
    };
  }

  return {
    status: status || 500,
    message: 'OpenAI request failed.',
    details: apiMessage,
    code: apiCode,
    type: apiType,
  };
};

const normalizeGeminiError = (error) => {
  const status = error?.status || error?.response?.status || 500;
  const details = error?.message || 'Gemini request failed.';

  return {
    status,
    message: 'Gemini request failed.',
    details,
    code: error?.code || '',
    type: error?.name || '',
  };
};

const shouldUseGemini = () => {
  if (DEFAULT_PROVIDER === 'gemini') {
    return true;
  }

  return Boolean(process.env.GOOGLE_API_KEY) && !process.env.OPENAI_API_KEY;
};

const generateWithGemini = async ({ prompt, patientContext, conversationHistory }) => {
  if (!process.env.GOOGLE_API_KEY) {
    throw {
      status: 500,
      message: 'GOOGLE_API_KEY is not configured on the backend',
      details: 'Set GOOGLE_API_KEY in Backend/.env to use Gemini.',
      code: '',
      type: 'configuration_error',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: DEFAULT_GEMINI_MODEL });
    const result = await model.generateContent(`
${buildGeminiPrompt({ prompt, patientContext })}

Previous conversation:
${buildConversationHistoryText(conversationHistory)}
`.trim());
    const text = result?.response?.text?.()?.trim();

    if (!text) {
      throw new Error('Gemini response did not include any text output');
    }

    return {
      reply: text,
      model: DEFAULT_GEMINI_MODEL,
    };
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

const generateWithOpenAI = async ({ input }) => {
  if (!process.env.OPENAI_API_KEY) {
    throw {
      status: 500,
      message: 'OPENAI_API_KEY is not configured on the backend',
      details: 'Set OPENAI_API_KEY in Backend/.env to use OpenAI.',
      code: '',
      type: 'configuration_error',
    };
  }

  let response;

  try {
    response = await axios.post(
      OPENAI_API_URL,
      {
        model: DEFAULT_MODEL,
        input,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );
  } catch (error) {
    throw normalizeOpenAIError(error);
  }

  const reply = extractOutputText(response.data);

  if (!reply) {
    throw {
      status: 500,
      message: 'OpenAI response did not include any text output',
      details: 'The request succeeded but no assistant text was returned.',
      code: '',
      type: 'empty_response',
    };
  }

  return {
    reply,
    model: response.data.model || DEFAULT_MODEL,
  };
};

const safeJsonParse = (text) => {
  if (!text || typeof text !== 'string') {
    return null;
  }

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return null;
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return null;
    }
  }
};

const normalizeAvailabilityForPrompt = (availability = []) => {
  if (!Array.isArray(availability)) {
    return [];
  }

  return availability
    .map((entry) => ({
      date: entry.date,
      slots: Array.isArray(entry.slots) ? entry.slots.filter(Boolean) : [],
    }))
    .filter((entry) => entry.date && entry.slots.length > 0);
};

const normalizeDoctorText = (value, fallback) => {
  const text = String(value || '').trim();
  return text && text.toLowerCase() !== 'undefined' ? text : fallback;
};

const parseDoctorSelectionNumber = (prompt) => {
  const match = String(prompt || '').trim().match(/^(?:doctor\s*)?(?:#\s*)?(\d{1,2})\b/i);
  if (!match) {
    return null;
  }

  const index = Number(match[1]) - 1;
  return Number.isInteger(index) && index >= 0 ? index : null;
};

const getAppointmentDoctors = async () => {
  const doctors = await Doctor.find({})
    .select('fullname specialization hospital availability')
    .sort({ fullname: 1 })
    .limit(50)
    .lean();

  return doctors.map((doctor) => ({
    id: String(doctor._id),
    name: normalizeDoctorText(doctor.fullname, 'Doctor'),
    specialization: normalizeDoctorText(doctor.specialization, 'General'),
    hospital: normalizeDoctorText(doctor.hospital, DEFAULT_CHAT_HOSPITAL_ID),
    availability: normalizeAvailabilityForPrompt(doctor.availability),
  }));
};

const formatDoctorList = (doctors, limit = doctors.length) => {
  if (!doctors.length) {
    return 'No doctors are currently available in the system.';
  }

  return doctors
    .slice(0, limit)
    .map((doctor, index) => `${index + 1}. ${doctor.name} (${doctor.specialization})`)
    .join('\n');
};

const formatDoctorAvailability = (doctor) => {
  if (!doctor.availability.length) {
    return `${doctor.name} (${doctor.specialization})\nNo available slots listed.`;
  }

  const availableDates = doctor.availability
    .map((entry) => `${entry.date}\n${entry.slots.map((slot) => `- ${slot}`).join('\n')}`)
    .join('\n\n');

  return `${doctor.name} (${doctor.specialization})\n${availableDates}`;
};

const formatDoctorOptions = (doctors, limit = doctors.length) => {
  if (!doctors.length) {
    return 'No doctors are currently available in the system.';
  }

  return doctors
    .slice(0, limit)
    .map((doctor) => formatDoctorAvailability(doctor))
    .join('\n');
};

const buildAppointmentExtractionPrompt = ({ prompt, conversationHistory, doctors }) => `
You extract appointment booking actions for a hospital chat assistant.

Current date: ${new Date().toISOString().slice(0, 10)}
Available doctors:
${JSON.stringify(doctors, null, 2)}

Previous conversation:
${buildConversationHistoryText(conversationHistory)}

Latest user message:
${prompt}

Return only valid JSON with this exact shape:
{
  "wantsAppointment": true,
  "readyToBook": false,
  "doctorName": "",
  "doctorId": "",
  "specialization": "",
  "date": "",
  "time": "",
  "description": ""
}

Rules:
- Set wantsAppointment true only for appointment booking, scheduling, reservation, or doctor visit requests.
- Set readyToBook true only when the user directly asks to book/schedule now, or confirms a booking after the assistant asked for details.
- Use YYYY-MM-DD for date and HH:mm 24-hour time. Convert relative dates from the current date.
- Prefer doctorId when the user selected a doctor from the available doctors list.
- If a field is missing, return an empty string.
- Do not invent doctor names, doctor IDs, dates, or times.
`.trim();

const extractAppointmentRequest = async ({ prompt, conversationHistory, doctors }) => {
  const extractionPrompt = buildAppointmentExtractionPrompt({ prompt, conversationHistory, doctors });

  try {
    const result = shouldUseGemini()
      ? await generatePlainGemini(extractionPrompt)
      : await generateWithOpenAI({
          input: [
            {
              role: 'system',
              content: [{ type: 'input_text', text: 'Return only valid JSON. No markdown.' }],
            },
            {
              role: 'user',
              content: [{ type: 'input_text', text: extractionPrompt }],
            },
          ],
        });

    const parsed = safeJsonParse(result.reply);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (error) {
    console.warn('[chat appointment extraction] AI extraction failed:', error.message || error);
    return null;
  }
};

const generatePlainGemini = async (text) => {
  if (!process.env.GOOGLE_API_KEY) {
    throw {
      status: 500,
      message: 'GOOGLE_API_KEY is not configured on the backend',
      details: 'Set GOOGLE_API_KEY in Backend/.env to use Gemini.',
      code: '',
      type: 'configuration_error',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: DEFAULT_GEMINI_MODEL });
    const result = await model.generateContent(text);
    const reply = result?.response?.text?.()?.trim();

    if (!reply) {
      throw new Error('Gemini response did not include any text output');
    }

    return {
      reply,
      model: DEFAULT_GEMINI_MODEL,
    };
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

const findDoctorForAppointment = ({ doctors, extracted }) => {
  const doctorId = String(extracted?.doctorId || '').trim();
  const doctorName = String(extracted?.doctorName || '').trim().toLowerCase();
  const specialization = String(extracted?.specialization || '').trim().toLowerCase();

  if (doctorId) {
    const byId = doctors.find((doctor) => doctor.id === doctorId);
    if (byId) return byId;
  }

  if (doctorName) {
    const byName = doctors.find((doctor) => doctor.name.toLowerCase() === doctorName)
      || doctors.find((doctor) => doctor.name.toLowerCase().includes(doctorName));
    if (byName) return byName;
  }

  if (specialization) {
    const matches = doctors.filter((doctor) =>
      String(doctor.specialization || '').toLowerCase().includes(specialization)
    );
    if (matches.length === 1) {
      return matches[0];
    }
  }

  return null;
};

const getDoctorsMatchingRequest = ({ doctors, extracted }) => {
  const specialization = String(extracted?.specialization || '').trim().toLowerCase();
  const doctorName = String(extracted?.doctorName || '').trim().toLowerCase();

  if (doctorName) {
    return doctors.filter((doctor) => doctor.name.toLowerCase().includes(doctorName));
  }

  if (specialization) {
    return doctors.filter((doctor) =>
      String(doctor.specialization || '').toLowerCase().includes(specialization)
    );
  }

  return doctors;
};

const isSlotAvailable = (doctor, date, time) => {
  if (!Array.isArray(doctor.availability) || doctor.availability.length === 0) {
    return true;
  }

  const dayAvailability = doctor.availability.find((entry) => entry.date === date);
  if (!dayAvailability || !Array.isArray(dayAvailability.slots) || dayAvailability.slots.length === 0) {
    return false;
  }

  return dayAvailability.slots.includes(time);
};

const createChatAppointment = async ({ patientId, doctor, date, time, description, documentFile, mspId }) => {
  const appointmentDate = new Date(`${date}T${time}:00`);

  if (Number.isNaN(appointmentDate.getTime())) {
    return null;
  }

  const appointmentId = `APT-${uuid()}`;
  const hospitalId = doctor.hospital && doctor.hospital !== 'undefined'
    ? doctor.hospital
    : DEFAULT_CHAT_HOSPITAL_ID;
  let cid = '';
  let tempPath = documentFile?.path;

  try {
    console.log('[chatCreateAppointment] mspId:', mspId || 'Org1MSP');
    console.log('[chatCreateAppointment] appointmentId:', appointmentId);
    console.log('[chatCreateAppointment] patientId:', patientId);
    console.log('[chatCreateAppointment] doctorId:', doctor.id);
    console.log('[chatCreateAppointment] hospitalId:', hospitalId);
    console.log('[chatCreateAppointment] date:', appointmentDate.toISOString());

    if (documentFile) {
      console.log('[chatCreateAppointment] file exists:', fs.existsSync(tempPath), tempPath);
      console.log('[chatCreateAppointment] starting IPFS upload...');
      cid = await uploadToIPFS(tempPath, documentFile.originalname, { patientId, hospitalId });
      console.log(`[chatCreateAppointment] Uploaded to IPFS with CID: ${cid}`);
      if (tempPath && fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      tempPath = null;

      const orgConfig = getOrgConfig(mspId || 'Org1MSP');
      console.log('[chatCreateAppointment] about to call submitTx...');
      await submitTx(orgConfig, 'createAppointment', appointmentId, patientId, doctor.id, hospitalId, appointmentDate.toISOString(), cid);
      console.log('[chatCreateAppointment] submitTx done');
    } else {
      console.log('[chatCreateAppointment] no document attached; skipping IPFS upload and Fabric submitTx');
    }

    const appointment = await Appointment.create({
      appointmentId,
      patientId,
      doctorId: doctor.id,
      hospitalId,
      date: appointmentDate,
      description: description || 'Created by AI health assistant chat',
      status: 'PENDING',
      docCID: cid || undefined,
      docHistory: cid ? [{ cid, uploadedBy: mspId || 'Org1MSP', uploadedAt: new Date() }] : [],
      createdBy: documentFile ? (mspId || 'Org1MSP') : 'AI_CHAT',
    });
    console.log('[chatCreateAppointment] MongoDB saved');

    return appointment;
  } catch (error) {
    if (tempPath && fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    console.error('[chatCreateAppointment] FULL ERROR STACK:', error.stack || error.message);
    throw error;
  }
};

const removeTempUpload = (documentFile) => {
  if (documentFile?.path && fs.existsSync(documentFile.path)) {
    fs.unlinkSync(documentFile.path);
  }
};

const userDeclinedDocumentUpload = (prompt) => {
  return /\b(no|nope|nah|without|skip|none|not now|no file|no files|no document|no documents|no attachment|no attachments)\b/i.test(prompt);
};

const userWantsToUploadDocument = (prompt) => {
  return /\b(yes|yeah|yep|upload|attach|file|document|report|pdf|image)\b/i.test(prompt);
};

const assistantAskedForDocument = (history) => {
  return history
    .slice(-4)
    .some((entry) =>
      entry.role === 'assistant'
      && /\b(file|files|document|documents|attachment|attachments|upload)\b/i.test(entry.content)
    );
};

const assistantAskedForDoctorSelection = (history) => {
  return history
    .slice(-4)
    .some((entry) =>
      entry.role === 'assistant'
      && /\b(choose|select)\b/i.test(entry.content)
      && /\bdoctor\b/i.test(entry.content)
    );
};

const maybeHandleAppointmentAction = async ({ prompt, patientId, conversationHistory, documentFile, mspId }) => {
  const appointmentWords = /\b(appointment|appointement|book|schedule|reserve|visit|doctor)\b/i;
  const previousAssistantAskedForAppointment = conversationHistory
    .slice(-4)
    .some((entry) => entry.role === 'assistant' && appointmentWords.test(entry.content));
  const previousAssistantAskedForDocument = assistantAskedForDocument(conversationHistory);
  const previousAssistantAskedForDoctor = assistantAskedForDoctorSelection(conversationHistory);

  if (!appointmentWords.test(prompt) && !previousAssistantAskedForAppointment && !documentFile) {
    return null;
  }

  if (!patientId) {
    removeTempUpload(documentFile);
    return {
      reply: 'Please sign in as a patient before I book an appointment for you.',
      model: 'appointment-action',
    };
  }

  const doctors = await getAppointmentDoctors();
  const extracted = await extractAppointmentRequest({ prompt, conversationHistory, doctors });

  if (!extracted?.wantsAppointment && !previousAssistantAskedForAppointment && !documentFile) {
    return null;
  }

  if (!doctors.length) {
    removeTempUpload(documentFile);
    return {
      reply: 'I cannot book an appointment yet because no doctors are available in the system.',
      model: 'appointment-action',
    };
  }

  const selectedDoctorIndex = previousAssistantAskedForDoctor ? parseDoctorSelectionNumber(prompt) : null;
  let matchedDoctor = findDoctorForAppointment({ doctors, extracted });
  if (!matchedDoctor && selectedDoctorIndex !== null && doctors[selectedDoctorIndex]) {
    matchedDoctor = doctors[selectedDoctorIndex];
  }
  const date = String(extracted?.date || '').trim();
  const time = String(extracted?.time || '').trim();
  const readyToBook = Boolean(extracted?.readyToBook)
    || (previousAssistantAskedForDocument && userDeclinedDocumentUpload(prompt))
    || (previousAssistantAskedForDocument && Boolean(documentFile));

  if (!matchedDoctor) {
    removeTempUpload(documentFile);
    return {
      reply: documentFile
        ? `I received your document, but I still need you to choose a doctor before I can book the appointment. Please choose a doctor from this list, then attach the document again when I ask for files.\n${formatDoctorList(doctors)}`
        : `I can help book that. We have ${doctors.length} doctor${doctors.length === 1 ? '' : 's'} available. Please choose a doctor by name or number, then I will show that doctor's available times.\n${formatDoctorList(doctors)}`,
      model: 'appointment-action',
    };
  }

  if (!date || !time) {
    removeTempUpload(documentFile);
    return {
      reply: documentFile
        ? `I received your document, but I still need the appointment date and time. Please send the date and time from this doctor's availability, then attach the document again when I ask for files.\n${formatDoctorAvailability(matchedDoctor)}`
        : `You selected ${matchedDoctor.name} (${matchedDoctor.specialization}). Please choose a date and time from this doctor's availability.\n${formatDoctorAvailability(matchedDoctor)}`,
      model: 'appointment-action',
    };
  }

  if (!readyToBook) {
    removeTempUpload(documentFile);
    return {
      reply: documentFile
        ? `I have the details for ${matchedDoctor.name} on ${date} at ${time}. Please confirm and attach the document again when you want me to book this appointment.`
        : `I have the details for ${matchedDoctor.name} on ${date} at ${time}. Please confirm if you want me to book this appointment.`,
      model: 'appointment-action',
    };
  }

  if (!isSlotAvailable(matchedDoctor, date, time)) {
    removeTempUpload(documentFile);
    return {
      reply: `${matchedDoctor.name} is not available on ${date} at ${time}. Available options:\n${formatDoctorOptions([matchedDoctor], 1)}`,
      model: 'appointment-action',
    };
  }

  if (!documentFile && !userDeclinedDocumentUpload(prompt)) {
    if (previousAssistantAskedForDocument && userWantsToUploadDocument(prompt)) {
      return {
        reply: 'Please attach the file using the paperclip button, then send it here. If you prefer to book without a file, reply "no attachment".',
        model: 'appointment-action',
      };
    }

    return {
      reply: `Before I book it, do you have any files or reports to upload for this appointment? You can attach a file now, or reply "no attachment" to book without one.`,
      model: 'appointment-action',
    };
  }

  const appointment = await createChatAppointment({
    patientId,
    doctor: matchedDoctor,
    date,
    time,
    description: String(extracted?.description || '').trim(),
    documentFile,
    mspId,
  });

  if (!appointment) {
    return {
      reply: 'I could not understand that appointment date and time. Please send it like 2026-05-20 at 14:30.',
      model: 'appointment-action',
    };
  }

  return {
    reply: appointment.docCID
      ? `Done. I booked a pending appointment with ${matchedDoctor.name} on ${date} at ${time} and uploaded your document. Appointment ID: ${appointment.appointmentId}. Document URL: ${ipfsGatewayUrl(appointment.docCID)}.`
      : `Done. I booked a pending appointment with ${matchedDoctor.name} on ${date} at ${time}. Appointment ID: ${appointment.appointmentId}.`,
    model: 'appointment-action',
  };
};

export const generateHealthcareChatReply = async ({ prompt, patientId, sessionId, documentFile, mspId }) => {
  const patientContext = await buildPatientContext(patientId);
  const conversationHistory = getConversationHistory({ patientId, sessionId });
  const appointmentAction = await maybeHandleAppointmentAction({ prompt, patientId, conversationHistory, documentFile, mspId });

  if (appointmentAction) {
    saveConversationTurn({
      patientId,
      sessionId,
      prompt,
      reply: appointmentAction.reply,
    });

    return {
      reply: appointmentAction.reply,
      patientContext,
      model: appointmentAction.model,
    };
  }

  const input = [
    {
      role: 'system',
      content: [
        {
          type: 'input_text',
          text: buildSystemPrompt(),
        },
      ],
    },
    {
      role: 'user',
      content: [
        {
          type: 'input_text',
          text: `Patient context:\n${JSON.stringify(patientContext || { note: 'No patient context was provided.' }, null, 2)}`,
        },
        {
          type: 'input_text',
          text: `Previous conversation:\n${buildConversationHistoryText(conversationHistory)}`,
        },
        {
          type: 'input_text',
          text: `User request:\n${prompt}`,
        },
      ],
    },
  ];
  const result = shouldUseGemini()
    ? await generateWithGemini({ prompt, patientContext, conversationHistory })
    : await generateWithOpenAI({ input });

  saveConversationTurn({
    patientId,
    sessionId,
    prompt,
    reply: result.reply,
  });

  return {
    reply: result.reply,
    patientContext,
    model: result.model,
  };
};
