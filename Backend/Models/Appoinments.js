// import mongoose from 'mongoose';

// const apoinmentSchema = new mongoose.Schema({
// patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
// doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
// appointmentDate: { type: Date, required: true },
// appointmentTime: { type: String, required: true },
// status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
// notes: { type: String, default: '' },
// });

// export default mongoose.model('Appointment', appointmentSchema);

import mongoose from 'mongoose';
const accessLogSchema = new mongoose.Schema({
    accessorId:  String,
    accessorMSP: String,
    reason:      String,
    accessedAt:  { type: Date, default: Date.now }
}, { _id: false });

const docHistorySchema = new mongoose.Schema({
    cid:        String,
    uploadedBy: String,
    uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const appointmentSchema = new mongoose.Schema({
    appointmentId: { type: String, required: true, unique: true },
    patientId:     { type: String, required: true, index: true },
    doctorId:      { type: String, required: true, index: true },
    hospitalId:    { type: String, required: true, index: true },
    date:          { type: Date, required: true },
    description:   String,
    status:        { type: String, enum: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'], default: 'PENDING' },

    // IPFS
    docCID:     String,                         // current document CID
    docHistory: [docHistorySchema],             // all document versions

    // Fabric references
    fabricTxId:  String,                        // transaction ID from Fabric
    createdBy:   String,                        // MSP that created
    confirmedBy: String,                        // MSP that confirmed
    cancelledBy: String,                        // MSP that cancelled
    cancelledAt: Date,

    // Access audit (cached from chain for fast display)
    accessLog: [accessLogSchema],

    createdAt:  { type: Date, default: Date.now },
    updatedAt:  { type: Date, default: Date.now }
});

appointmentSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export default mongoose.model('Appointment', appointmentSchema);
