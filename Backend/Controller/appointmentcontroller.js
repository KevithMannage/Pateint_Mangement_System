import fs from 'fs';
import { v4 as uuid } from 'uuid';
import Appointment from '../Models/Appoinments.js';
import { uploadToIPFS, ipfsGatewayUrl } from '../services/ipfsService.js';
import { submitTx, evaluateTx, getOrgConfig } from '../services/fabricService.js';

// ── helper: get orgConfig from request header ────────────────────────────────
const resolveOrg = (req) => {
    const msp = req.headers['x-msp-id'] || 'Org1MSP';
    return { orgConfig: getOrgConfig(msp), mspId: msp };
};

// ────────────────────────────────────────────────────────────────────────────
// POST /appointments
// Book appointment — upload doc to IPFS, record on Fabric, cache in MongoDB
// ────────────────────────────────────────────────────────────────────────────
// export const createAppointment = async (req, res) => {
//     const { patientId, doctorId, hospitalId, date, description } = req.body;
//     let tempPath = req.file?.path;

//     try {
//         if (!req.file) {
//             return res.status(400).json({ error: 'Document file is required' });
//         }

//         const { orgConfig, mspId } = resolveOrg(req);

//         // 1. Upload document to IPFS → get CID
//         const cid = await uploadToIPFS(tempPath, req.file.originalname, { patientId, hospitalId });
//         console.log(`[createAppointment] Uploaded to IPFS with CID: ${cid}`);
//         fs.unlinkSync(tempPath);
//         tempPath = null;

//         // 2. Write immutable record to Fabric ledger
//         const appointmentId = `APT-${uuid()}`;
//         console.log(orgConfig)
//         await submitTx(orgConfig, 'createAppointment', appointmentId, patientId, doctorId, hospitalId, date, cid);

//         // 3. Cache in MongoDB for fast queries
//         const appointment = await Appointment.create({
//             appointmentId,
//             patientId,
//             doctorId,
//             hospitalId,
//             date:       new Date(date),
//             description,
//             status:     'PENDING',
//             docCID:     cid,
//             docHistory: [{ cid, uploadedBy: mspId, uploadedAt: new Date() }],
//             createdBy:  mspId,
//         });

//         return res.status(201).json({
//             success:       true,
//             appointmentId,
//             status:        'PENDING',
//             docCID:        cid,
//             documentUrl:   ipfsGatewayUrl(cid),
//         });

//     } catch (err) {
//         if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
//         console.error('[createAppointment]', err.message);
//         return res.status(500).json({ error: err.message });
//     }
// };
// export const createAppointment = async (req, res) => {
//     const { patientId, doctorId, hospitalId, date, description } = req.body;
//     if (!patientId || !doctorId || !hospitalId || !date) {
//     return res.status(400).json({ 
//         error: 'Missing required fields',
//         received: { patientId, doctorId, hospitalId, date }
//     });
// }
//     let tempPath = req.file?.path;

//     try {
//         if (!req.file) {
//             return res.status(400).json({ error: 'Document file is required' });
//         }

//         console.log('[createAppointment] req.body:', req.body);
//         console.log('[createAppointment] req.file:', req.file);

//         const { orgConfig, mspId } = resolveOrg(req);
//         console.log('[createAppointment] orgConfig:', orgConfig);
//         console.log('[createAppointment] mspId:', mspId);

//         const cid = await uploadToIPFS(tempPath, req.file.originalname, { patientId, hospitalId });
//         console.log(`[createAppointment] Uploaded to IPFS with CID: ${cid}`);
//         fs.unlinkSync(tempPath);
//         tempPath = null;

//         const appointmentId = `APT-${uuid()}`;
//         console.log('[createAppointment] appointmentId:', appointmentId);
//         console.log('[createAppointment] about to call submitTx...');

//         await submitTx(orgConfig, 'createAppointment', appointmentId, patientId, doctorId, hospitalId, date, cid);
//         console.log('[createAppointment] submitTx done');

//         const appointment = await Appointment.create({
//             appointmentId,
//             patientId,
//             doctorId,
//             hospitalId,
//             date:       new Date(date),
//             description,
//             status:     'PENDING',
//             docCID:     cid,
//             docHistory: [{ cid, uploadedBy: mspId, uploadedAt: new Date() }],
//             createdBy:  mspId,
//         });
//         console.log('[createAppointment] MongoDB saved');

//         return res.status(201).json({
//             success:       true,
//             appointmentId,
//             status:        'PENDING',
//             docCID:        cid,
//             documentUrl:   ipfsGatewayUrl(cid),
//         });

//     } catch (err) {
//         if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
//         console.error('[createAppointment] FULL ERROR STACK:', err.stack);  // ← full stack
//         return res.status(500).json({ error: err.message });
//     }
// };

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

        const appointments = await Appointment.find(filter).sort({ date: -1 }).limit(100);
        return res.json(appointments);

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

        await submitTx(orgConfig, 'confirmAppointment', req.params.id);

        await Appointment.findOneAndUpdate(
            { appointmentId: req.params.id },
            { status: 'CONFIRMED', confirmedBy: mspId },
            { new: true }
        );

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