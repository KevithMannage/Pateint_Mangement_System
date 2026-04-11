import mongoose from 'mongoose';

const accessLogSchema = new mongoose.Schema(
  {
    accessorId: String,
    accessorMSP: String,
    reason: String,
    accessedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const docHistorySchema = new mongoose.Schema(
  {
    cid: String,
    uploadedBy: String,
    role: String,
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const medicalRecordSchema = new mongoose.Schema({
  recordId: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },

  uploadedById: { type: String, required: true, index: true },
  uploadedByRole: { type: String, required: true, index: true },
  uploadedByMSP: { type: String },

  hospitalId: { type: String, required: true, index: true },
  recordType: { type: String, required: true, index: true },
  description: { type: String, default: '' },

  // IPFS
  docCID: { type: String, required: true },
  docHistory: { type: [docHistorySchema], default: [] },

  // Emergency
  isEmergency: { type: Boolean, default: false, index: true },
  emergencySetAt: { type: Date },
  emergencySetBy: { type: String },

  // Cached audit/access
  accessLog: { type: [accessLogSchema], default: [] },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

medicalRecordSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model('MedicalRecord', medicalRecordSchema);
