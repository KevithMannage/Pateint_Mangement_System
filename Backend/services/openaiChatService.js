import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Patient from '../Models/Patient.js';
import MedicalHistory from '../Models/MedicalHistory.js';
import Parameters from '../Models/parameterss.js';
import Appointment from '../Models/Appoinments.js';

const OPENAI_API_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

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
`.trim();

const buildGeminiPrompt = ({ prompt, patientContext }) => `
${buildSystemPrompt()}

Patient context:
${JSON.stringify(patientContext || { note: 'No patient context was provided.' }, null, 2)}

User request:
${prompt}
`.trim();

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

const generateWithGemini = async ({ prompt, patientContext }) => {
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
    const result = await model.generateContent(buildGeminiPrompt({ prompt, patientContext }));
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

export const generateHealthcareChatReply = async ({ prompt, patientId }) => {
  const patientContext = await buildPatientContext(patientId);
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
          text: `User request:\n${prompt}`,
        },
      ],
    },
  ];
  const result = await generateWithGemini({ prompt, patientContext })

  return {
    reply: result.reply,
    patientContext,
    model: result.model,
  };
};
