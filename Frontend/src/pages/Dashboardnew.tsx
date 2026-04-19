
import  Newdoctor from "./Dashboard";
import NewPatient from "./NewPatient";
import React from 'react';
import NurseDashboard from "./NurseDashboard";
export default function DashboardWrapper() {
  const userRole = localStorage.getItem('userRole');
  const isDoctor = localStorage.getItem('isDoctor') === 'true';

  return (
    <>
      {userRole === 'nurse' ? <NurseDashboard /> : isDoctor ? <Newdoctor /> : <NewPatient />}
    </>
  );
}
