import mongoose from 'mongoose';

const medicalHistorySchema = new mongoose.Schema({
    patient_id:      { type: String, required: true, index: true },
    doctor_id:       { type: String, required: true },
    appointmentId:   { type: String },        // ← link to appointment

    // Blockchain integrity
    blockchainHash:  { type: String, index: true },
    blockchainStoredAt: { type: Date },
    
    // Clinical details
    identifications: { type: String, default: '' },   // diagnosis
    prescriptions:   { type: String, default: '' },
    notes:           { type: String, default: '' },
    riskLevel:       { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'LOW' },
    
    // Add these missing fields
    chiefComplaint:  { type: String, default: '' },   // why patient came
    treatmentPlan:   { type: String, default: '' },
    followUpDate:    { type: Date },
    chronicDiseases: [String],                         // ['Diabetes', 'BP']
    allergies:       [String],                         // ['Penicillin']
    
    date: { type: Date, default: Date.now }
});
export default mongoose.model('MedicalHistory', medicalHistorySchema);