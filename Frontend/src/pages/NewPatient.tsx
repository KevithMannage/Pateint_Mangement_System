import { useState } from "react";
import Navigation from "../components/NewPatient/Navigation";
import PatientProfile from "../components/NewPatient/PatientProfile";
import MedicalHistory from "../components/NewPatient/MedicalHistory";
import HealthcareConnections from "../components/NewPatient/HealthcareConnections";
import Analytics from "../components/NewPatient/Analytics";
import Messaging from "../components/NewPatient/Messaging";
import BackgroundDecorations from "../components/PatientProfile/BackgroundDecorations";
import Records from "./record";
import DashboardNavbar from '../components/Patientnavbar';
// Removed unused lucide-react icons (Heart, Shield, MessageCircle) for cleanliness

const NewPatient = () => {


  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-hidden dark:bg-black">
      {/* <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} /> */}
      {/* Main Content with glassmorphism */}
       <BackgroundDecorations />
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <PatientProfile />

    </div>
  );
};

export default NewPatient;