import express from 'express';
import {
	signupUser,
	loginUser,
	resetPassword,
	forgetPassword,
	updateinformation,
	getinformation,
	getDashboardStats,
	getRecentActivities,
	refreshToken,
	searchPatient,
	getinformationpatient,
	upsertMedicalHistoryForPatient,
	upsertPatientAnalyticsForPatient,
	updateMedicalHistoryById,
} from '../Controller/doctorcontroller.js';
import { authenticateToken, requireDoctor } from '../Middleware/usermiddleware.js';
const router = express.Router();



// Create a doctor
router.post('/signup', signupUser);
router.post('/forgetpassword', forgetPassword);
router.post('/resetpassword', resetPassword);
router.post('/updateinformation', authenticateToken, updateinformation);
router.get('/getinformation', authenticateToken, getinformation);
router.get('/dashboard-stats', authenticateToken, getDashboardStats);
router.get('/recent-activities', authenticateToken, getRecentActivities);
router.post('/refresh', refreshToken);
// Login a doctor
router.post('/login', loginUser);
router.get('/searchpatient', authenticateToken, requireDoctor, searchPatient);
router.get('/getinformationpatient', authenticateToken, requireDoctor, getinformationpatient);

// Doctor adds/updates medical history (only for patients with confirmed appointment)
router.post('/medicalhistory', authenticateToken, requireDoctor, upsertMedicalHistoryForPatient);
router.post('/patient-analytics', authenticateToken, requireDoctor, upsertPatientAnalyticsForPatient);
router.put('/medicalhistory/:id', authenticateToken, requireDoctor, updateMedicalHistoryById);

export default router;
