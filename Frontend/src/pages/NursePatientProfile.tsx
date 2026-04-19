import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import NurseNavbar from '../components/NurseNavbar';
import { Box, Paper, Typography, Button, CircularProgress, TextField } from '@mui/material';

type PatientDetails = {
  _id: string;
  fullname: string;
  phone: string;
  national_id: string;
  email?: string;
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
  input: { color: '#e0f7fa', background: '#181c24' },
  label: { color: '#00eaff' },
  '& .MuiOutlinedInput-root': {
    background: '#181c24',
    '& fieldset': { borderColor: '#00eaff' },
    '&:hover fieldset': { borderColor: '#00eaff' },
  },
} as const;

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
    <div className="min-h-screen bg-gradient-to-br from-black via-[#10131a] to-[#181c24] relative overflow-hidden">
      <NurseNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Box sx={{ maxWidth: 1100, mx: 'auto', py: 6, px: { xs: 2, md: 4 } }}>
        <Paper elevation={8} sx={{ borderRadius: 6, p: { xs: 3, md: 5 }, background: 'rgba(10,12,24,0.92)', backdropFilter: 'blur(20px)', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.7)', border: '1.5px solid #222b3a' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h4" fontWeight={800} color="#00eaff" mb={0.5}>Patient Profile</Typography>
              <Typography color="#80deea">NIC: {nationalId || 'N/A'}</Typography>
            </Box>
            <Button variant="outlined" color="inherit" onClick={() => navigate(activeTab === 'reports' ? '/addreports' : '/addrecords')}>
              Back to Search
            </Button>
          </Box>

          {error && <Typography color="error" mt={2}>{error}</Typography>}

          <Box sx={{ display: 'flex', gap: 2, mt: 3, mb: 3 }}>
            <Button variant={activeTab === 'records' ? 'contained' : 'outlined'} onClick={() => setActiveTab('records')}>Parameters</Button>
            <Button variant={activeTab === 'reports' ? 'contained' : 'outlined'} onClick={() => setActiveTab('reports')}>Reports</Button>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CircularProgress size={20} />
              <Typography color="#b2ebf2">Loading patient data...</Typography>
            </Box>
          ) : data?.patient ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' }, gap: 3 }}>
              <Paper elevation={4} sx={{ borderRadius: 4, p: 3, background: 'rgba(0, 40, 60, 0.85)', border: '1.5px solid #00eaff', boxShadow: '0 2px 12px #00eaff22' }}>
                <Typography variant="h6" color="#00eaff" fontWeight={800} mb={2}>Patient Details</Typography>
                <Typography fontWeight={800} color="#e0f7fa">{data.patient.fullname}</Typography>
                <Typography variant="body2" color="#80deea">Phone: {data.patient.phone}</Typography>
                <Typography variant="body2" color="#80deea">NIC: {data.patient.national_id}</Typography>
                {data.patient.email && <Typography variant="body2" color="#80deea">Email: {data.patient.email}</Typography>}

                {activeTab === 'reports' && (
                  <Box sx={{ mt: 4 }}>
                    <Typography variant="h6" color="#c4b5fd" fontWeight={900} mb={2}>Patient Reports</Typography>
                    <Box display="flex" flexDirection="column" gap={1.5}>
                      {data.reports?.length ? data.reports.map((report) => (
                        <Paper key={report.recordId} elevation={2} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 28, 45, 0.95)', boxShadow: '0 2px 8px #a78bfa33' }}>
                          <Typography fontWeight={700} color="#f5f3ff">{report.recordType}</Typography>
                          <Typography variant="body2" color="#c4b5fd">{report.description || 'No description provided.'}</Typography>
                          <Typography variant="caption" color="#94a3b8">
                            {report.createdAt ? new Date(report.createdAt).toLocaleString() : 'No date'} • {report.uploadedByRole || 'STAFF'}
                          </Typography>
                        </Paper>
                      )) : <Typography color="#d8b4fe">No reports uploaded yet.</Typography>}
                    </Box>
                  </Box>
                )}
              </Paper>

              {activeTab === 'records' ? (
                <Paper elevation={4} sx={{ borderRadius: 4, p: 3, background: 'rgba(40, 20, 70, 0.85)', border: '1.5px solid #a78bfa', boxShadow: '0 2px 12px #a78bfa33' }}>
                  <Typography variant="h6" color="#c4b5fd" fontWeight={900} mb={2}>Add Patient Parameters</Typography>
                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField label="Weight" value={analyticsForm.weight} onChange={(e) => setAnalyticsForm((f) => ({ ...f, weight: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Height" value={analyticsForm.height} onChange={(e) => setAnalyticsForm((f) => ({ ...f, height: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Blood Sugar" value={analyticsForm.blood_sugar} onChange={(e) => setAnalyticsForm((f) => ({ ...f, blood_sugar: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Cholesterol Level" value={analyticsForm.cholesterol_level} onChange={(e) => setAnalyticsForm((f) => ({ ...f, cholesterol_level: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Pressure Level" value={analyticsForm.Pressure_level} onChange={(e) => setAnalyticsForm((f) => ({ ...f, Pressure_level: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Notes" value={analyticsForm.notes} onChange={(e) => setAnalyticsForm((f) => ({ ...f, notes: e.target.value }))} fullWidth multiline minRows={2} sx={darkTextFieldSx} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button variant="contained" onClick={onSaveAnalytics} disabled={savingVitals}>
                      {savingVitals ? 'Saving...' : 'Save Parameters'}
                    </Button>
                  </Box>
                </Paper>
              ) : (
                <Paper elevation={4} sx={{ borderRadius: 4, p: 3, background: 'rgba(0, 60, 40, 0.85)', border: '1.5px solid #00ffb7', boxShadow: '0 2px 12px #00ffb733' }}>
                  <Typography variant="h6" color="#00ffb7" fontWeight={900} mb={2}>Add Patient Report</Typography>
                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField label="Record Type" value={reportForm.recordType} onChange={(e) => setReportForm((f) => ({ ...f, recordType: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Hospital ID" value={reportForm.hospitalId} onChange={(e) => setReportForm((f) => ({ ...f, hospitalId: e.target.value }))} fullWidth sx={darkTextFieldSx} />
                    <TextField label="Description" value={reportForm.description} onChange={(e) => setReportForm((f) => ({ ...f, description: e.target.value }))} fullWidth multiline minRows={3} sx={darkTextFieldSx} />
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <input type="file" onChange={(e) => setReportFile(e.target.files?.[0] || null)} />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button variant="contained" color="success" onClick={onUploadReport} disabled={savingReport}>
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
