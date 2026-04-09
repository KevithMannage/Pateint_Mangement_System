import PatientAppoinmnets from '../components/Appointments/patientappointments';
import DoctorAppointments from '../components/Appointments/doctorappointments';
import React, { useState } from 'react';
export default function AppointmentWrapper() {
  const isDoctor = localStorage.getItem('isDoctor') === 'true';

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800">
     
        {isDoctor ? <DoctorAppointments /> : <PatientAppoinmnets />}
      </div>
    
  );
}