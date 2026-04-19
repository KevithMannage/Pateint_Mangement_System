import express from 'express';
import {
  signupUser,
  loginUser,
  resetPassword,
  forgetPassword,
  updateinformation,
  getinformation,
  refreshToken,
  searchPatient,
  getinformationpatient,
  upsertPatientAnalyticsForPatient,
} from '../Controller/nursecontroller.js';
import { authenticateToken, requireNurse } from '../Middleware/usermiddleware.js';

const router = express.Router();

router.post('/signup', signupUser);
router.post('/forgetpassword', forgetPassword);
router.post('/resetpassword', resetPassword);
router.post('/updateinformation', authenticateToken, requireNurse, updateinformation);
router.get('/getinformation', authenticateToken, requireNurse, getinformation);
router.post('/refresh', refreshToken);
router.post('/login', loginUser);
router.get('/searchpatient', authenticateToken, requireNurse, searchPatient);
router.get('/getinformationpatient', authenticateToken, requireNurse, getinformationpatient);
router.post('/patient-analytics', upsertPatientAnalyticsForPatient);

export default router;
