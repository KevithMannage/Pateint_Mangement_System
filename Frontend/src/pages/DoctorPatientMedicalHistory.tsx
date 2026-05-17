import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { apiUrl } from '../lib/api';
import DashboardNavbar from '../components/DashboardNavbar';
import { motion, AnimatePresence } from 'framer-motion';
import BackgroundDecorations from '../components/PatientProfile/BackgroundDecorations';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  ChevronRight,
  ClipboardList,
  FileText,
  Loader2,
  PlusCircle,
  RotateCcw,
  Save,
  Stethoscope,
  User,
  X,
} from 'lucide-react';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

type PatientDetails = {
  _id: string;
  fullname: string;
  phone: string;
  national_id: string;
  email?: string;
};

type MedicalHistoryRecord = {
  _id: string;
  date?: string;
  identifications?: string;
  prescriptions?: string;
  notes?: string;
  riskLevel?: RiskLevel;
  chiefComplaint?: string;
  treatmentPlan?: string;
  followUpDate?: string;
  chronicDiseases?: string[];
  allergies?: string[];
  blockchainHash?: string;
  appointmentId?: string;
};

type UploadedMedicalRecord = {
  _id?: string;
  recordId: string;
  recordType?: string;
  description?: string;
  hospitalId?: string;
  uploadedById?: string;
  uploadedByRole?: string;
  docCID?: string;
  isEmergency?: boolean;
  createdAt?: string;
};

type PatientParameters = {
  weight?: string;
  height?: string;
  blood_sugar?: string;
  cholesterol_level?: string;
  Pressure_level?: string;
  notes?: string;
};

type DoctorPatientInfoResponse = {
  patient: PatientDetails;
  parameters: PatientParameters | null;
  records: MedicalHistoryRecord[];
};

type AccessCheckResponse = {
  hasAccess?: boolean;
  reason?: string;
  expiresAt?: string;
  grantedAt?: string;
  recordIds?: string[];
};

const useQuery = () => new URLSearchParams(useLocation().search);

const isCanceledRequest = (err: unknown) => {
  if (axios.isAxiosError(err)) return err.code === 'ERR_CANCELED';
  return err instanceof Error && err.name === 'CanceledError';
};

const parseRiskLevel = (value: string): RiskLevel => {
  const v = value.toUpperCase().trim();
  if (v === 'LOW' || v === 'MEDIUM' || v === 'HIGH' || v === 'CRITICAL') return v;
  return 'LOW';
};

const getUserIdFromToken = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return '';
    const parts = token.split('.');
    if (parts.length < 2) return '';
    const payload = JSON.parse(atob(parts[1]));
    return String(payload?.userId || '');
  } catch {
    return '';
  }
};

const getRoleFromToken = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return '';
    const parts = token.split('.');
    if (parts.length < 2) return '';
    const payload = JSON.parse(atob(parts[1]));
    return String(payload?.role || '').toLowerCase();
  } catch {
    return '';
  }
};

const riskConfig: Record<RiskLevel, { label: string; color: string; bg: string; border: string }> = {
  LOW: { label: 'Low', color: 'text-emerald-300', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30' },
  MEDIUM: { label: 'Medium', color: 'text-yellow-300', bg: 'bg-yellow-500/20', border: 'border-yellow-500/30' },
  HIGH: { label: 'High', color: 'text-orange-300', bg: 'bg-orange-500/20', border: 'border-orange-500/30' },
  CRITICAL: { label: 'Critical', color: 'text-red-300', bg: 'bg-red-500/20', border: 'border-red-500/30' },
};

const InputField = ({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  placeholder = '',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  multiline?: boolean;
  placeholder?: string;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</label>
    {multiline ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white text-sm outline-none transition placeholder:text-gray-600 focus:border-cyan-400/60 focus:bg-black/30 resize-none"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white text-sm outline-none transition placeholder:text-gray-600 focus:border-cyan-400/60 focus:bg-black/30"
      />
    )}
  </div>
);

const VitalCard = ({ label, value, color }: { label: string; value?: string; color: string }) => (
  <div className="rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition-all duration-200">
    <p className={`text-xs font-medium uppercase tracking-wide mb-2 ${color}`}>{label}</p>
    <p className="text-white font-semibold text-lg break-words">
      {value && value !== 'undefined' ? value : <span className="text-gray-600">N/A</span>}
    </p>
  </div>
);

export default function DoctorPatientMedicalHistory() {
  const navigate = useNavigate();
  const query = useQuery();

  const nationalId = useMemo(() => {
    const v = query.get('national_id') || query.get('id') || '';
    return v.trim();
  }, [query]);
  const requestedMode = useMemo(
    () => (query.get('mode') === 'add-data' ? 'add-data' : 'view'),
    [query]
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'view' | 'add-data'>(requestedMode);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [reportAccessGranted, setReportAccessGranted] = useState(false);
  const [medicalReports, setMedicalReports] = useState<UploadedMedicalRecord[]>([]);
  const [allReports, setAllReports] = useState<UploadedMedicalRecord[]>([]);
  const [requestScope, setRequestScope] = useState<'all' | 'selected'>('all');
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);
  const [requestingAccess, setRequestingAccess] = useState(false);
  const [requestMessage, setRequestMessage] = useState<string | null>(null);

  const [data, setData] = useState<DoctorPatientInfoResponse | null>(null);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [form, setForm] = useState({
    identifications: '',
    prescriptions: '',
    notes: '',
    riskLevel: 'LOW' as RiskLevel,
    chiefComplaint: '',
    treatmentPlan: '',
    followUpDate: '',
    chronicDiseases: '',
    allergies: '',
  });
  const resetForm = () => {
    setEditingHistoryId(null);
    setForm({
      identifications: '',
      prescriptions: '',
      notes: '',
      riskLevel: 'LOW',
      chiefComplaint: '',
      treatmentPlan: '',
      followUpDate: '',
      chronicDiseases: '',
      allergies: '',
    });
  };

  const fetchPatient = async (signal?: AbortSignal) => {
    if (!nationalId) {
      setError('Patient national id is missing.');
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get<DoctorPatientInfoResponse>(
        apiUrl(`/doctor/getinformationpatient?id=${encodeURIComponent(nationalId)}`),
        {
          signal,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      setData(response.data);
      if (response.data.patient?._id) {
        await fetchReports(String(response.data.patient._id), signal);
      } else {
        setMedicalReports([]);
        setReportAccessGranted(false);
        setReportsError('Patient id is missing.');
      }
    } catch (err) {
      if (isCanceledRequest(err)) return;
      setData(null);
      setError('Failed to load patient medical records.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async (patientMongoId: string, signal?: AbortSignal) => {
    const doctorId = getUserIdFromToken();
    const role = getRoleFromToken();

    if (role !== 'doctor' || !doctorId) {
      setMedicalReports([]);
      setReportAccessGranted(false);
      setReportsError('Doctor identity is missing.');
      return;
    }

    setReportsLoading(true);
    setReportsError(null);

    try {
      const token = localStorage.getItem('accessToken');
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const response = await axios.get<UploadedMedicalRecord[]>(
        apiUrl(`/records?patientId=${encodeURIComponent(patientMongoId)}`),
        {
          signal,
          headers,
        }
      );

      const allReports = Array.isArray(response.data) ? response.data : [];
      setAllReports(allReports);
      if (allReports.length === 0) {
        setMedicalReports([]);
        setReportAccessGranted(false);
        return;
      }

      const accessChecks = await Promise.all(
        allReports.map(async (report) => {
          try {
            const check = await axios.get<AccessCheckResponse>(
              apiUrl(
                `/records/access/check?patientId=${encodeURIComponent(patientMongoId)}&doctorId=${encodeURIComponent(doctorId)}&recordId=${encodeURIComponent(report.recordId)}`
              ),
              {
                signal,
                headers,
              }
            );
            return { report, hasAccess: Boolean(check.data?.hasAccess) };
          } catch {
            return { report, hasAccess: false };
          }
        })
      );

      const accessibleReports = accessChecks
        .filter((entry) => entry.hasAccess)
        .map((entry) => entry.report)
        .sort((a, b) => {
          const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return bd - ad;
        });

      setMedicalReports(accessibleReports);
      setReportAccessGranted(accessibleReports.length > 0);
      if (accessibleReports.length === 0) {
        setReportsError('Reports are locked until the patient grants access on-chain.');
      }

      setSelectedRecordIds((current) =>
        current.filter((recordId) => allReports.some((report) => report.recordId === recordId))
      );
    } catch (err) {
      if (isCanceledRequest(err)) return;
      setMedicalReports([]);
      setAllReports([]);
      setReportAccessGranted(false);
      setReportsError('Failed to load patient reports.');
      console.error(err);
    } finally {
      setReportsLoading(false);
    }
  };

  const requestReadAccess = async () => {
    if (!data?.patient?._id) {
      setRequestMessage('Patient id is missing.');
      return;
    }

    const doctorId = getUserIdFromToken();
    if (!doctorId) {
      setRequestMessage('Doctor identity is missing.');
      return;
    }

    setRequestingAccess(true);
    setRequestMessage(null);
    try {
      const token = localStorage.getItem('accessToken');
      const recordIds =
        requestScope === 'selected' && selectedRecordIds.length > 0 ? selectedRecordIds : ['all'];
      await axios.post(
        apiUrl('/records/access/request'),
        {
          patientId: String(data.patient._id),
          doctorId,
          recordIds,
          durationHours: 24,
          reason: 'READ_REQUEST',
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      setRequestMessage('Read access request sent to the patient.');
    } catch (err) {
      setRequestMessage('Failed to request read access.');
      console.error(err);
    } finally {
      setRequestingAccess(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchPatient(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nationalId]);

  useEffect(() => {
    setActiveMode(requestedMode);
  }, [requestedMode, nationalId]);

  const onEditRecord = (r: MedicalHistoryRecord) => {
    setEditingHistoryId(r._id);
    setForm({
      identifications: r.identifications || '',
      prescriptions: r.prescriptions || '',
      notes: r.notes || '',
      riskLevel: r.riskLevel ?? 'LOW',
      chiefComplaint: r.chiefComplaint || '',
      treatmentPlan: r.treatmentPlan || '',
      followUpDate: r.followUpDate ? String(r.followUpDate).slice(0, 10) : '',
      chronicDiseases: Array.isArray(r.chronicDiseases) ? r.chronicDiseases.join(', ') : '',
      allergies: Array.isArray(r.allergies) ? r.allergies.join(', ') : '',
    });
  };

  const onSubmit = async () => {
    if (!nationalId) { setError('Patient national id is missing.'); return; }
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      const payload = {
        patientNationalId: nationalId,
        identifications: form.identifications,
        prescriptions: form.prescriptions,
        notes: form.notes,
        riskLevel: form.riskLevel,
        chiefComplaint: form.chiefComplaint,
        treatmentPlan: form.treatmentPlan,
        followUpDate: form.followUpDate ? new Date(form.followUpDate).toISOString() : undefined,
        chronicDiseases: form.chronicDiseases ? form.chronicDiseases.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      };
      if (editingHistoryId) {
        await axios.put(apiUrl(`/doctor/medicalhistory/${editingHistoryId}`), payload, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      } else {
        await axios.post(apiUrl(`/doctor/medicalhistory`), payload, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      }
      await fetchPatient();
      resetForm();
    } catch (err) {
      setError('Failed to save medical history.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const sortedRecords = useMemo(
    () =>
      (data?.records || []).slice().sort((a, b) => {
        const ad = a.date ? new Date(a.date).getTime() : 0;
        const bd = b.date ? new Date(b.date).getTime() : 0;
        return bd - ad;
      }),
    [data]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 relative overflow-hidden">
      <BackgroundDecorations />
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main className="flex-1 p-4 lg:p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          {/* Page Header */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Patient Medical Records</h1>
              <div className="flex items-center gap-2 text-gray-400">
                <span>NIC:</span>
                <span className="text-cyan-300 font-mono font-medium">{nationalId || 'N/A'}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/addpatient')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white transition hover:bg-white/15 self-start lg:self-auto"
            >
              <ArrowLeft size={16} />
              Back to Search
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-2 p-1.5 rounded-2xl border border-white/20 bg-white/5 backdrop-blur-xl w-fit">
            <button
              onClick={() => navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=view`)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeMode === 'view'
                  ? 'bg-white/20 text-white shadow-lg border border-white/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FileText size={15} />
              View
            </button>
            <button
              onClick={() => navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=add-data`)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeMode === 'add-data'
                  ? 'bg-cyan-400/20 text-cyan-200 shadow-lg border border-cyan-400/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <PlusCircle size={15} />
              Add Data
            </button>
          </div>

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-red-200"
              >
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span className="text-sm">{error}</span>
                <button onClick={() => setError(null)} className="ml-auto">
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Patient Summary Card — always visible */}
          {loading ? (
            <div className="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-xl flex items-center gap-3 text-gray-400">
              <Loader2 size={18} className="animate-spin" />
              <span>Loading patient data...</span>
            </div>
          ) : data?.patient ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl shadow-2xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/40 to-blue-600/40 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{data.patient.fullname}</h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1">
                    <span className="text-sm text-gray-400">{data.patient.phone}</span>
                    {data.patient.email && (
                      <span className="text-sm text-gray-400">{data.patient.email}</span>
                    )}
                  </div>
                </div>
                <div className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/20 px-3 py-1 text-xs font-medium text-green-300">
                  <CheckCircle size={11} />
                  Active
                </div>
              </div>
            </motion.div>
          ) : null}

          {/* Mode-dependent content */}
          <AnimatePresence mode="wait">
            {activeMode === 'view' ? (
              /* VIEW MODE — two columns: history list + vitals */
              <motion.div
                key="view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 xl:grid-cols-2 gap-8"
              >
                {/* Medical History List */}
                <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl overflow-hidden">
                  <div className="p-6 border-b border-white/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-white/10 border border-white/20">
                        <ClipboardList size={16} className="text-gray-300" />
                      </div>
                      <h3 className="text-lg font-semibold text-white">Medical History</h3>
                    </div>
                    <span className="rounded-xl border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
                      {sortedRecords.length} record{sortedRecords.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    {sortedRecords.length > 0 ? (
                      sortedRecords.map((r, index) => {
                        const risk = r.riskLevel ? riskConfig[r.riskLevel] : null;
                        return (
                          <motion.div
                            key={r._id}
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: 0.06 * index }}
                            className="rounded-xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-all duration-200"
                          >
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-white leading-tight truncate">
                                  {r.identifications || r.chiefComplaint || 'Medical record'}
                                </h4>
                                <div className="flex items-center gap-1.5 mt-1 text-gray-500 text-xs">
                                  <Calendar size={11} />
                                  <span>{r.date ? new Date(r.date).toLocaleDateString() : 'N/A'}</span>
                                </div>
                              </div>
                              {risk && (
                                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium flex-shrink-0 ${risk.color} ${risk.bg} ${risk.border}`}>
                                  {risk.label}
                                </span>
                              )}
                            </div>
                            {r.notes && (
                              <p className="text-gray-400 text-sm leading-relaxed line-clamp-2">{r.notes}</p>
                            )}
                            {r.treatmentPlan && (
                              <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                                <ChevronRight size={11} />
                                <span>Treatment: {r.treatmentPlan}</span>
                              </div>
                            )}
                          </motion.div>
                        );
                      })
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
                        <ClipboardList size={28} className="text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-400 text-sm">No medical history records found.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Patient Vitals */}
                <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl overflow-hidden">
                  <div className="p-6 border-b border-white/10 flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/30">
                      <Activity size={16} className="text-purple-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Patient Vitals</h3>
                  </div>
                  <div className="p-6 grid grid-cols-2 gap-4">
                    <VitalCard label="Weight" value={data?.parameters?.weight} color="text-green-400" />
                    <VitalCard label="Height" value={data?.parameters?.height} color="text-blue-400" />
                    <VitalCard label="Blood Sugar" value={data?.parameters?.blood_sugar} color="text-purple-400" />
                    <VitalCard label="Cholesterol" value={data?.parameters?.cholesterol_level} color="text-pink-400" />
                    <VitalCard label="Pressure Level" value={data?.parameters?.Pressure_level} color="text-orange-400" />
                    <VitalCard label="Notes" value={data?.parameters?.notes} color="text-teal-400" />
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ADD DATA MODE — full-width form only */
              <motion.div
                key="add-data"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl overflow-hidden">
                  <div className="p-6 border-b border-white/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-cyan-400/20 border border-cyan-400/30">
                        <Stethoscope size={16} className="text-cyan-300" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {editingHistoryId ? 'Update Medical History' : 'Add Medical History'}
                        </h3>
                        {editingHistoryId && (
                          <p className="text-xs text-cyan-400 mt-0.5">Editing existing record</p>
                        )}
                      </div>
                    </div>
                    {editingHistoryId && (
                      <button
                        onClick={resetForm}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/15 transition"
                      >
                        <X size={11} />
                        Cancel edit
                      </button>
                    )}
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <InputField
                        label="Diagnosis / Identifications"
                        value={form.identifications}
                        onChange={(v) => setForm((f) => ({ ...f, identifications: v }))}
                        placeholder="e.g. Hypertension"
                      />
                      <InputField
                        label="Chief Complaint"
                        value={form.chiefComplaint}
                        onChange={(v) => setForm((f) => ({ ...f, chiefComplaint: v }))}
                        placeholder="e.g. Chest pain"
                      />
                      <InputField
                        label="Prescriptions"
                        value={form.prescriptions}
                        onChange={(v) => setForm((f) => ({ ...f, prescriptions: v }))}
                        placeholder="e.g. Lisinopril 10mg"
                      />
                      <InputField
                        label="Treatment Plan"
                        value={form.treatmentPlan}
                        onChange={(v) => setForm((f) => ({ ...f, treatmentPlan: v }))}
                        placeholder="e.g. Daily medication"
                      />
                      <InputField
                        label="Follow Up Date"
                        value={form.followUpDate}
                        onChange={(v) => setForm((f) => ({ ...f, followUpDate: v }))}
                        type="date"
                      />
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium uppercase tracking-wide text-gray-400">Risk Level</label>
                        <select
                          value={form.riskLevel}
                          onChange={(e) => setForm((f) => ({ ...f, riskLevel: parseRiskLevel(e.target.value) }))}
                          className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white text-sm outline-none transition focus:border-cyan-400/60 focus:bg-black/30"
                        >
                          {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as RiskLevel[]).map((level) => (
                            <option key={level} value={level} className="bg-gray-900">
                              {riskConfig[level].label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <InputField
                        label="Chronic Diseases (comma separated)"
                        value={form.chronicDiseases}
                        onChange={(v) => setForm((f) => ({ ...f, chronicDiseases: v }))}
                        placeholder="e.g. Diabetes, Asthma"
                      />
                      <InputField
                        label="Allergies (comma separated)"
                        value={form.allergies}
                        onChange={(v) => setForm((f) => ({ ...f, allergies: v }))}
                        placeholder="e.g. Penicillin, Pollen"
                      />
                    </div>
                    <InputField
                      label="Notes"
                      value={form.notes}
                      onChange={(v) => setForm((f) => ({ ...f, notes: v }))}
                      multiline
                      placeholder="Additional clinical notes..."
                    />

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={onSubmit}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-5 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/30 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                        {saving ? 'Saving...' : editingHistoryId ? 'Update' : 'Save'}
                      </button>
                      <button
                        onClick={resetForm}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-50"
                      >
                        <RotateCcw size={15} />
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {activeMode === 'view' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.18 }}
              className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-400/20 border border-emerald-400/30">
                    <FileText size={16} className="text-emerald-300" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Accessible Reports</h3>
                    <p className="text-xs text-gray-400">Reports appear here after the patient grants blockchain access.</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      if (data?.patient?._id) {
                        void fetchReports(String(data.patient._id));
                      }
                    }}
                    className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15"
                  >
                    Refresh Access
                  </button>
                  <button
                    onClick={() => void requestReadAccess()}
                    disabled={requestingAccess}
                    className="rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {requestingAccess ? 'Requesting...' : 'Request Read Access'}
                  </button>
                </div>
              </div>

              <div className="px-6 pt-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-medium text-white">Request scope</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestScope('all');
                        setSelectedRecordIds([]);
                      }}
                      className={`rounded-xl border px-4 py-2 text-sm transition ${
                        requestScope === 'all'
                          ? 'border-cyan-400/40 bg-cyan-400/20 text-cyan-100'
                          : 'border-white/15 bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      All records
                    </button>
                    <button
                      type="button"
                      onClick={() => setRequestScope('selected')}
                      className={`rounded-xl border px-4 py-2 text-sm transition ${
                        requestScope === 'selected'
                          ? 'border-cyan-400/40 bg-cyan-400/20 text-cyan-100'
                          : 'border-white/15 bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      Selected records
                    </button>
                  </div>

                  {requestScope === 'selected' ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs text-gray-400">Choose one or more reports to include in the request.</p>
                      {allReports.length > 0 ? (
                        <div className="grid gap-3 md:grid-cols-2">
                          {allReports.map((report) => {
                            const checked = selectedRecordIds.includes(report.recordId);
                            return (
                              <label
                                key={report.recordId}
                                className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(event) => {
                                    setSelectedRecordIds((current) =>
                                      event.target.checked
                                        ? Array.from(new Set([...current, report.recordId]))
                                        : current.filter((recordId) => recordId !== report.recordId)
                                    );
                                  }}
                                  className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent text-cyan-400 focus:ring-cyan-400"
                                />
                                <div className="min-w-0">
                                  <p className="font-medium text-white">{report.recordType || 'Medical Report'}</p>
                                  <p className="text-xs text-gray-400">ID: {report.recordId}</p>
                                  <p className="text-xs text-gray-500">{report.description || 'No description provided.'}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">No records were loaded yet.</p>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>

              {requestMessage && (
                <div className="px-6 pt-4 text-sm text-cyan-200">
                  {requestMessage}
                </div>
              )}

              <div className="p-6 space-y-4">
                {reportsLoading ? (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-6 flex items-center gap-3 text-gray-400">
                    <Loader2 size={18} className="animate-spin" />
                    <span>Checking blockchain access and loading reports...</span>
                  </div>
                ) : medicalReports.length > 0 ? (
                  medicalReports.map((report) => (
                    <div key={report.recordId} className="rounded-xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-all duration-200">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-emerald-300 mb-2">
                            <CheckCircle size={12} />
                             Access granted
                          </div>
                          <h4 className="text-white font-semibold text-lg truncate">
                            {report.recordType || 'Medical Report'}
                          </h4>
                          <p className="text-gray-400 text-sm mt-1">
                            {report.description || 'No description provided.'}
                          </p>
                          <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-1">
                            <span>ID: {report.recordId}</span>
                            <span>{report.createdAt ? new Date(report.createdAt).toLocaleString() : 'No date'}</span>
                            <span>{report.uploadedByRole || 'STAFF'}</span>
                          </div>
                        </div>
                        {report.docCID && (
                          <a
                            href={`https://gateway.pinata.cloud/ipfs/${report.docCID}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-4 py-2 text-sm text-cyan-200 transition hover:bg-cyan-400/30"
                          >
                            Open Document
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
                    <FileText size={28} className="text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-300 text-sm">
                      {reportsError || (reportAccessGranted ? 'No reports found for this patient.' : 'Reports are locked until the patient grants access on-chain.')}
                    </p>
                    <p className="text-gray-500 text-xs mt-2">
                      Ask the patient to approve access from their dashboard, then refresh this view.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}