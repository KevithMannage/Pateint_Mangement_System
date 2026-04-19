import mongoose from "mongoose";

const parametersSchema = new mongoose.Schema({
  patient_id: { type: String, required: true },
  weight: { type: String, default: "undefined" },
  height: { type: String, default: "undefined" },
  blood_sugar: { type: String, default: "undefined" },
  cholesterol_level: { type: String, default: "undefined" },
  Pressure_level: { type: String, default: "undefined" },
  notes: { type: String, default: "undefined" },
  appointmentId: { type: String, default: "" },
  updatedBy: { type: String, default: "" },
  updatedByRole: { type: String, default: "doctor" },
  blockchainTxId: { type: String, default: "" },
  blockchainStoredAt: { type: Date },
}, {
  timestamps: true
});

export default mongoose.model("Parameters", parametersSchema);
