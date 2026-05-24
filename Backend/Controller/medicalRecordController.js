import fs from 'fs';
import { v4 as uuid } from 'uuid';
import MedicalRecord from '../Models/MedicalRecord.js';
import AccessRequest from '../Models/AccessRequest.js';
import { uploadToIPFS, ipfsGatewayUrl } from '../services/ipfsService.js';
import { submitTx, evaluateTx, getOrgConfig } from '../services/fabricService.js';

const resolveOrg = (req) => {
  const msp = req.headers['x-msp-id'] || 'Org1MSP';
  return { orgConfig: getOrgConfig(msp), mspId: msp };
};

export const createMedicalRecord = async (req, res) => {
  const { patientId, uploadedById, uploadedByRole, hospitalId, recordType, description } = req.body;
  let tempPath = req.file?.path;

  try {
    if (!req.file) return res.status(400).json({ error: 'Document file is required' });
    if (!patientId || !uploadedById || !uploadedByRole || !hospitalId || !recordType) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['patientId', 'uploadedById', 'uploadedByRole', 'hospitalId', 'recordType'],
      });
    }

    const { orgConfig, mspId } = resolveOrg(req);

    const cid = await uploadToIPFS(tempPath, req.file.originalname, {
      patientId,
      hospitalId,
      recordType,
    });
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    tempPath = null;

    const recordId = `MED-${uuid()}`;

    const onChain = await submitTx(
      orgConfig,
      'addMedicalRecord',
      recordId,
      patientId,
      uploadedById,
      uploadedByRole,
      hospitalId,
      recordType,
      cid,
      description || ''
    );

    await MedicalRecord.create({
      recordId,
      patientId,
      uploadedById,
      uploadedByRole,
      uploadedByMSP: mspId,
      hospitalId,
      recordType,
      docCID: cid,
      description: description || '',
      isEmergency: false,
      docHistory: [{ cid, uploadedBy: mspId, role: uploadedByRole, uploadedAt: new Date() }],
    });

    return res.status(201).json({
      success: true,
      recordId,
      docCID: cid,
      documentUrl: ipfsGatewayUrl(cid),
      onChain,
    });
  } catch (err) {
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    console.error('[createMedicalRecord]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getMedicalRecords = async (req, res) => {
  try {
    const filter = {};
    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.hospitalId) filter.hospitalId = req.query.hospitalId;
    if (req.query.recordType) filter.recordType = req.query.recordType;
    if (req.query.uploadedById) filter.uploadedById = req.query.uploadedById;
    if (req.query.uploadedByRole) filter.uploadedByRole = req.query.uploadedByRole;
    if (req.query.isEmergency !== undefined) filter.isEmergency = req.query.isEmergency === 'true';

    const records = await MedicalRecord.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json(records);
  } catch (err) {
    console.error('[getMedicalRecords]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getMedicalRecordById = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ recordId: req.params.id });
    if (!record) return res.status(404).json({ error: 'Medical record not found' });

    return res.json({
      ...record.toObject(),
      documentUrl: ipfsGatewayUrl(record.docCID),
    });
  } catch (err) {
    console.error('[getMedicalRecordById]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const updateMedicalRecordDocument = async (req, res) => {
  let tempPath = req.file?.path;
  try {
    const { updaterRole } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Document file is required' });
    if (!updaterRole) return res.status(400).json({ error: 'updaterRole is required' });

    const { orgConfig, mspId } = resolveOrg(req);

    const cid = await uploadToIPFS(tempPath, req.file.originalname, { recordId: req.params.id });
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    tempPath = null;

    const onChain = await submitTx(orgConfig, 'updateMedicalRecordDoc', req.params.id, cid, updaterRole);

    await MedicalRecord.findOneAndUpdate(
      { recordId: req.params.id },
      {
        docCID: cid,
        $push: { docHistory: { cid, uploadedBy: mspId, role: updaterRole, uploadedAt: new Date() } },
      },
      { new: true }
    );

    return res.json({ success: true, newDocCID: cid, documentUrl: ipfsGatewayUrl(cid), onChain });
  } catch (err) {
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    console.error('[updateMedicalRecordDocument]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// On-chain queries (CouchDB rich queries)
// ─────────────────────────────────────────────────────────────────────────────

export const getMedicalRecordOnChain = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const record = await evaluateTx(orgConfig, 'getMedicalRecord', req.params.id);
    return res.json(record);
  } catch (err) {
    console.error('[getMedicalRecordOnChain]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getMedicalRecordHistory = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const history = await evaluateTx(orgConfig, 'getMedicalRecordHistory', req.params.id);
    return res.json(history);
  } catch (err) {
    console.error('[getMedicalRecordHistory]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getPatientOwnRecordsOnChain = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const records = await evaluateTx(orgConfig, 'getPatientOwnRecords', req.params.patientId);
    return res.json(records);
  } catch (err) {
    console.error('[getPatientOwnRecordsOnChain]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getPatientRecordsByTypeOnChain = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const records = await evaluateTx(orgConfig, 'getPatientRecordsByType', req.params.patientId, req.params.recordType);
    return res.json(records);
  } catch (err) {
    console.error('[getPatientRecordsByTypeOnChain]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Access control (grants)
// ─────────────────────────────────────────────────────────────────────────────

export const grantDoctorAccess = async (req, res) => {
  try {
    const { patientId, doctorId, recordIds, durationHours } = req.body;
    if (!patientId || !doctorId || !durationHours) {
      return res.status(400).json({ error: 'patientId, doctorId, durationHours are required' });
    }

    const ids = Array.isArray(recordIds) ? recordIds : recordIds ? [recordIds] : ['all'];
    const recordIdsJson = JSON.stringify(ids);

    const { orgConfig } = resolveOrg(req);
    const grant = await submitTx(orgConfig, 'grantDoctorAccess', patientId, doctorId, recordIdsJson, String(durationHours));
    return res.json(grant);
  } catch (err) {
    console.error('[grantDoctorAccess]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const revokeDoctorAccess = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    if (!patientId || !doctorId) return res.status(400).json({ error: 'patientId and doctorId are required' });

    const { orgConfig } = resolveOrg(req);
    const grant = await submitTx(orgConfig, 'revokeDoctorAccess', patientId, doctorId);
    return res.json(grant);
  } catch (err) {
    console.error('[revokeDoctorAccess]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getAccessGrant = async (req, res) => {
  try {
    const { patientId, doctorId } = req.query;
    if (!patientId || !doctorId) return res.status(400).json({ error: 'patientId and doctorId are required' });

    const { orgConfig } = resolveOrg(req);
    const grant = await evaluateTx(orgConfig, 'getAccessGrant', patientId, doctorId);
    return res.json(grant);
  } catch (err) {
    console.error('[getAccessGrant]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const checkDoctorAccess = async (req, res) => {
  try {
    const { patientId, doctorId, recordId } = req.query;
    if (!patientId || !doctorId || !recordId) {
      return res.status(400).json({ error: 'patientId, doctorId, recordId are required' });
    }

    const { orgConfig } = resolveOrg(req);
    const result = await evaluateTx(orgConfig, 'checkDoctorAccess', patientId, doctorId, recordId);
    return res.json(result);
  } catch (err) {
    console.error('[checkDoctorAccess]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const requestDoctorAccess = async (req, res) => {
  try {
    const { patientId, doctorId, recordIds, durationHours, reason } = req.body;
    if (!patientId || !doctorId || !durationHours) {
      return res.status(400).json({ error: 'patientId, doctorId and durationHours are required' });
    }

    const ids = Array.isArray(recordIds) ? recordIds : recordIds ? [recordIds] : ['all'];
    const request = await AccessRequest.create({
      requestId: `REQ-${uuid()}`,
      patientId: String(patientId),
      doctorId: String(doctorId),
      recordIds: ids,
      durationHours: Number(durationHours),
      reason: reason || 'READ_REQUEST',
      requestedByMSP: req.headers['x-msp-id'] || 'Org1MSP',
      status: 'PENDING',
    });

    return res.status(201).json(request);
  } catch (err) {
    console.error('[requestDoctorAccess]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getPatientAccessRequests = async (req, res) => {
  try {
    const { patientId, status = 'PENDING' } = req.query;
    if (!patientId) {
      return res.status(400).json({ error: 'patientId is required' });
    }

    const requests = await AccessRequest.find({
      patientId: String(patientId),
      status: String(status).toUpperCase(),
    }).sort({ createdAt: -1 });

    return res.json(requests);
  } catch (err) {
    console.error('[getPatientAccessRequests]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const approveAccessRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const requestedDurationHours = Number(req.body?.durationHours);
    const request = await AccessRequest.findOne({ requestId });
    if (!request) return res.status(404).json({ error: 'Access request not found' });
    if (request.status !== 'PENDING') return res.status(400).json({ error: 'Access request is not pending' });

    const durationHours = Number.isFinite(requestedDurationHours) && requestedDurationHours > 0 ? requestedDurationHours : request.durationHours;

    const { orgConfig } = resolveOrg(req);
    const grant = await submitTx(
      orgConfig,
      'grantDoctorAccess',
      request.patientId,
      request.doctorId,
      JSON.stringify(request.recordIds || ['all']),
      String(durationHours)
    );

    request.durationHours = durationHours;

    request.status = 'APPROVED';
    request.reviewedBy = req.headers['x-msp-id'] || 'Org1MSP';
    request.reviewedAt = new Date();
    request.reviewNote = 'Approved on patient dashboard';
    await request.save();

    return res.json({ request, grant });
  } catch (err) {
    console.error('[approveAccessRequest]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const rejectAccessRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const request = await AccessRequest.findOne({ requestId });
    if (!request) return res.status(404).json({ error: 'Access request not found' });
    if (request.status !== 'PENDING') return res.status(400).json({ error: 'Access request is not pending' });

    request.status = 'REJECTED';
    request.reviewedBy = req.headers['x-msp-id'] || 'Org1MSP';
    request.reviewedAt = new Date();
    request.reviewNote = 'Rejected on patient dashboard';
    await request.save();

    return res.json(request);
  } catch (err) {
    console.error('[rejectAccessRequest]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const viewMedicalRecord = async (req, res) => {
  try {
    const { patientId, doctorId, recordId, reason } = req.body;
    if (!patientId || !doctorId || !recordId) {
      return res.status(400).json({ error: 'patientId, doctorId, recordId are required' });
    }

    const { orgConfig, mspId } = resolveOrg(req);

    const result = await submitTx(orgConfig, 'viewMedicalRecord', patientId, doctorId, recordId, reason || 'VIEW');

    // best-effort cache (don’t fail request if Mongo misses)
    try {
      await MedicalRecord.findOneAndUpdate(
        { recordId },
        { $push: { accessLog: { accessorId: doctorId, accessorMSP: mspId, reason: reason || 'VIEW', accessedAt: new Date() } } }
      );
    } catch (e) {
      console.warn('[viewMedicalRecord] Mongo cache update failed:', e.message);
    }

    return res.json(result);
  } catch (err) {
    console.error('[viewMedicalRecord]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Emergency
// ─────────────────────────────────────────────────────────────────────────────

export const markEmergency = async (req, res) => {
  try {
    const { recordId, isEmergency } = req.body;
    if (!recordId || isEmergency === undefined) {
      return res.status(400).json({ error: 'recordId and isEmergency are required' });
    }

    const { orgConfig } = resolveOrg(req);
    const updated = await submitTx(orgConfig, 'markEmergency', recordId, String(isEmergency));

    await MedicalRecord.findOneAndUpdate(
      { recordId },
      {
        isEmergency: isEmergency === true || isEmergency === 'true',
        emergencySetAt: new Date(),
        emergencySetBy: req.headers['x-msp-id'] || 'Org1MSP',
      }
    );

    return res.json(updated);
  } catch (err) {
    console.error('[markEmergency]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getEmergencyRecords = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const records = await evaluateTx(orgConfig, 'getEmergencyRecords', req.params.patientId);
    return res.json(records);
  } catch (err) {
    console.error('[getEmergencyRecords]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const viewEmergencyPatientRecords = async (req, res) => {
  try {
    const { patientId, doctorId, reason } = req.body;
    if (!patientId || !doctorId) {
      return res.status(400).json({ error: 'patientId and doctorId are required' });
    }

    const { orgConfig } = resolveOrg(req);
    const result = await submitTx(
      orgConfig,
      'viewEmergencyPatientRecords',
      patientId,
      doctorId,
      reason || 'EMERGENCY_VIEW_ALL'
    );

    return res.json(result);
  } catch (err) {
    console.error('[viewEmergencyPatientRecords]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Audit log
// ─────────────────────────────────────────────────────────────────────────────

export const logPatientRecordAction = async (req, res) => {
  try {
    const { patientId, recordId, actorId, actorRole, actionType, details } = req.body;
    if (!patientId || !recordId || !actorId || !actorRole || !actionType) {
      return res.status(400).json({
        error: 'patientId, recordId, actorId, actorRole, actionType are required',
      });
    }

    const { orgConfig } = resolveOrg(req);
    const entry = await submitTx(
      orgConfig,
      'logPatientRecordAction',
      patientId,
      recordId,
      actorId,
      actorRole,
      actionType,
      details || ''
    );

    return res.json(entry);
  } catch (err) {
    console.error('[logPatientRecordAction]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getPatientAuditLog = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getPatientAuditLog', req.params.patientId);
    return res.json(logs);
  } catch (err) {
    console.error('[getPatientAuditLog]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// Public variant: redacts sensitive fields (no auth)
export const getPatientAuditLogPublic = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getPatientAuditLog', req.params.patientId);

    const redacted = Array.isArray(logs)
      ? logs.map((l) => ({
          txId: l?.txId,
          timestamp: l?.timestamp,
          patientId: l?.patientId,
          recordId: l?.recordId,
          actionType: l?.actionType,
          actorRole: l?.actorRole,
        }))
      : logs;

    return res.json(redacted);
  } catch (err) {
    console.error('[getPatientAuditLogPublic]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

// List distinct doctor actorIds present in a patient's audit log
// Useful for UI dropdowns (grant/view/filter)
export const getPatientAuditDoctors = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getPatientAuditLog', req.params.patientId);

    if (!Array.isArray(logs)) return res.json([]);

    const byDoctorId = new Map();
    for (const entry of logs) {
      if (!entry) continue;
      if (String(entry.actorRole || '').toUpperCase() !== 'DOCTOR') continue;
      const doctorId = entry.actorId ? String(entry.actorId) : '';
      if (!doctorId) continue;

      const current = byDoctorId.get(doctorId) || {
        doctorId,
        actorMSP: entry.actorMSP,
        count: 0,
        lastSeen: null,
        actionCounts: {},
      };

      current.count += 1;
      const actionType = entry.actionType ? String(entry.actionType) : 'UNKNOWN';
      current.actionCounts[actionType] = (current.actionCounts[actionType] || 0) + 1;
      if (entry.timestamp && (!current.lastSeen || String(entry.timestamp) > String(current.lastSeen))) {
        current.lastSeen = entry.timestamp;
      }
      if (!current.actorMSP && entry.actorMSP) current.actorMSP = entry.actorMSP;

      byDoctorId.set(doctorId, current);
    }

    return res.json(Array.from(byDoctorId.values()));
  } catch (err) {
    console.error('[getPatientAuditDoctors]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getRecordAuditLog = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getRecordAuditLog', req.params.patientId, req.params.recordId);
    return res.json(logs);
  } catch (err) {
    console.error('[getRecordAuditLog]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getActorAuditLog = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getActorAuditLog', req.params.patientId, req.params.actorId);
    return res.json(logs);
  } catch (err) {
    console.error('[getActorAuditLog]', err.message);
    return res.status(500).json({ error: err.message });
  }
};

export const getAuditLogByAction = async (req, res) => {
  try {
    const { orgConfig } = resolveOrg(req);
    const logs = await evaluateTx(orgConfig, 'getAuditLogByAction', req.params.patientId, req.params.actionType);
    return res.json(logs);
  } catch (err) {
    console.error('[getAuditLogByAction]', err.message);
    return res.status(500).json({ error: err.message });
  }
};