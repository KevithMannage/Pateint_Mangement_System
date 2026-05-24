import fs from 'fs';
import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';
import Appointment from '../Models/Appoinments.js';
import Doctor from '../Models/Doctor.js';
import Patient from '../Models/Patient.js';
import { uploadToIPFS, ipfsGatewayUrl } from '../services/ipfsService.js';
import { submitTx, evaluateTx, getOrgConfig } from '../services/fabricService.js';

// ── helper: get orgConfig from request header ────────────────────────────────
const resolveOrg = (req) => {
    const msp = req.headers['x-msp-id'] || 'Org1MSP';
    return { orgConfig: getOrgConfig(msp), mspId: msp };
};

const trySubmitTx = async (orgConfig, fnName, ...args) => {
    try {
        const result = await submitTx(orgConfig, fnName, ...args);
        return { ok: true, result };
    } catch (err) {
        return { ok: false, message: err.message };
    }
};

const formatDateKey = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const formatTimeKey = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return '';
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};

export const createAppointment = async (req, res) => {
    const { patientId, doctorId, hospitalId, date, description } = req.body;
    let tempPath = req.file?.path;

    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Document file is required' });
        }

        const { orgConfig, mspId } = resolveOrg(req);
        console.log('[createAppointment] mspId:', mspId);
        console.log('[createAppointment] file exists:', fs.existsSync(tempPath), tempPath);
        console.log('[createAppointment] starting IPFS upload...');

        const cid = await uploadToIPFS(tempPath, req.file.originalname, { patientId, hospitalId });
        console.log(`[createAppointment] Uploaded to IPFS with CID: ${cid}`);
        // fs.unlinkSync(tempPath);
        tempPath = null;

        const appointmentId = `APT-${uuid()}`;
        console.log('[createAppointment] about to call submitTx...');

        await submitTx(orgConfig, 'createAppointment', appointmentId, patientId, doctorId, hospitalId, date, cid);
        console.log('[createAppointment] submitTx done');

        const appointment = await Appointment.create({
            appointmentId,
            patientId,
            doctorId,
            hospitalId,
            date:       new Date(date),
            description,
            status:     'PENDING',
            docCID:     cid,
            docHistory: [{ cid, uploadedBy: mspId, uploadedAt: new Date() }],
            createdBy:  mspId,
        });
        console.log('[createAppointment] MongoDB saved');

        return res.status(201).json({
            success:       true,
            appointmentId,
            status:        'PENDING',
            docCID:        cid,
            documentUrl:   ipfsGatewayUrl(cid),
        });

    } catch (err) {
        if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        console.error('[createAppointment] FULL ERROR STACK:', err.stack);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /appointments
// List appointments with optional filters from MongoDB
// ────────────────────────────────────────────────────────────────────────────
export const getAppointments = async (req, res) => {
    try {
        const filter = {};
        if (req.query.patientId)  filter.patientId  = req.query.patientId;
        if (req.query.doctorId)   filter.doctorId   = req.query.doctorId;
        if (req.query.hospitalId) filter.hospitalId = req.query.hospitalId;
        if (req.query.status)     filter.status     = req.query.status;

        const appointments = await Appointment.find(filter).sort({ date: -1 }).limit(100).lean();
        const patientIds = [...new Set(appointments.map((appointment) => String(appointment.patientId || '')).filter(Boolean))];
        const validPatientIds = patientIds.filter((patientId) => mongoose.Types.ObjectId.isValid(patientId));
        const patients = validPatientIds.length > 0
            ? await Patient.find({ _id: { $in: validPatientIds } })
                .select('fullname email phone age national_id profileImage')
                .lean()
            : [];

        const patientMap = new Map(patients.map((patient) => [String(patient._id), patient]));
        const enrichedAppointments = appointments.map((appointment) => ({
            ...appointment,
            patient: patientMap.get(String(appointment.patientId)) || null,
        }));

        return res.json(enrichedAppointments);

    } catch (err) {
        console.error('[getAppointments]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /appointments/:id
// Get single appointment from MongoDB
// ────────────────────────────────────────────────────────────────────────────
export const getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ appointmentId: req.params.id });
        if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

        return res.json({
            ...appointment.toObject(),
            documentUrl: ipfsGatewayUrl(appointment.docCID),
        });

    } catch (err) {
        console.error('[getAppointmentById]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// POST /appointments/:id/confirm
// Doctor's org confirms the appointment — both orgs endorse on Fabric
// ────────────────────────────────────────────────────────────────────────────
export const confirmAppointment = async (req, res) => {
    try {
        const { orgConfig, mspId } = resolveOrg(req);
        const appointment = await Appointment.findOne({ appointmentId: req.params.id });

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        await submitTx(orgConfig, 'confirmAppointment', req.params.id);

        await Appointment.findOneAndUpdate(
            { appointmentId: req.params.id },
            { status: 'CONFIRMED', confirmedBy: mspId },
            { new: true }
        );

        const appointmentDate = formatDateKey(appointment.date);
        const appointmentTime = formatTimeKey(appointment.date);

        if (mongoose.Types.ObjectId.isValid(appointment.doctorId) && appointmentDate && appointmentTime) {
            await Doctor.updateOne(
                { _id: appointment.doctorId, 'availability.date': appointmentDate },
                { $pull: { 'availability.$.slots': appointmentTime } }
            );
        }

        return res.json({ success: true, status: 'CONFIRMED', confirmedBy: mspId });

    } catch (err) {
        console.error('[confirmAppointment]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// POST /appointments/:id/complete
// Mark appointment as completed
// ────────────────────────────────────────────────────────────────────────────
export const completeAppointment = async (req, res) => {
    try {
        const { orgConfig } = resolveOrg(req);

        await submitTx(orgConfig, 'completeAppointment', req.params.id);
        await Appointment.findOneAndUpdate({ appointmentId: req.params.id }, { status: 'COMPLETED' });

        return res.json({ success: true, status: 'COMPLETED' });

    } catch (err) {
        console.error('[completeAppointment]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// PUT /appointments/:id/document
// Upload a new document version — doctor uploads updated report
// ────────────────────────────────────────────────────────────────────────────
export const updateDocument = async (req, res) => {
    let tempPath = req.file?.path;
    try {
        if (!req.file) return res.status(400).json({ error: 'Document file is required' });

        const { orgConfig, mspId } = resolveOrg(req);

        const cid = await uploadToIPFS(tempPath, req.file.originalname, { appointmentId: req.params.id });
        fs.unlinkSync(tempPath);
        tempPath = null;

        await submitTx(orgConfig, 'updateDocument', req.params.id, cid);

        await Appointment.findOneAndUpdate(
            { appointmentId: req.params.id },
            {
                docCID: cid,
                $push: { docHistory: { cid, uploadedBy: mspId, uploadedAt: new Date() } },
            }
        );

        return res.json({ success: true, newDocCID: cid, documentUrl: ipfsGatewayUrl(cid) });

    } catch (err) {
        if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        console.error('[updateDocument]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /appointments/:id/verify?cid=bafybeig...
// Re-hash check — returns verified: false if document was tampered
// ────────────────────────────────────────────────────────────────────────────
export const verifyDocument = async (req, res) => {
    try {
        const { cid } = req.query;
        if (!cid) return res.status(400).json({ error: 'cid query param is required' });

        const { orgConfig } = resolveOrg(req);
        const result = await evaluateTx(orgConfig, 'verifyDocument', req.params.id, cid);

        return res.json(result);
        // { verified: true/false, onChainCID: '...', providedCID: '...' }

    } catch (err) {
        console.error('[verifyDocument]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// POST /appointments/:id/access
// Log a record access event to the immutable Fabric ledger
// ────────────────────────────────────────────────────────────────────────────
export const logAccess = async (req, res) => {
    try {
        const { accessorId, reason } = req.body;
        if (!accessorId || !reason) {
            return res.status(400).json({ error: 'accessorId and reason are required' });
        }

        const { orgConfig, mspId } = resolveOrg(req);

        await submitTx(orgConfig, 'logAccess', req.params.id, accessorId, reason);

        await Appointment.findOneAndUpdate(
            { appointmentId: req.params.id },
            { $push: { accessLog: { accessorId, accessorMSP: mspId, reason, accessedAt: new Date() } } }
        );

        return res.json({ success: true, message: 'Access logged on-chain' });

    } catch (err) {
        console.error('[logAccess]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /appointments/:id/history
// Full tamper-evident history directly from Fabric ledger
// ────────────────────────────────────────────────────────────────────────────
export const getAppointmentHistory = async (req, res) => {
    try {
        const { orgConfig } = resolveOrg(req);
        const history = await evaluateTx(orgConfig, 'getAppointmentHistory', req.params.id);
        return res.json(history);

    } catch (err) {
        console.error('[getAppointmentHistory]', err.message);
        return res.status(500).json({ error: err.message });
    }
};

export const cancelAppointment = async (req, res) => {
    try {
        const { orgConfig, mspId } = resolveOrg(req);

        const fabricResult = await trySubmitTx(orgConfig, 'cancelAppointment', req.params.id);
        if (!fabricResult.ok) {
            console.warn('[cancelAppointment] Fabric submit skipped:', fabricResult.message);
        }

        await Appointment.findOneAndUpdate(
            { appointmentId: req.params.id },
            { status: 'CANCELLED', cancelledBy: mspId, cancelledAt: new Date() },
            { new: true }
        );

        return res.json({
            success: true,
            status: 'CANCELLED',
            cancelledBy: mspId,
            blockchain: fabricResult.ok
                ? { status: 'SYNCED' }
                : { status: 'PENDING_SYNC', message: fabricResult.message },
        });

    } catch (err) {
        console.error('[cancelAppointment]', err.message);
        return res.status(500).json({ error: err.message });
    }
};
