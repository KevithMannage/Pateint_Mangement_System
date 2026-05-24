import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { apiUrl, assetUrl } from '../lib/api';
import {
  Activity,
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  FileText,
  Heart,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';

import BackgroundDecorations from '../components/PatientProfile/BackgroundDecorations';
import DashboardNavbar from '../components/DashboardNavbar';

type PatientDetails = {
  _id: string;
  fullname: string;
  email?: string;
  phone?: string;
  national_id?: string;
  age?: string;
  bloodgroup?: string;
  address?: string;
  sex?: string;
  profileImage?: string;
  role?: string;
  createdAt?: string;
};

type MedicalHistoryRecord = {
  _id: string;
  date?: string;
  identifications?: string;
  prescriptions?: string;
  notes?: string;
  chiefComplaint?: string;
  treatmentPlan?: string;
  chronicDiseases?: string[];
  allergies?: string[];
  riskLevel?: string;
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

type AccessRequestRecord = {
  requestId: string;
  patientId: string;
  doctorId: string;
  recordIds?: string[];
  durationHours: number;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt?: string;
  reviewedAt?: string;
};

type EmergencyViewResponse = {
  patientId?: string;
  doctorId?: string;
  viewedAt?: string;
  totalRecords?: number;
  records?: UploadedMedicalRecord[];
};

type PatientParameters = {
  weight?: string;
  height?: string;
  blood_sugar?: string;
  cholesterol_level?: string;
  Pressure_level?: string;
  notes?: string;
  createdAt?: string;
  date?: string;
};

type DoctorPatientResponse = {
  patient: PatientDetails;
  parameters: PatientParameters | null;
  parameterHistory?: PatientParameters[];
  records: MedicalHistoryRecord[];
};

type CurrentPatientResponse = {
  user: PatientDetails;
  parameters: PatientParameters | null;
  parameterHistory?: PatientParameters[];
  records: MedicalHistoryRecord[];
};

const displayValue = (value?: string) => {
  if (!value || value === 'undefined') return 'N/A';
  return value;
};

const isCanceledRequest = (err: unknown) => {
  if (axios.isAxiosError(err)) return err.code === 'ERR_CANCELED';
  return err instanceof Error && err.name === 'CanceledError';
};

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') return '';
  if (profileImage.startsWith('data:image')) return profileImage;
  if (profileImage.startsWith('http://') || profileImage.startsWith('https://')) return profileImage;
  return assetUrl(profileImage);
};

const getDocumentUrl = (cid?: string) => {
  if (!cid || cid === 'undefined') return '';
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
};

const getAccessRequestLabel = (request: AccessRequestRecord) => {
  if (!request.recordIds || request.recordIds.includes('all')) return 'All records';
  return `${request.recordIds.length} selected record${request.recordIds.length === 1 ? '' : 's'}`;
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

const parseNumericValue = (value?: string) => {
  if (!value || value === 'undefined') return null;
  const cleaned = String(value).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  if (!cleaned) return null;
  const parsed = Number(cleaned[0]);
  return Number.isFinite(parsed) ? parsed : null;
};

const getTrend = (current?: string, previous?: string) => {
  const currentValue = parseNumericValue(current);
  const previousValue = parseNumericValue(previous);

  if (currentValue === null || previousValue === null || previousValue === 0) {
    return null;
  }

  const percentage = ((currentValue - previousValue) / previousValue) * 100;
  if (!Number.isFinite(percentage)) return null;

  const rounded = Math.abs(percentage).toFixed(1);

  if (percentage > 0) {
    return {
      direction: 'high' as const,
      label: `+${rounded}% higher`,
      color: 'text-rose-300',
      bg: 'bg-rose-500/15 border-rose-500/30',
    };
  }

  if (percentage < 0) {
    return {
      direction: 'low' as const,
      label: `${rounded}% lower`,
      color: 'text-emerald-300',
      bg: 'bg-emerald-500/15 border-emerald-500/30',
    };
  }

  return {
    direction: 'same' as const,
    label: '0.0% change',
    color: 'text-slate-300',
    bg: 'bg-slate-500/15 border-slate-500/30',
  };
};

interface PatientProfileProps {
  patientId?: string;
}

const PatientProfile: React.FC<PatientProfileProps> = ({ patientId }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchNationalId, setSearchNationalId] = useState('');
  const [patient, setPatient] = useState<PatientDetails | null>(null);
  const [parameters, setParameters] = useState<PatientParameters | null>(null);
  const [parameterHistory, setParameterHistory] = useState<PatientParameters[]>([]);
  const [records, setRecords] = useState<MedicalHistoryRecord[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<UploadedMedicalRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestActionId, setRequestActionId] = useState<string | null>(null);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const isDoctorRoute = useMemo(() => location.pathname.startsWith('/doctor/'), [location.pathname]);

  const nationalId = useMemo(() => {
    const query = new URLSearchParams(location.search);
    const queryId = query.get('national_id') || query.get('id') || patientId || params.patientId || '';
    return queryId.trim();
  }, [location.search, patientId, params.patientId]);

  const isDoctorView = useMemo(() => isDoctorRoute || Boolean(nationalId), [isDoctorRoute, nationalId]);

  useEffect(() => {
    setSearchNationalId(nationalId);
  }, [nationalId]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      if (isDoctorRoute && !nationalId) {
        setLoading(false);
        setError(null);
        setPatient(null);
        setParameters(null);
        setParameterHistory([]);
        setRecords([]);
        setMedicalRecords([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('accessToken');
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
        let loadedPatient: PatientDetails | null = null;
        const doctorIdFromToken = getUserIdFromToken();
        const roleFromToken = getRoleFromToken();

        if (isDoctorView || roleFromToken === 'doctor') {
          const response = await axios.get<DoctorPatientResponse>(
            apiUrl(`/doctor/getinformationpatient?id=${encodeURIComponent(nationalId)}`),
            {
              signal: controller.signal,
              headers,
            }
          );

          loadedPatient = response.data.patient;
          setPatient(response.data.patient);
          setParameters(response.data.parameters);
          setParameterHistory(response.data.parameterHistory || []);
          setRecords(response.data.records || []);
        } else {
          const response = await axios.get<CurrentPatientResponse>(
            apiUrl('/patient/getinformation'),
            {
              signal: controller.signal,
              headers,
            }
          );

          loadedPatient = response.data.user;
          setPatient(response.data.user);
          setParameters(response.data.parameters);
          setParameterHistory(response.data.parameterHistory || []);
          setRecords(response.data.records || []);
        }

        if (loadedPatient?._id) {
          if (isDoctorView && doctorIdFromToken) {
            const emergencyViewResponse = await axios.post<EmergencyViewResponse>(
              apiUrl('/records/emergency/view'),
              {
                patientId: loadedPatient._id,
                doctorId: doctorIdFromToken,
                reason: 'PATIENT_PROFILE_SEARCH_VIEW',
              },
              {
                signal: controller.signal,
                headers,
              }
            );

            setMedicalRecords(
              Array.isArray(emergencyViewResponse.data?.records)
                ? emergencyViewResponse.data.records
                : []
            );
          } else {
            const medicalRecordResponse = await axios.get<UploadedMedicalRecord[]>(
              apiUrl(`/records?patientId=${encodeURIComponent(loadedPatient._id)}`),
              {
                signal: controller.signal,
                headers,
              }
            );
            setMedicalRecords(Array.isArray(medicalRecordResponse.data) ? medicalRecordResponse.data : []);
          }

          if (!isDoctorView) {
            try {
              setRequestsLoading(true);
              setRequestsError(null);
              const accessRequestResponse = await axios.get<AccessRequestRecord[]>(
                apiUrl(`/records/access/request?patientId=${encodeURIComponent(loadedPatient._id)}&status=PENDING`),
                {
                  signal: controller.signal,
                  headers,
                }
              );
              setAccessRequests(Array.isArray(accessRequestResponse.data) ? accessRequestResponse.data : []);
            } catch (requestErr) {
              if (!isCanceledRequest(requestErr)) {
                setAccessRequests([]);
                setRequestsError('Failed to load access requests.');
                console.error(requestErr);
              }
            } finally {
              setRequestsLoading(false);
            }
          } else {
            setAccessRequests([]);
          }
        } else {
          setMedicalRecords([]);
          setAccessRequests([]);
        }
      } catch (err) {
        if (isCanceledRequest(err)) return;
        console.error(err);
        setPatient(null);
        setParameters(null);
        setParameterHistory([]);
        setRecords([]);
        setMedicalRecords([]);
        setAccessRequests([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchProfile();
    return () => controller.abort();
  }, [isDoctorRoute, isDoctorView, nationalId]);

  const refreshAccessRequests = async () => {
    if (!patient?._id || isDoctorView) return;
    try {
      setRequestsLoading(true);
      setRequestsError(null);
      const token = localStorage.getItem('accessToken');
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const response = await axios.get<AccessRequestRecord[]>(
        apiUrl(`/records/access/request?patientId=${encodeURIComponent(patient._id)}&status=PENDING`),
        { headers }
      );
      setAccessRequests(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setRequestsError('Failed to refresh access requests.');
      console.error(err);
    } finally {
      setRequestsLoading(false);
    }
  };

  const approveAccessRequest = async (requestId: string) => {
    try {
      setRequestActionId(requestId);
      setRequestsError(null);
      const token = localStorage.getItem('accessToken');
      await axios.post(
        apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/approve`),
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      await refreshAccessRequests();
    } catch (err) {
      setRequestsError('Failed to approve access request.');
      console.error(err);
    } finally {
      setRequestActionId(null);
    }
  };

  const rejectAccessRequest = async (requestId: string) => {
    try {
      setRequestActionId(requestId);
      setRequestsError(null);
      const token = localStorage.getItem('accessToken');
      await axios.post(
        apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/reject`),
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      await refreshAccessRequests();
    } catch (err) {
      setRequestsError('Failed to reject access request.');
      console.error(err);
    } finally {
      setRequestActionId(null);
    }
  };

  const profileImageUrl = getProfileImageUrl(patient?.profileImage);

  const infoCards = [
    { icon: User, label: 'Gender', value: displayValue(patient?.sex) },
    { icon: Calendar, label: 'Age', value: displayValue(patient?.age) },
    { icon: Phone, label: 'Phone', value: displayValue(patient?.phone) },
    { icon: Droplets, label: 'Blood Group', value: displayValue(patient?.bloodgroup) },
    { icon: Mail, label: 'Email', value: displayValue(patient?.email) },
    { icon: MapPin, label: 'Address', value: displayValue(patient?.address) },
    {
      icon: Calendar,
      label: 'Registered',
      value: patient?.createdAt ? new Date(patient.createdAt).toLocaleDateString() : 'N/A',
    },
    { icon: Activity, label: 'NIC', value: displayValue(patient?.national_id) },
  ];

  const previousParameters =
    parameterHistory.length > 1 ? parameterHistory[parameterHistory.length - 2] : null;

  const handleSearchPatient = () => {
    const trimmedNationalId = searchNationalId.trim();
    if (!trimmedNationalId) {
      setError('Enter a national ID to search for a patient.');
      return;
    }

    setError(null);
    navigate(`/doctor/patient-profile?national_id=${encodeURIComponent(trimmedNationalId)}`);
  };

  const handleViewDocument = (cid?: string) => {
    const documentUrl = getDocumentUrl(cid);
    if (!documentUrl) return;
    window.open(documentUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadDocument = (cid?: string, recordId?: string) => {
    const documentUrl = getDocumentUrl(cid);
    if (!documentUrl) return;

    const link = document.createElement('a');
    link.href = documentUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = `${recordId || 'medical-record'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const vitals = [
    {
      label: 'Weight',
      value: displayValue(parameters?.weight),
      unit: 'kg',
      color: 'from-green-500 to-emerald-600',
      trend: getTrend(parameters?.weight, previousParameters?.weight),
    },
    {
      label: 'Height',
      value: displayValue(parameters?.height),
      unit: 'cm',
      color: 'from-blue-500 to-cyan-600',
      trend: getTrend(parameters?.height, previousParameters?.height),
    },
    {
      label: 'Blood Sugar',
      value: displayValue(parameters?.blood_sugar),
      unit: 'mg/dL',
      color: 'from-purple-500 to-violet-600',
      trend: getTrend(parameters?.blood_sugar, previousParameters?.blood_sugar),
    },
    {
      label: 'Pressure Level',
      value: displayValue(parameters?.Pressure_level),
      unit: 'mmHg',
      color: 'from-orange-500 to-red-600',
      trend: getTrend(parameters?.Pressure_level, previousParameters?.Pressure_level),
    },
    {
      label: 'Cholesterol',
      value: displayValue(parameters?.cholesterol_level),
      unit: 'mg/dL',
      color: 'from-pink-500 to-rose-600',
      trend: getTrend(parameters?.cholesterol_level, previousParameters?.cholesterol_level),
    },
    {
      label: 'Notes',
      value: displayValue(parameters?.notes),
      unit: '',
      color: 'from-teal-500 to-cyan-600',
      trend: null,
    },
  ];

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
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Patient Profile</h1>
              <p className="text-gray-400 text-lg">Comprehensive medical information and records</p>
            </div>

            {isDoctorView && (
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/addpatient')}
                  className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white transition hover:bg-white/15"
                >
                  Back to Search
                </button>
                <button
                  onClick={() => navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=add-data`)}
                  className="rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-5 py-3 font-medium text-cyan-200 transition hover:bg-cyan-400/30"
                >
                  Add Data
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Search by National ID
                </label>
                <input
                  type="text"
                  value={searchNationalId}
                  onChange={(e) => setSearchNationalId(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchPatient();
                    }
                  }}
                  placeholder="Enter patient national ID"
                  className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-cyan-400/60"
                />
              </div>
              <button
                onClick={handleSearchPatient}
                className="rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-5 py-3 font-medium text-cyan-200 transition hover:bg-cyan-400/30"
              >
                Search Patient
              </button>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/20 bg-white/10 p-8 text-white backdrop-blur-xl">
              Loading patient profile...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-red-200 backdrop-blur-xl">
              {error}
            </div>
          ) : patient ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20 shadow-2xl relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl"></div>

                <div className="relative z-10">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:space-x-8 mb-8">
                    <div className="flex justify-center lg:justify-start mb-6 lg:mb-0">
                      <div className="relative">
                        {profileImageUrl ? (
                          <img
                            src={profileImageUrl}
                            alt={patient.fullname}
                            className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl object-cover border-4 border-white/20 shadow-xl"
                          />
                        ) : (
                          <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl border-4 border-white/20 shadow-xl bg-gradient-to-br from-cyan-500/40 to-blue-600/40 flex items-center justify-center">
                            <User className="w-10 h-10 lg:w-14 lg:h-14 text-white" />
                          </div>
                        )}
                        <div className="absolute -bottom-2 -right-2 rounded-full border-4 border-white/20 bg-green-500 px-3 py-1 text-xs font-semibold text-white">
                          Active
                        </div>
                      </div>
                    </div>

                    <div className="text-center lg:text-left flex-1">
                      <h2 className="text-3xl lg:text-4xl font-bold text-white mb-2">{patient.fullname}</h2>
                      <div className="flex items-center justify-center lg:justify-start space-x-2 text-gray-300 mb-4">
                        <Mail size={18} />
                        <span className="text-lg">{displayValue(patient.email)}</span>
                      </div>
                      <div className="inline-flex items-center px-4 py-2 bg-green-500/20 text-green-400 rounded-full border border-green-500/30">
                        <Activity size={16} className="mr-2" />
                        <span className="font-medium">Active Patient</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {infoCards.map((item, index) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.label}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 * index }}
                          className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-200"
                        >
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="p-2 bg-white/10 rounded-lg">
                              <Icon size={16} className="text-gray-300" />
                            </div>
                            <span className="text-gray-400 text-sm font-medium">{item.label}</span>
                          </div>
                          <p className="font-semibold text-lg text-white break-words">{item.value}</p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl lg:text-3xl font-bold text-white">Current Vitals</h2>
                  <div className="text-gray-400 text-sm">
                    {parameterHistory.length > 1 ? 'Compared with previous saved record' : 'Latest values from database'}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {vitals.map((vital, index) => (
                    <motion.div
                      key={vital.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.1 * index }}
                      className="relative group"
                    >
                      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:border-white/30 transition-all duration-300 shadow-xl hover:shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-br ${vital.color} shadow-lg`}>
                            <Heart size={24} className="text-white" />
                          </div>
                          {vital.trend ? (
                            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${vital.trend.color} ${vital.trend.bg}`}>
                              {vital.trend.label}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">Latest</span>
                          )}
                        </div>

                        <h3 className="text-gray-300 text-sm font-medium mb-2">{vital.label}</h3>
                        <div className="flex items-baseline space-x-2">
                          <span className="text-3xl font-bold text-white break-all">{vital.value}</span>
                          {vital.unit && <span className="text-gray-400 text-lg">{vital.unit}</span>}
                        </div>
                        <div className="mt-3 text-xs text-gray-400">
                          {vital.trend
                            ? `Previous: ${displayValue(
                                vital.label === 'Weight'
                                  ? previousParameters?.weight
                                  : vital.label === 'Height'
                                    ? previousParameters?.height
                                    : vital.label === 'Blood Sugar'
                                      ? previousParameters?.blood_sugar
                                      : vital.label === 'Pressure Level'
                                        ? previousParameters?.Pressure_level
                                        : vital.label === 'Cholesterol'
                                          ? previousParameters?.cholesterol_level
                                          : previousParameters?.notes
                              )}${vital.unit ? ` ${vital.unit}` : ''}`
                            : 'No previous record to compare'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl overflow-hidden"
              >
                <div className="p-6 lg:p-8 border-b border-white/10">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-white mb-2">Medical Records</h2>
                      <p className="text-gray-400">Uploaded reports and documents for this patient</p>
                    </div>
                    <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-300">
                      {medicalRecords.length} record{medicalRecords.length === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>

                <div className="p-6 lg:p-8 space-y-6">
                  {medicalRecords.length > 0 ? (
                    medicalRecords
                      .slice()
                      .sort((a, b) => {
                        const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                        const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                        return bd - ad;
                      })
                      .map((record, index) => (
                        <motion.div
                          key={record.recordId}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.08 * index }}
                          className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-white">
                                  {record.recordType || 'Medical record'}
                                </h3>
                                {record.isEmergency ? (
                                  <span className="inline-flex items-center rounded-full border border-red-400/30 bg-red-500/20 px-3 py-1 text-xs font-medium text-red-200">
                                    Emergency
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-gray-300">
                                {record.description || 'No description available.'}
                              </p>
                            </div>
                            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300">
                              {record.createdAt ? new Date(record.createdAt).toLocaleDateString() : 'N/A'}
                            </div>
                          </div>

                          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                              <p className="text-xs uppercase tracking-wide text-gray-400">Record ID</p>
                              <p className="mt-2 break-all text-sm font-medium text-white">{displayValue(record.recordId)}</p>
                            </div>
                            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                              <p className="text-xs uppercase tracking-wide text-gray-400">Uploaded By</p>
                              <p className="mt-2 text-sm font-medium text-white">
                                {displayValue(record.uploadedById)} ({displayValue(record.uploadedByRole)})
                              </p>
                            </div>
                            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                              <p className="text-xs uppercase tracking-wide text-gray-400">Hospital</p>
                              <p className="mt-2 text-sm font-medium text-white">{displayValue(record.hospitalId)}</p>
                            </div>
                            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                              <p className="text-xs uppercase tracking-wide text-gray-400">Document</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  onClick={() => handleViewDocument(record.docCID)}
                                  disabled={!record.docCID}
                                  className="rounded-lg border border-cyan-400/30 bg-cyan-400/20 px-3 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => handleDownloadDocument(record.docCID, record.recordId)}
                                  disabled={!record.docCID}
                                  className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Download
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-300">
                      No uploaded medical records found.
                    </div>
                  )}
                </div>
              </motion.div>

              {!isDoctorView && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.45 }}
                  className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl overflow-hidden"
                >
                  <div className="p-6 lg:p-8 border-b border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-white mb-2">Access Requests</h2>
                      <p className="text-gray-400">Doctors asking to read your reports appear here.</p>
                    </div>
                    <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-300">
                      {accessRequests.length} pending
                    </div>
                  </div>

                  <div className="p-6 lg:p-8 space-y-4">
                    {requestsLoading ? (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-300">
                        Loading access requests...
                      </div>
                    ) : requestsError ? (
                      <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-6 text-red-200">
                        {requestsError}
                      </div>
                    ) : accessRequests.length > 0 ? (
                      accessRequests.map((request) => (
                        <div key={request.requestId} className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition">
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-white">Read request</h3>
                                <span className="inline-flex items-center rounded-full border border-yellow-400/30 bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-200">
                                  {request.status}
                                </span>
                              </div>
                              <p className="text-gray-300 text-sm">Doctor ID: {request.doctorId}</p>
                              <p className="text-gray-300 text-sm mt-1">Scope: {getAccessRequestLabel(request)}</p>
                              <p className="text-gray-300 text-sm mt-1">Duration: {request.durationHours} hours</p>
                              <p className="text-gray-400 text-xs mt-2">Requested: {request.createdAt ? new Date(request.createdAt).toLocaleString() : 'N/A'}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => void approveAccessRequest(request.requestId)}
                                disabled={requestActionId === request.requestId}
                                className="rounded-xl border border-emerald-400/30 bg-emerald-400/20 px-4 py-2 text-sm font-medium text-emerald-200 transition hover:bg-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {requestActionId === request.requestId ? 'Approving...' : 'Grant Access'}
                              </button>
                              <button
                                onClick={() => void rejectAccessRequest(request.requestId)}
                                disabled={requestActionId === request.requestId}
                                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-300">
                        No pending access requests.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl overflow-hidden"
              >
                <div className="p-6 lg:p-8 border-b border-white/10">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-white mb-2">Medical History</h2>
                      <p className="text-gray-400">Complete record of patient visits and treatments</p>
                    </div>
                    <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-300">
                      {records.length} record{records.length === 1 ? '' : 's'}
                    </div>
                    <button
                      onClick={() => setIsHistoryExpanded((current) => !current)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15"
                    >
                      {isHistoryExpanded ? 'Collapse' : 'Expand'}
                      {isHistoryExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {isHistoryExpanded && (
                  <div className="p-6 lg:p-8 space-y-6">
                    {records.length > 0 ? (
                      records
                        .slice()
                        .sort((a, b) => {
                          const ad = a.date ? new Date(a.date).getTime() : 0;
                          const bd = b.date ? new Date(b.date).getTime() : 0;
                          return bd - ad;
                        })
                        .map((record, index) => (
                          <motion.div
                            key={record._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: 0.1 * index }}
                            className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition"
                          >
                            <div className="flex flex-col lg:flex-row lg:justify-between mb-4 gap-4">
                              <div>
                                <div className="flex items-center space-x-3 mb-2">
                                  <Calendar size={18} className="text-gray-400" />
                                  <span className="text-white font-semibold text-lg">
                                    {record.date ? new Date(record.date).toLocaleDateString() : 'N/A'}
                                  </span>
                                  {record.riskLevel && (
                                    <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border border-cyan-500/30 bg-cyan-500/20 text-cyan-300">
                                      {record.riskLevel}
                                    </div>
                                  )}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-1">
                                  {record.identifications || record.chiefComplaint || 'Medical record'}
                                </h3>
                                <p className="text-gray-400">
                                  Treatment: {record.treatmentPlan || 'N/A'}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                <div className="flex items-center space-x-2 mb-3">
                                  <FileText size={16} className="text-blue-400" />
                                  <h4 className="text-blue-400 font-semibold">Chief Complaint</h4>
                                </div>
                                <p className="text-gray-300 text-sm">{record.chiefComplaint || 'N/A'}</p>
                              </div>
                              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                <div className="flex items-center space-x-2 mb-3">
                                  <Activity size={16} className="text-green-400" />
                                  <h4 className="text-green-400 font-semibold">Prescription</h4>
                                </div>
                                <p className="text-gray-300 text-sm">{record.prescriptions || 'N/A'}</p>
                              </div>
                              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                <div className="flex items-center space-x-2 mb-3">
                                  <FileText size={16} className="text-purple-400" />
                                  <h4 className="text-purple-400 font-semibold">Notes</h4>
                                </div>
                                <p className="text-gray-300 text-sm">{record.notes || 'N/A'}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-300">
                        No medical history records found.
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </>
          ) : null}
        </motion.div>
      </main>
    </div>
  );
};

export default PatientProfile;


