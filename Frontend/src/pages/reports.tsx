import DoctorPatientRecords from '../components/Reports/doctorreport';
import PatientHealthRecords from '../components/Reports/patientreport';

export default function ReportWrapper() {
  const isDoctor = localStorage.getItem('isDoctor') === 'true';

  return (
   <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800">        
      {isDoctor ? <DoctorPatientRecords /> : <PatientHealthRecords />}
    </div>
  );
}