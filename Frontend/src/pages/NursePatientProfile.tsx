import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Box, Paper, Typography, Button, CircularProgress, TextField } from '@mui/material';
import { Activity, FileText, HeartPulse, Mail, Phone, ShieldCheck, Upload, UserRound } from 'lucide-react';
import NurseNavbar from '../components/NurseNavbar';

type PatientDetails = {
  _id: string;
  fullname: string;
  phone: string;
  national_id: string;
  email?: string;
  profileImage?: string;
};

type PatientParameters = {
  weight?: string;
  height?: string;
  blood_sugar?: string;
  cholesterol_level?: string;
  Pressure_level?: string;
  notes?: string;
};

type ReportRecord = {
  recordId: string;
  recordType: string;
  description?: string;
  createdAt?: string;
  uploadedByRole?: string;
};

type NursePatientInfoResponse = {
  patient: PatientDetails;
  parameters: PatientParameters | null;
  reports: ReportRecord[];
};

const useQuery = () => new URLSearchParams(useLocation().search);

const darkTextFieldSx = {
  input: { color: '#ffffff', background: '#121b29', borderRadius: '16px' },
  textarea: { color: '#ffffff' },
  label: { color: '#7dd3fc' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#a5f3fc' },
  '& .MuiOutlinedInput-root': {
    background: 'rgba(15, 23, 42, 0.76)',
    borderRadius: '16px',
    '& input, & textarea': {
      color: '#ffffff',
      WebkitTextFillColor: '#ffffff',
    },
    '& fieldset': { borderColor: 'rgba(103,232,249,0.28)' },
    '&:hover fieldset': { borderColor: '#67e8f9' },
    '&.Mui-focused fieldset': { borderColor: '#67e8f9', boxShadow: '0 0 0 3px rgba(103,232,249,0.12)' },
  },
} as const;

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') return '';
  if (profileImage.startsWith('data:image')) return profileImage;
  if (profileImage.startsWith('http://') || profileImage.startsWith('https://')) return profileImage;
  return `http://localhost:3000/${profileImage.replace(/^\/+/, '')}`;
};

export default function NursePatientProfile() {
  const navigate = useNavigate();
  const query = useQuery();
  const nationalId = useMemo(() => (query.get('national_id') || '').trim(), [query]);
  const initialTab = query.get('tab') === 'reports' ? 'reports' : 'records';

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingVitals, setSavingVitals] = useState(false);
  const [savingReport, setSavingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'records' | 'reports'>(initialTab);
  const [showAllReports, setShowAllReports] = useState(false);
  const [data, setData] = useState<NursePatientInfoResponse | null>(null);
  const [analyticsForm, setAnalyticsForm] = useState({
    weight: '',
    height: '',
    blood_sugar: '',
    cholesterol_level: '',
    Pressure_level: '',
    notes: '',
  });
  const [reportForm, setReportForm] = useState({
    recordType: 'laboratory',
    description: '',
    hospitalId: localStorage.getItem('hospitalId') || '',
  });
  const [reportFile, setReportFile] = useState<File | null>(null);
  const profileImageUrl = getProfileImageUrl(data?.patient?.profileImage);
  const visibleReports = showAllReports ? data?.reports ?? [] : (data?.reports ?? []).slice(0, 2);

  const fetchPatient = async () => {
    if (!nationalId) {
      setError('Patient national id is missing.');
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get<NursePatientInfoResponse>(
        `http://localhost:3000/nurse/getinformationpatient?id=${encodeURIComponent(nationalId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      setData(response.data);
      setShowAllReports(false);
      setAnalyticsForm({
        weight: response.data.parameters?.weight && response.data.parameters.weight !== 'undefined' ? response.data.parameters.weight : '',
        height: response.data.parameters?.height && response.data.parameters.height !== 'undefined' ? response.data.parameters.height : '',
        blood_sugar: response.data.parameters?.blood_sugar && response.data.parameters.blood_sugar !== 'undefined' ? response.data.parameters.blood_sugar : '',
        cholesterol_level: response.data.parameters?.cholesterol_level && response.data.parameters.cholesterol_level !== 'undefined' ? response.data.parameters.cholesterol_level : '',
        Pressure_level: response.data.parameters?.Pressure_level && response.data.parameters.Pressure_level !== 'undefined' ? response.data.parameters.Pressure_level : '',
        notes: response.data.parameters?.notes && response.data.parameters.notes !== 'undefined' ? response.data.parameters.notes : '',
      });
    } catch (err) {
      setData(null);
      setError('Failed to load patient profile.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchPatient();
  }, [nationalId]);

  const onSaveAnalytics = async () => {
    if (!nationalId) return;
    setSavingVitals(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `http://localhost:3000/nurse/patient-analytics`,
        { patientNationalId: nationalId, ...analyticsForm },
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      await fetchPatient();
    } catch (err) {
      setError('Failed to save patient parameters.');
      console.error(err);
    } finally {
      setSavingVitals(false);
    }
  };

  const onUploadReport = async () => {
    if (!data?.patient?._id) {
      setError('Patient id is missing.');
      return;
    }
    if (!reportFile) {
      setError('Please choose a report file.');
      return;
    }

    setSavingReport(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      const nurseId = localStorage.getItem('userId') || '';
      const hospitalId = reportForm.hospitalId.trim() || localStorage.getItem('hospitalId') || 'general-hospital';

      const formData = new FormData();
      formData.append('document', reportFile);
      formData.append('patientId', data.patient._id);
      formData.append('uploadedById', nurseId);
      formData.append('uploadedByRole', 'NURSE');
      formData.append('hospitalId', hospitalId);
      formData.append('recordType', reportForm.recordType);
      formData.append('description', reportForm.description.trim());

      const response = await fetch('http://localhost:3000/records', {
        method: 'POST',
        body: formData,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to upload report');
      }

      setReportFile(null);
      setReportForm((current) => ({ ...current, description: '' }));
      await fetchPatient();
      setActiveTab('reports');
    } catch (err) {
      setError('Failed to upload patient report.');
      console.error(err);
    } finally {
      setSavingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.14),_transparent_22%),linear-gradient(135deg,#04070d_0%,#0a1320_42%,#0f1724_100%)] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 left-16 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute top-44 right-8 h-[28rem] w-[28rem] rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <NurseNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <Box sx={{ maxWidth: 1180, mx: 'auto', py: { xs: 5, md: 7 }, px: { xs: 2, md: 4 }, position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: 8,
            p: { xs: 3, md: 5 },
            background: 'linear-gradient(180deg, rgba(8,17,29,0.94) 0%, rgba(12,20,34,0.88) 100%)',
            backdropFilter: 'blur(22px)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
            border: '1px solid rgba(148,163,184,0.16)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <Box>
              <Typography variant="overline" sx={{ color: '#67e8f9', letterSpacing: '0.24em', fontWeight: 800 }}>
                Nurse Patient View
              </Typography>
              <Typography variant="h3" fontWeight={800} color="#effdff" mb={0.5}>Patient Profile</Typography>
              <Typography color="#9ac9da">NIC: {nationalId || 'N/A'}</Typography>
            </Box>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate('/addreports')}
              sx={{
                borderRadius: 999,
                px: 3,
                py: 1.1,
                borderColor: 'rgba(103,232,249,0.35)',
                color: '#d8fbff',
                background: 'rgba(15, 23, 42, 0.45)',
              }}
            >
              Back to Search
            </Button>
          </Box>

          {error && (
            <Paper elevation={0} sx={{ mt: 3, borderRadius: 4, p: 2, background: 'rgba(127, 29, 29, 0.28)', border: '1px solid rgba(248, 113, 113, 0.25)' }}>
              <Typography color="#fecaca">{error}</Typography>
            </Paper>
          )}

          <Box sx={{ display: 'flex', gap: 1.5, mt: 3.5, mb: 3.5, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              onClick={() => setActiveTab('records')}
              startIcon={<HeartPulse size={18} />}
              sx={{
                borderRadius: 999,
                px: 2.6,
                py: 1.1,
                background: activeTab === 'records' ? 'linear-gradient(90deg, #0891b2 0%, #14b8a6 100%)' : 'rgba(15, 23, 42, 0.55)',
                color: '#effdff',
                boxShadow: activeTab === 'records' ? '0 12px 28px rgba(6,182,212,0.25)' : 'none',
              }}
            >
              Parameters
            </Button>
            <Button
              variant="contained"
              onClick={() => setActiveTab('reports')}
              startIcon={<FileText size={18} />}
              sx={{
                borderRadius: 999,
                px: 2.6,
                py: 1.1,
                background: activeTab === 'reports' ? 'linear-gradient(90deg, #7c3aed 0%, #0ea5e9 100%)' : 'rgba(15, 23, 42, 0.55)',
                color: '#effdff',
                boxShadow: activeTab === 'reports' ? '0 12px 28px rgba(124,58,237,0.24)' : 'none',
              }}
            >
              Reports
            </Button>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CircularProgress size={20} />
              <Typography color="#b2ebf2">Loading patient data...</Typography>
            </Box>
          ) : data?.patient ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' }, gap: 3 }}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 6,
                  p: 3,
                  background: 'linear-gradient(180deg, rgba(9, 23, 38, 0.95) 0%, rgba(8, 16, 28, 0.92) 100%)',
                  border: '1px solid rgba(34,211,238,0.18)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.24)',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Box
                    sx={{
                      width: 62,
                      height: 62,
                      borderRadius: '18px',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'linear-gradient(135deg, rgba(34,211,238,0.24), rgba(16,185,129,0.2))',
                      border: '1px solid rgba(103,232,249,0.24)',
                      overflow: 'hidden',
                    }}
                  >
                    {profileImageUrl ? (
                      <img src={profileImageUrl} alt={data.patient.fullname} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <UserRound size={28} color="#67e8f9" />
                    )}
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#effdff">{data.patient.fullname}</Typography>
                    <Typography color="#9ecfe0">Active patient profile</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gap: 1.6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: '#a5f3fc' }}>
                    <Phone size={16} />
                    <Typography color="#d9fbff">{data.patient.phone}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: '#a5f3fc' }}>
                    <ShieldCheck size={16} />
                    <Typography color="#d9fbff">{data.patient.national_id}</Typography>
                  </Box>
                  {data.patient.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: '#a5f3fc' }}>
                      <Mail size={16} />
                      <Typography color="#d9fbff">{data.patient.email}</Typography>
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    mt: 3,
                    p: 2.2,
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, rgba(34,211,238,0.14), rgba(16,185,129,0.08))',
                    border: '1px solid rgba(34,211,238,0.14)',
                  }}
                >
                  <Typography color="#effdff" fontWeight={700} mb={0.8}>
                    Nurse Note
                  </Typography>
                  <Typography color="#b9dce8" variant="body2" sx={{ lineHeight: 1.7 }}>
                    Use this workspace to record patient parameters and attach supporting reports in a clean, traceable flow.
                  </Typography>
                </Box>

                {activeTab === 'reports' && (
                  <Box sx={{ mt: 4 }}>
                    <Typography variant="h6" color="#ede9fe" fontWeight={900} mb={2}>Patient Reports</Typography>
                    <Box display="flex" flexDirection="column" gap={1.5}>
                      {data.reports?.length ? visibleReports.map((report) => (
                        <Paper
                          key={report.recordId}
                          elevation={0}
                          sx={{
                            p: 2,
                            borderRadius: 4,
                            background: 'linear-gradient(180deg, rgba(22, 28, 45, 0.96), rgba(13, 18, 31, 0.96))',
                            border: '1px solid rgba(167,139,250,0.18)',
                          }}
                        >
                          <Typography fontWeight={700} color="#f5f3ff" sx={{ textTransform: 'capitalize' }}>{report.recordType}</Typography>
                          <Typography variant="body2" color="#f5f3ff" sx={{ mt: 0.8 }}>{report.description || 'No description provided.'}</Typography>
                          <Typography variant="caption" color="#94a3b8" sx={{ display: 'block', mt: 1.1 }}>
                            {report.createdAt ? new Date(report.createdAt).toLocaleString() : 'No date'} • {report.uploadedByRole || 'STAFF'}
                          </Typography>
                        </Paper>
                      )) : <Typography color="#d8b4fe">No reports uploaded yet.</Typography>}
                    </Box>
                    {data.reports.length > 2 && (
                      <Button
                        variant="text"
                        onClick={() => setShowAllReports((current) => !current)}
                        sx={{
                          mt: 1.5,
                          px: 0,
                          color: '#c4b5fd',
                          fontWeight: 700,
                          alignSelf: 'flex-start',
                        }}
                      >
                        {showAllReports ? 'Show Less Reports' : `View All Records (${data.reports.length})`}
                      </Button>
                    )}
                  </Box>
                )}
              </Paper>

              {activeTab === 'records' ? (
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 6,
                    p: 3,
                    background: 'linear-gradient(180deg, rgba(27, 19, 53, 0.94), rgba(18, 17, 39, 0.92))',
                    border: '1px solid rgba(167,139,250,0.22)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.24)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <HeartPulse size={20} color="#c4b5fd" />
                    <Typography variant="h6" color="#ede9fe" fontWeight={900}>Add Patient Parameters</Typography>
                  </Box>
                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField label="Weight" value={analyticsForm.weight} onChange={(e) => setAnalyticsForm((f) => ({ ...f, weight: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Height" value={analyticsForm.height} onChange={(e) => setAnalyticsForm((f) => ({ ...f, height: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Blood Sugar" value={analyticsForm.blood_sugar} onChange={(e) => setAnalyticsForm((f) => ({ ...f, blood_sugar: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Cholesterol Level" value={analyticsForm.cholesterol_level} onChange={(e) => setAnalyticsForm((f) => ({ ...f, cholesterol_level: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Pressure Level" value={analyticsForm.Pressure_level} onChange={(e) => setAnalyticsForm((f) => ({ ...f, Pressure_level: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Notes" value={analyticsForm.notes} onChange={(e) => setAnalyticsForm((f) => ({ ...f, notes: e.target.value }))} fullWidth multiline minRows={2} sx={darkTextFieldSx} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={onSaveAnalytics}
                      disabled={savingVitals}
                      startIcon={<Activity size={18} />}
                      sx={{
                        borderRadius: 999,
                        px: 3,
                        py: 1.1,
                        background: 'linear-gradient(90deg, #8b5cf6 0%, #06b6d4 100%)',
                        color: '#f8fafc',
                        boxShadow: '0 12px 26px rgba(59,130,246,0.24)',
                      }}
                    >
                      {savingVitals ? 'Saving...' : 'Save Parameters'}
                    </Button>
                  </Box>
                </Paper>
              ) : (
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 6,
                    p: 3,
                    background: 'linear-gradient(180deg, rgba(6, 42, 36, 0.94), rgba(7, 28, 27, 0.92))',
                    border: '1px solid rgba(52,211,153,0.22)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.24)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <Upload size={20} color="#6ee7b7" />
                    <Typography variant="h6" color="#d1fae5" fontWeight={900}>Add Patient Report</Typography>
                  </Box>
                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField label="Record Type" value={reportForm.recordType} onChange={(e) => setReportForm((f) => ({ ...f, recordType: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Hospital ID" value={reportForm.hospitalId} onChange={(e) => setReportForm((f) => ({ ...f, hospitalId: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Description" value={reportForm.description} onChange={(e) => setReportForm((f) => ({ ...f, description: e.target.value }))} fullWidth multiline minRows={3} sx={darkTextFieldSx} />
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 4,
                        border: '1px dashed rgba(110,231,183,0.35)',
                        background: 'rgba(15, 23, 42, 0.42)',
                        px: 2,
                        py: 1.5,
                        color: '#d1fae5',
                      }}
                    >
                      <input type="file" onChange={(e) => setReportFile(e.target.files?.[0] || null)} />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={onUploadReport}
                      disabled={savingReport}
                      startIcon={<Upload size={18} />}
                      sx={{
                        borderRadius: 999,
                        px: 3,
                        py: 1.1,
                        background: 'linear-gradient(90deg, #059669 0%, #06b6d4 100%)',
                        color: '#f0fdf4',
                        boxShadow: '0 12px 26px rgba(16,185,129,0.24)',
                      }}
                    >
                      {savingReport ? 'Uploading...' : 'Upload Report'}
                    </Button>
                  </Box>
                </Paper>
              )}
            </Box>
          ) : null}
        </Paper>
      </Box>
    </div>
  );
}
