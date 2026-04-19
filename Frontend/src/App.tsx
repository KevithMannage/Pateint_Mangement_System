import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import DoctorLogin from './pages/DoctorLogin'
import PatientLogin from './pages/PatientLogin'
import NurseLogin from './pages/NurseLogin'
import NurseSignup from './pages/NurseSignup'
import DoctorSignup from './pages/DoctorSignup'
import PatientSignup from './pages/PatientSignup'
import ForgetPassword from './pages/FogetPassword'
import ResetPassword from './pages/ResetPassword'
// import Dashboard from './pages/Dashboard'
import PatientProfilePage from './pages/PatientProfile'
import Homepage from './pages/Homepage'
import PatientProfile from './pages/PatientProfile';
import SignupPatient from './pages/SignupPatient'
import AddRecordForm from './pages/record';
import Appointment from './pages/Appointment';
import NewPatient from './pages/NewPatient';
import Dashboardnew from './pages/Dashboardnew';
import NurseDashboard from './pages/NurseDashboard';
import NursePatientSearch from './pages/NursePatientSearch';
import NursePatientProfile from './pages/NursePatientProfile';
import MedicalRecordDetail from './components/NewPatient/MedicalRecordDetail';
import ReportWrapper from './pages/reports';
import AddPatient from './pages/AddPatient';
import DoctorPatientMedicalHistory from './pages/DoctorPatientMedicalHistory';
import Settings from './pages/Settings';
import MedicalHistory from './components/NewPatient/MedicalHistory'
import Messaging from './components/NewPatient/Messaging'
import Analytics from './components/NewPatient/Analytics'
function App() {


  return (
    <Router>
      <Routes>
        
        <Route path="/" element={<Homepage />} />
        <Route path="/records" element={<AddRecordForm/>} />
        {/* Define other routes here */}
        <Route path="/login" element={<DoctorLogin />} />
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/nurse/login" element={<NurseLogin />} />
        <Route path="/signup" element={<DoctorSignup />} />
        <Route path="/doctor/signup" element={<DoctorSignup />} />
        <Route path="/patient/signup" element={<PatientSignup />} />
        <Route path="/nurse/signup" element={<NurseSignup />} />
        <Route path="/messages" element={<Messaging />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/forgetpassword" element={<ForgetPassword />} />
        <Route path="/resetpassword" element={<ResetPassword />} />
        <Route path="/dashboard" element={<Dashboardnew />} />
        <Route path="/nurse/dashboard" element={<NurseDashboard />} />
        <Route path="/addreports" element={<NursePatientSearch />} />
        <Route path="/nurse/patient" element={<NursePatientProfile />} />
        <Route path="/patient-profile" element={<PatientProfilePage />} />
        <Route path="/patient-profile/:patientId" element={<PatientProfilePage />} />
        <Route path="/patient-profile" element={<PatientProfile />} />
        <Route path="/patient-profile/:patientId" element={<PatientProfile />} />
        <Route path="/signup-patient" element={<SignupPatient />} />
        <Route path="/appointments" element={<Appointment />} />
        <Route path="/reports" element={<ReportWrapper />} />
        <Route path="/new-patient" element={<NewPatient />} />
        <Route path="/medical-record/:id" element={<MedicalRecordDetail />} />
        <Route path="/addpatient" element={<AddPatient />} />
        <Route path="/doctor/patient" element={<DoctorPatientMedicalHistory />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/medicalhistory" element={<MedicalHistory/>}/>
        {/* Add more routes as needed */}
        {/* Example: <Route path="/dashboard" element={<Dashboard />} /> */}
        {/* Add more routes as needed */}
        {/* Example: <Route path="/dashboard" element={<Dashboard />} /> */}
        {/* Add more routes as needed */}
        {/* Example: <Route path="/dashboard" element={<Dashboard />} /> */}
        {/* Add more routes as needed */}
        {/* Example: <Route path="/dashboard" element={<Dashboard />} /> */}
        {/* Add more routes as needed */}
      </Routes>
    </Router>
  )
}

export default App
