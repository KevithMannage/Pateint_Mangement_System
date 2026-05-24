import { useState } from "react";
import PatientProfile from "../components/NewPatient/PatientProfile";
import BackgroundDecorations from "../components/PatientProfile/BackgroundDecorations";
import DashboardNavbar from '../components/Patientnavbar';
// Removed unused lucide-react icons (Heart, Shield, MessageCircle) for cleanliness

const NewPatient = () => {


  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
      {/* <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} /> */}
      {/* Main Content with glassmorphism */}
       <BackgroundDecorations />
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <PatientProfile />

    </div>
  );
};

export default NewPatient;