

// 'use strict';
// const { Contract } = require('fabric-contract-api');

// class HospitalContract extends Contract {

//     // ── Create appointment (called by any org) ──────────────────────────
//     async createAppointment(ctx, appointmentId, patientId, doctorId, hospitalId, date, docCID) {
//         const existing = await ctx.stub.getState(appointmentId);
//         if (existing && existing.length > 0) {
//             throw new Error(`Appointment ${appointmentId} already exists`);
//         }
//          const txTimestamp = ctx.stub.getTxTimestamp();
//          const createdAt = new Date(txTimestamp.seconds.low * 1000).toISOString(); 
//         const creatorMSP = ctx.clientIdentity.getMSPID();

//         const appointment = {
//             appointmentId,
//             patientId,
//             doctorId,
//             hospitalId,
//             date,
//             docCID,                         // IPFS CID of the uploaded document
//             status: 'PENDING',              // PENDING → CONFIRMED → COMPLETED
//             createdBy: creatorMSP,
//             createdAt,
//             confirmedBy: null,
//             confirmedAt: null,
//             accessLog: [],
//             docHistory: [{ cid: docCID, uploadedBy: creatorMSP, uploadedAt: new Date().toISOString() }]
//         };

//         await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appointment)));

//         // Emit event so other orgs can react
//         ctx.stub.setEvent('AppointmentCreated', Buffer.from(JSON.stringify({ appointmentId, patientId, hospitalId })));

//         return JSON.stringify(appointment);
//     }

//     // ── Doctor confirms appointment (called by doctor's org) ────────────
//     async confirmAppointment(ctx, appointmentId) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);

//         const appt = JSON.parse(data.toString());
//         if (appt.status === 'CONFIRMED') throw new Error('Already confirmed');

//         const signerMSP = ctx.clientIdentity.getMSPID();

//         appt.status = 'CONFIRMED';
//         appt.confirmedBy = signerMSP;
//         appt.confirmedAt = new Date().toISOString();

//         await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
//         ctx.stub.setEvent('AppointmentConfirmed', Buffer.from(JSON.stringify({ appointmentId, confirmedBy: signerMSP })));

//         return JSON.stringify(appt);
//     }

//     // ── Mark appointment completed ───────────────────────────────────────
//     async completeAppointment(ctx, appointmentId) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);

//         const appt = JSON.parse(data.toString());
//         if (appt.status !== 'CONFIRMED') throw new Error('Appointment must be CONFIRMED before completion');

//         appt.status = 'COMPLETED';
//         appt.completedBy = ctx.clientIdentity.getMSPID();
//         appt.completedAt = new Date().toISOString();

//         await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
//         return JSON.stringify(appt);
//     }

//     // ── Update document CID (e.g. doctor uploads new report) ────────────
//     async updateDocument(ctx, appointmentId, newDocCID) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);

//         const appt = JSON.parse(data.toString());
//         const uploaderMSP = ctx.clientIdentity.getMSPID();

//         appt.docCID = newDocCID;
//         appt.docHistory.push({
//             cid: newDocCID,
//             uploadedBy: uploaderMSP,
//             uploadedAt: new Date().toISOString()
//         });

//         await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
//         return JSON.stringify(appt);
//     }

//     // ── Verify document matches on-chain CID ────────────────────────────
//     async verifyDocument(ctx, appointmentId, cid) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);

//         const appt = JSON.parse(data.toString());
//         const verified = appt.docCID === cid;

//         return JSON.stringify({ verified, onChainCID: appt.docCID, providedCID: cid });
//     }

//     // ── Log who accessed a patient record ───────────────────────────────
//     async logAccess(ctx, appointmentId, accessorId, reason) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);

//         const appt = JSON.parse(data.toString());
//         appt.accessLog.push({
//             accessorId,
//             accessorMSP: ctx.clientIdentity.getMSPID(),
//             reason,
//             accessedAt: new Date().toISOString()
//         });

//         await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
//         return JSON.stringify({ logged: true });
//     }

//     // ── Read single appointment ──────────────────────────────────────────
//     async getAppointment(ctx, appointmentId) {
//         const data = await ctx.stub.getState(appointmentId);
//         if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
//         return data.toString();
//     }

//     // ── Full tamper-evident history of an appointment ────────────────────
//     async getAppointmentHistory(ctx, appointmentId) {
//     const iterator = await ctx.stub.getHistoryForKey(appointmentId);
//     const history = [];

//     while (true) {
//         const res = await iterator.next();
//         if (res.done) {
//             await iterator.close();
//             break;
//         }
//         history.push({
//             txId:      res.value.txId,
//             timestamp: res.value.timestamp,
//             isDelete:  res.value.isDelete,
//             value:     res.value.value ? JSON.parse(res.value.value.toString()) : null
//         });
//     }

//     return JSON.stringify(history);
// }

//     // ── Query appointments by patient (rich query — requires CouchDB) ───
//     async getAppointmentsByPatient(ctx, patientId) {
//         const query = JSON.stringify({ selector: { patientId } });
//         const iterator = await ctx.stub.getQueryResult(query);
//         const results = [];
//         for await (const res of iterator) {
//             results.push(JSON.parse(res.value.toString()));
//         }
//         return JSON.stringify(results);
//     }

//     // ── Query appointments by hospital ───────────────────────────────────
//     async getAppointmentsByHospital(ctx, hospitalId) {
//         const query = JSON.stringify({ selector: { hospitalId } });
//         const iterator = await ctx.stub.getQueryResult(query);
//         const results = [];
//         for await (const res of iterator) {
//             results.push(JSON.parse(res.value.toString()));
//         }
//         return JSON.stringify(results);
//     }
// }

// exports.contracts = [HospitalContract];


'use strict';
const { Contract } = require('fabric-contract-api');

class HospitalContract extends Contract {

    // ════════════════════════════════════════════════════════════════════
    // HELPER — internal log writer
    // ════════════════════════════════════════════════════════════════════

    async _writeLog(ctx, patientId, recordId, actorId, actorRole, actionType, details) {
        const txTimestamp = ctx.stub.getTxTimestamp();
        const timestamp   = new Date(txTimestamp.seconds.low * 1000).toISOString();
        const txId        = ctx.stub.getTxID();
        const actorMSP    = ctx.clientIdentity.getMSPID();
        const logKey      = `LOG-${patientId}-${txId}`;

        const logEntry = {
            logKey, txId, patientId, recordId,
            actorId, actorRole, actorMSP,
            actionType, details, timestamp
        };

        await ctx.stub.putState(logKey, Buffer.from(JSON.stringify(logEntry)));
        ctx.stub.setEvent('AuditLog', Buffer.from(JSON.stringify({ patientId, recordId, actorId, actionType })));
        return logEntry;
    }

    async _collectQueryIterator(iterator) {
        const results = [];
        while (true) {
            const res = await iterator.next();
            if (res.done) {
                await iterator.close();
                break;
            }

            const kv = res.value;
            if (!kv || !kv.value || kv.value.length === 0) continue;

            try {
                results.push(JSON.parse(kv.value.toString()));
            } catch (e) {
                // ignore malformed entries
            }
        }
        return results;
    }

    // ════════════════════════════════════════════════════════════════════
    // APPOINTMENTS
    // ════════════════════════════════════════════════════════════════════

    async createAppointment(ctx, appointmentId, patientId, doctorId, hospitalId, date, docCID) {
        const existing = await ctx.stub.getState(appointmentId);
        if (existing && existing.length > 0) throw new Error(`Appointment ${appointmentId} already exists`);

        const txTimestamp = ctx.stub.getTxTimestamp();
        const createdAt   = new Date(txTimestamp.seconds.low * 1000).toISOString();
        const creatorMSP  = ctx.clientIdentity.getMSPID();

        const appointment = {
            appointmentId, patientId, doctorId, hospitalId, date, docCID,
            status: 'PENDING',
            createdBy: creatorMSP, createdAt,
            confirmedBy: null, confirmedAt: null,
            completedBy: null, completedAt: null,
            accessLog: [],
            docHistory: [{ cid: docCID, uploadedBy: creatorMSP, uploadedAt: createdAt }]
        };

        await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appointment)));
        await this._writeLog(ctx, patientId, appointmentId, doctorId, 'DOCTOR', 'APPOINTMENT_CREATED', `Appointment created for hospital ${hospitalId} on ${date}`);
        ctx.stub.setEvent('AppointmentCreated', Buffer.from(JSON.stringify({ appointmentId, patientId, hospitalId })));
        return JSON.stringify(appointment);
    }

    async confirmAppointment(ctx, appointmentId) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        const appt = JSON.parse(data.toString());
        if (appt.status === 'CONFIRMED') throw new Error('Already confirmed');

        appt.status      = 'CONFIRMED';
        appt.confirmedBy = ctx.clientIdentity.getMSPID();
        appt.confirmedAt = new Date().toISOString();

        await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
        await this._writeLog(ctx, appt.patientId, appointmentId, appt.doctorId, 'DOCTOR', 'APPOINTMENT_CONFIRMED', `Confirmed by ${appt.confirmedBy}`);
        ctx.stub.setEvent('AppointmentConfirmed', Buffer.from(JSON.stringify({ appointmentId })));
        return JSON.stringify(appt);
    }

    async completeAppointment(ctx, appointmentId) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        const appt = JSON.parse(data.toString());
        if (appt.status !== 'CONFIRMED') throw new Error('Must be CONFIRMED before completion');

        appt.status      = 'COMPLETED';
        appt.completedBy = ctx.clientIdentity.getMSPID();
        appt.completedAt = new Date().toISOString();

        await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
        await this._writeLog(ctx, appt.patientId, appointmentId, appt.doctorId, 'DOCTOR', 'APPOINTMENT_COMPLETED', `Completed by ${appt.completedBy}`);
        return JSON.stringify(appt);
    }

    async updateDocument(ctx, appointmentId, newDocCID) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        const appt       = JSON.parse(data.toString());
        const uploaderMSP = ctx.clientIdentity.getMSPID();

        appt.docCID = newDocCID;
        appt.docHistory.push({ cid: newDocCID, uploadedBy: uploaderMSP, uploadedAt: new Date().toISOString() });

        await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
        await this._writeLog(ctx, appt.patientId, appointmentId, uploaderMSP, 'HOSPITAL', 'APPOINTMENT_DOC_UPDATED', `Document updated to CID ${newDocCID}`);
        return JSON.stringify(appt);
    }

    async verifyDocument(ctx, appointmentId, cid) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        const appt = JSON.parse(data.toString());
        return JSON.stringify({ verified: appt.docCID === cid, onChainCID: appt.docCID, providedCID: cid });
    }

    async logAccess(ctx, appointmentId, accessorId, reason) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        const appt = JSON.parse(data.toString());
        appt.accessLog.push({ accessorId, accessorMSP: ctx.clientIdentity.getMSPID(), reason, accessedAt: new Date().toISOString() });
        await ctx.stub.putState(appointmentId, Buffer.from(JSON.stringify(appt)));
        await this._writeLog(ctx, appt.patientId, appointmentId, accessorId, 'DOCTOR', 'VIEW', reason);
        return JSON.stringify({ logged: true });
    }

    async getAppointment(ctx, appointmentId) {
        const data = await ctx.stub.getState(appointmentId);
        if (!data || data.length === 0) throw new Error(`Appointment ${appointmentId} not found`);
        return data.toString();
    }

    async getAppointmentHistory(ctx, appointmentId) {
        const iterator = await ctx.stub.getHistoryForKey(appointmentId);
        const history  = [];
        while (true) {
            const res = await iterator.next();
            if (res.done) { await iterator.close(); break; }
            history.push({
                txId: res.value.txId, timestamp: res.value.timestamp,
                isDelete: res.value.isDelete,
                value: res.value.value ? JSON.parse(res.value.value.toString()) : null
            });
        }
        return JSON.stringify(history);
    }

    async getAppointmentsByPatient(ctx, patientId) {
        const query    = JSON.stringify({ selector: { patientId, appointmentId: { '$regex': 'APT-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const results  = await this._collectQueryIterator(iterator);
        return JSON.stringify(results);
    }

    async getAppointmentsByHospital(ctx, hospitalId) {
        const query    = JSON.stringify({ selector: { hospitalId, appointmentId: { '$regex': 'APT-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const results  = await this._collectQueryIterator(iterator);
        return JSON.stringify(results);
    }

    // ════════════════════════════════════════════════════════════════════
    // MEDICAL RECORDS
    // Who can add: PATIENT | DOCTOR | LAB | HOSPITAL
    // ════════════════════════════════════════════════════════════════════

    async addMedicalRecord(ctx, recordId, patientId, uploadedById, uploadedByRole, hospitalId, recordType, docCID, description) {
        const existing = await ctx.stub.getState(recordId);
        if (existing && existing.length > 0) throw new Error(`Record ${recordId} already exists`);

        const allowedRoles = ['PATIENT', 'DOCTOR', 'LAB', 'HOSPITAL'];
        if (!allowedRoles.includes(uploadedByRole)) {
            throw new Error(`Invalid role. Must be one of: ${allowedRoles.join(', ')}`);
        }

        const txTimestamp  = ctx.stub.getTxTimestamp();
        const createdAt    = new Date(txTimestamp.seconds.low * 1000).toISOString();
        const uploaderMSP  = ctx.clientIdentity.getMSPID();

        const record = {
            recordId, patientId,
            uploadedById, uploadedByRole, uploadedByMSP: uploaderMSP,
            hospitalId, recordType, docCID, description,
            createdAt,
            isEmergency:    false,
            emergencySetAt: null,
            emergencySetBy: null,
            accessLog:  [],
            docHistory: [{ cid: docCID, uploadedBy: uploaderMSP, role: uploadedByRole, uploadedAt: createdAt }]
        };

        await ctx.stub.putState(recordId, Buffer.from(JSON.stringify(record)));
        await this._writeLog(ctx, patientId, recordId, uploadedById, uploadedByRole, 'UPLOAD', `Uploaded ${recordType} by ${uploadedByRole} from ${uploaderMSP}`);
        ctx.stub.setEvent('MedicalRecordAdded', Buffer.from(JSON.stringify({ recordId, patientId, recordType, uploadedByRole })));
        return JSON.stringify(record);
    }

    async getMedicalRecord(ctx, recordId) {
        const data = await ctx.stub.getState(recordId);
        if (!data || data.length === 0) throw new Error(`Record ${recordId} not found`);
        return data.toString();
    }

    async updateMedicalRecordDoc(ctx, recordId, newDocCID, updaterRole) {
        const data = await ctx.stub.getState(recordId);
        if (!data || data.length === 0) throw new Error(`Record ${recordId} not found`);
        const record      = JSON.parse(data.toString());
        const uploaderMSP = ctx.clientIdentity.getMSPID();

        record.docCID = newDocCID;
        record.docHistory.push({ cid: newDocCID, uploadedBy: uploaderMSP, role: updaterRole, uploadedAt: new Date().toISOString() });

        await ctx.stub.putState(recordId, Buffer.from(JSON.stringify(record)));
        await this._writeLog(ctx, record.patientId, recordId, uploaderMSP, updaterRole, 'EDIT', `Document updated to CID ${newDocCID}`);
        return JSON.stringify(record);
    }

    // ── Patient views ALL their own records ──────────────────────────────
    async getPatientOwnRecords(ctx, patientId) {
        const query    = JSON.stringify({ selector: { patientId, recordId: { '$regex': 'MED-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const results  = await this._collectQueryIterator(iterator);
        return JSON.stringify(results);
    }

    // ── Filter by record type ────────────────────────────────────────────
    async getPatientRecordsByType(ctx, patientId, recordType) {
        const query    = JSON.stringify({ selector: { patientId, recordType } });
        const iterator = await ctx.stub.getQueryResult(query);
        const results  = await this._collectQueryIterator(iterator);
        return JSON.stringify(results);
    }

    // ════════════════════════════════════════════════════════════════════
    // ACCESS CONTROL
    // Patient grants/revokes access to doctors for specific time
    // ════════════════════════════════════════════════════════════════════

    // recordIdsJson: '["all"]' OR '["MED-001","MED-002"]'
    // durationHours: "24"
    async grantDoctorAccess(ctx, patientId, doctorId, recordIdsJson, durationHours) {
        const grantKey  = `ACCESS-${patientId}-${doctorId}`;
        const recordIds = JSON.parse(recordIdsJson);
        const now       = new Date();
        const expiresAt = new Date(now.getTime() + parseInt(durationHours) * 60 * 60 * 1000).toISOString();

        const grant = {
            grantKey, patientId, doctorId, recordIds,
            grantedAt:    now.toISOString(),
            expiresAt,
            durationHours: parseInt(durationHours),
            grantedByMSP: ctx.clientIdentity.getMSPID(),
            active:    true,
            revokedAt: null,
            revokedBy: null
        };

        await ctx.stub.putState(grantKey, Buffer.from(JSON.stringify(grant)));
        await this._writeLog(ctx, patientId, 'ALL', patientId, 'PATIENT', 'GRANT',
            `Granted doctor ${doctorId} access for ${durationHours}hrs to records: ${recordIdsJson}`);
        ctx.stub.setEvent('AccessGranted', Buffer.from(JSON.stringify({ patientId, doctorId, expiresAt, recordIds })));
        return JSON.stringify(grant);
    }

    async revokeDoctorAccess(ctx, patientId, doctorId) {
        const grantKey = `ACCESS-${patientId}-${doctorId}`;
        const data     = await ctx.stub.getState(grantKey);
        if (!data || data.length === 0) throw new Error(`No grant found for doctor ${doctorId}`);

        const grant     = JSON.parse(data.toString());
        grant.active    = false;
        grant.revokedAt = new Date().toISOString();
        grant.revokedBy = ctx.clientIdentity.getMSPID();

        await ctx.stub.putState(grantKey, Buffer.from(JSON.stringify(grant)));
        await this._writeLog(ctx, patientId, 'ALL', patientId, 'PATIENT', 'REVOKE',
            `Revoked access from doctor ${doctorId}`);
        ctx.stub.setEvent('AccessRevoked', Buffer.from(JSON.stringify({ patientId, doctorId })));
        return JSON.stringify(grant);
    }

    async getAccessGrant(ctx, patientId, doctorId) {
        const grantKey = `ACCESS-${patientId}-${doctorId}`;
        const data     = await ctx.stub.getState(grantKey);
        if (!data || data.length === 0) throw new Error(`No grant found`);
        return data.toString();
    }

    async checkDoctorAccess(ctx, patientId, doctorId, recordId) {
        // 1. Emergency override
        const recordData = await ctx.stub.getState(recordId);
        if (recordData && recordData.length > 0) {
            const record = JSON.parse(recordData.toString());
            if (record.isEmergency) {
                return JSON.stringify({ hasAccess: true, reason: 'EMERGENCY_OVERRIDE' });
            }
        }

        // 2. Check grant
        const grantKey  = `ACCESS-${patientId}-${doctorId}`;
        const grantData = await ctx.stub.getState(grantKey);
        if (!grantData || grantData.length === 0) {
            return JSON.stringify({ hasAccess: false, reason: 'NO_GRANT_FOUND' });
        }

        const grant = JSON.parse(grantData.toString());

        if (!grant.active) {
            return JSON.stringify({ hasAccess: false, reason: 'GRANT_REVOKED', revokedAt: grant.revokedAt });
        }

        if (new Date() > new Date(grant.expiresAt)) {
            return JSON.stringify({ hasAccess: false, reason: 'GRANT_EXPIRED', expiredAt: grant.expiresAt });
        }

        const hasAccess = grant.recordIds.includes('all') || grant.recordIds.includes(recordId);
        return JSON.stringify({
            hasAccess,
            reason:    hasAccess ? 'GRANT_ACTIVE' : 'RECORD_NOT_IN_GRANT',
            expiresAt: grant.expiresAt,
            grantedAt: grant.grantedAt,
            recordIds: grant.recordIds
        });
    }

    // ── Doctor views record — access check + auto audit log ─────────────
    async viewMedicalRecord(ctx, patientId, doctorId, recordId, reason) {
        const accessResult = JSON.parse(await this.checkDoctorAccess(ctx, patientId, doctorId, recordId));

        if (!accessResult.hasAccess) {
            await this._writeLog(ctx, patientId, recordId, doctorId, 'DOCTOR', 'VIEW_DENIED', accessResult.reason);
            throw new Error(`Access denied: ${accessResult.reason}`);
        }

        const recordData = await ctx.stub.getState(recordId);
        if (!recordData || recordData.length === 0) throw new Error(`Record ${recordId} not found`);
        const record = JSON.parse(recordData.toString());

        await this._writeLog(ctx, patientId, recordId, doctorId, 'DOCTOR', 'VIEW',
            reason || `Viewed ${record.recordType} — access: ${accessResult.reason}`);

        return JSON.stringify({ record, accessInfo: accessResult });
    }

    // ════════════════════════════════════════════════════════════════════
    // EMERGENCY ACCESS
    // Hospital system marks records as emergency
    // Any doctor can read all emergency records without a grant
    // ════════════════════════════════════════════════════════════════════

    async markEmergency(ctx, recordId, isEmergency) {
        const data = await ctx.stub.getState(recordId);
        if (!data || data.length === 0) throw new Error(`Record ${recordId} not found`);

        const record    = JSON.parse(data.toString());
        const emergency = isEmergency === 'true' || isEmergency === true;

        record.isEmergency    = emergency;
        record.emergencySetAt = new Date().toISOString();
        record.emergencySetBy = ctx.clientIdentity.getMSPID();

        await ctx.stub.putState(recordId, Buffer.from(JSON.stringify(record)));
        await this._writeLog(ctx, record.patientId, recordId,
            ctx.clientIdentity.getMSPID(), 'HOSPITAL', 'EMERGENCY',
            `Emergency flag set to ${emergency}`);
        ctx.stub.setEvent('EmergencyFlagChanged', Buffer.from(JSON.stringify({ recordId, isEmergency: emergency })));
        return JSON.stringify(record);
    }

    // ── Get all emergency records for a patient ──────────────────────────
    async getEmergencyRecords(ctx, patientId) {
        const query    = JSON.stringify({ selector: { patientId, isEmergency: true } });
        const iterator = await ctx.stub.getQueryResult(query);
        const results  = await this._collectQueryIterator(iterator);

        // Log emergency access
        await this._writeLog(ctx, patientId, 'ALL',
            ctx.clientIdentity.getMSPID(), 'HOSPITAL', 'EMERGENCY_ACCESS',
            `Emergency access — all emergency records retrieved`);

        return JSON.stringify(results);
    }

    // ════════════════════════════════════════════════════════════════════
    // AUDIT LOG
    // Every view / edit / upload / grant / revoke stored permanently
    // ════════════════════════════════════════════════════════════════════

    // Manual log entry (called from backend if needed)
    async logPatientRecordAction(ctx, patientId, recordId, actorId, actorRole, actionType, details) {
        const entry = await this._writeLog(ctx, patientId, recordId, actorId, actorRole, actionType, details);
        return JSON.stringify(entry);
    }

    // ── All actions ever done on any of patient's records ───────────────
    async getPatientAuditLog(ctx, patientId) {
        const query    = JSON.stringify({ selector: { patientId, logKey: { '$regex': 'LOG-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const logs     = await this._collectQueryIterator(iterator);
        return JSON.stringify(logs);
    }

    // ── All actions on a specific record ────────────────────────────────
    async getRecordAuditLog(ctx, patientId, recordId) {
        const query    = JSON.stringify({ selector: { patientId, recordId, logKey: { '$regex': 'LOG-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const logs     = await this._collectQueryIterator(iterator);
        return JSON.stringify(logs);
    }

    // ── All actions by a specific actor (doctor/lab/hospital) ───────────
    async getActorAuditLog(ctx, patientId, actorId) {
        const query    = JSON.stringify({ selector: { patientId, actorId, logKey: { '$regex': 'LOG-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const logs     = await this._collectQueryIterator(iterator);
        return JSON.stringify(logs);
    }

    // ── All actions by type (VIEW / EDIT / UPLOAD / GRANT etc) ──────────
    async getAuditLogByAction(ctx, patientId, actionType) {
        const query    = JSON.stringify({ selector: { patientId, actionType, logKey: { '$regex': 'LOG-' } } });
        const iterator = await ctx.stub.getQueryResult(query);
        const logs     = await this._collectQueryIterator(iterator);
        return JSON.stringify(logs);
    }

    // ── History of a medical record from Fabric ledger ──────────────────
    async getMedicalRecordHistory(ctx, recordId) {
        const iterator = await ctx.stub.getHistoryForKey(recordId);
        const history  = [];
        while (true) {
            const res = await iterator.next();
            if (res.done) { await iterator.close(); break; }
            history.push({
                txId: res.value.txId, timestamp: res.value.timestamp,
                isDelete: res.value.isDelete,
                value: res.value.value ? JSON.parse(res.value.value.toString()) : null
            });
        }
        return JSON.stringify(history);
    }
}

exports.contracts = [HospitalContract];