import express from 'express';
import multer from 'multer';
import {
  createMedicalRecord,
  getMedicalRecords,
  getMedicalRecordById,
  updateMedicalRecordDocument,
  getMedicalRecordOnChain,
  getMedicalRecordHistory,
  getPatientOwnRecordsOnChain,
  getPatientRecordsByTypeOnChain,
  grantDoctorAccess,
  revokeDoctorAccess,
  getAccessGrant,
  checkDoctorAccess,
  requestDoctorAccess,
  getPatientAccessRequests,
  approveAccessRequest,
  rejectAccessRequest,
  viewMedicalRecord,
  markEmergency,
  getEmergencyRecords,
  viewEmergencyPatientRecords,
  logPatientRecordAction,
  getPatientAuditLog,
  getPatientAuditLogPublic,
  getPatientAuditDoctors,
  getRecordAuditLog,
  getActorAuditLog,
  getAuditLogByAction,
} from '../Controller/medicalRecordController.js';

const router = express.Router();
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 },
});

// On-chain query helpers (place before "/:id")
router.get('/onchain/patient/:patientId', getPatientOwnRecordsOnChain); //doc histories
router.get('/onchain/patient/:patientId/type/:recordType', getPatientRecordsByTypeOnChain);

// Audit
router.post('/audit/manual', logPatientRecordAction);
router.get('/audit/patient/:patientId/public', getPatientAuditLogPublic);
router.get('/audit/patient/:patientId/doctors', getPatientAuditDoctors);
router.get('/audit/patient/:patientId', getPatientAuditLog);
router.get('/audit/patient/:patientId/record/:recordId', getRecordAuditLog);
router.get('/audit/patient/:patientId/actor/:actorId', getActorAuditLog);
router.get('/audit/patient/:patientId/action/:actionType', getAuditLogByAction);

// Access control
router.post('/access/grant', grantDoctorAccess);
router.post('/access/revoke', revokeDoctorAccess);
router.get('/access/grant', getAccessGrant); // ?patientId=&doctorId=
router.get('/access/check', checkDoctorAccess); // ?patientId=&doctorId=&recordId=
router.post('/access/request', requestDoctorAccess);
router.get('/access/request', getPatientAccessRequests); // ?patientId=&status=PENDING
router.post('/access/request/:requestId/approve', approveAccessRequest);
router.post('/access/request/:requestId/reject', rejectAccessRequest);
router.post('/access/view', viewMedicalRecord);

// Emergency
router.post('/emergency/mark', markEmergency);
router.post('/emergency/view', viewEmergencyPatientRecords);
router.get('/emergency/patient/:patientId', getEmergencyRecords);

// Mongo-cached collection
router.get('/', getMedicalRecords);
router.post('/', upload.single('document'), createMedicalRecord);

// Single record
router.get('/:id', getMedicalRecordById);
router.get('/:id/onchain', getMedicalRecordOnChain);
router.put('/:id/document', upload.single('document'), updateMedicalRecordDocument);
router.get('/:id/history', getMedicalRecordHistory);

export default router;
