import express from 'express';
import multer from 'multer';
import {
    createAppointment,
    getAppointments,
    getAppointmentById,
    confirmAppointment,
    completeAppointment,
    cancelAppointment,
    updateDocument,
    verifyDocument,
    logAccess,
    getAppointmentHistory,
} from '../Controller/appointmentcontroller.js';

const router = express.Router();
const upload = multer({ dest: '/tmp/' ,
     limits: { fileSize: 10 * 1024 * 1024 } 
});

// Collection routes
router.get('/',    getAppointments);
router.post('/',   upload.single('document'), createAppointment);

// Single appointment routes
router.get('/:id',           getAppointmentById);
router.post('/:id/confirm',  confirmAppointment);
router.post('/:id/complete', completeAppointment);
router.post('/:id/cancel',   cancelAppointment);
router.put('/:id/document',  upload.single('document'), updateDocument);

// Blockchain-specific routes
router.get('/:id/verify',    verifyDocument);         // ?cid=bafybeig...
router.post('/:id/access',   logAccess);
router.get('/:id/history',   getAppointmentHistory);  // from Fabric ledger

export default router;
