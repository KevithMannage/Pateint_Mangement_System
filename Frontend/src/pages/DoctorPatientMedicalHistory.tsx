import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DashboardNavbar from '../components/DashboardNavbar';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  TextField,
} from '@mui/material';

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

const darkTextFieldSx = {
  input: { color: '#e0f7fa', background: '#181c24' },
  label: { color: '#00eaff' },
  '& .MuiOutlinedInput-root': {
    background: '#181c24',
    '& fieldset': { borderColor: '#00eaff' },
    '&:hover fieldset': { borderColor: '#00eaff' },
  },
} as const;

export default function DoctorPatientMedicalHistory() {
  const navigate = useNavigate();
  const query = useQuery();

  // We support both ?id=<national_id> and ?national_id=<national_id>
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
  const [analyticsForm, setAnalyticsForm] = useState({
    weight: '',
    height: '',
    blood_sugar: '',
    cholesterol_level: '',
    Pressure_level: '',
    notes: '',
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

  const resetAnalyticsForm = () => {
    setAnalyticsForm({
      weight: data?.parameters?.weight && data.parameters.weight !== 'undefined' ? data.parameters.weight : '',
      height: data?.parameters?.height && data.parameters.height !== 'undefined' ? data.parameters.height : '',
      blood_sugar: data?.parameters?.blood_sugar && data.parameters.blood_sugar !== 'undefined' ? data.parameters.blood_sugar : '',
      cholesterol_level: data?.parameters?.cholesterol_level && data.parameters.cholesterol_level !== 'undefined' ? data.parameters.cholesterol_level : '',
      Pressure_level: data?.parameters?.Pressure_level && data.parameters.Pressure_level !== 'undefined' ? data.parameters.Pressure_level : '',
      notes: data?.parameters?.notes && data.parameters.notes !== 'undefined' ? data.parameters.notes : '',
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
        `http://localhost:3000/doctor/getinformationpatient?id=${encodeURIComponent(nationalId)}`,
        {
          signal,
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
      if (isCanceledRequest(err)) return;
      setData(null);
      setError('Failed to load patient medical records.');
      console.error(err);
    } finally {
      setLoading(false);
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
    if (!nationalId) {
      setError('Patient national id is missing.');
      return;
    }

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
        chronicDiseases: form.chronicDiseases
          ? form.chronicDiseases.split(',').map((s) => s.trim()).filter(Boolean)
          : undefined,
        allergies: form.allergies
          ? form.allergies.split(',').map((s) => s.trim()).filter(Boolean)
          : undefined,
      };

      if (editingHistoryId) {
        await axios.put(`http://localhost:3000/doctor/medicalhistory/${editingHistoryId}`, payload, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      } else {
        await axios.post(`http://localhost:3000/doctor/medicalhistory`, payload, {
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

  const onSaveAnalytics = async () => {
    if (!nationalId) {
      setError('Patient national id is missing.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `http://localhost:3000/doctor/patient-analytics`,
        {
          patientNationalId: nationalId,
          ...analyticsForm,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      await fetchPatient();
    } catch (err) {
      setError('Failed to save patient analytics.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#10131a] to-[#181c24] relative overflow-hidden">
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <Box sx={{ maxWidth: 1100, mx: 'auto', py: 6, px: { xs: 2, md: 4 } }}>
        <Paper
          elevation={8}
          sx={{
            borderRadius: 6,
            p: { xs: 3, md: 5 },
            background: 'rgba(10,12,24,0.92)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px 0 rgba(0,0,0,0.7)',
            border: '1.5px solid #222b3a',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h4" fontWeight={800} color="#00eaff" mb={0.5}>
                Patient Medical Records
              </Typography>
              <Typography color="#80deea">NIC: {nationalId || 'N/A'}</Typography>
            </Box>

            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate('/addpatient')}
              sx={{ fontWeight: 800, borderRadius: 2 }}
            >
              Back to Search
            </Button>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, mt: 3, flexWrap: 'wrap' }}>
            <Button
              variant={activeMode === 'view' ? 'contained' : 'outlined'}
              onClick={() => setActiveMode('view')}
              sx={{
                fontWeight: 800,
                borderRadius: 2,
                borderColor: '#00eaff',
                color: activeMode === 'view' ? '#04131a' : '#00eaff',
                background: activeMode === 'view' ? '#00eaff' : 'transparent',
              }}
            >
              View
            </Button>
            <Button
              variant={activeMode === 'add-data' ? 'contained' : 'outlined'}
              onClick={() => setActiveMode('add-data')}
              sx={{
                fontWeight: 800,
                borderRadius: 2,
                borderColor: '#00ffb7',
                color: activeMode === 'add-data' ? '#04131a' : '#00ffb7',
                background: activeMode === 'add-data' ? '#00ffb7' : 'transparent',
              }}
            >
              Add Data
            </Button>
          </Box>

          {error && (
            <Typography color="error" mt={2}>
              {error}
            </Typography>
          )}

          <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <Paper
              elevation={4}
              sx={{
                borderRadius: 4,
                p: 3,
                background: 'rgba(0, 40, 60, 0.85)',
                border: '1.5px solid #00eaff',
                boxShadow: '0 2px 12px #00eaff22',
              }}
            >
              <Typography variant="h6" color="#00eaff" fontWeight={800} mb={2}>
                Patient & History
              </Typography>

              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CircularProgress size={20} />
                  <Typography color="#b2ebf2">Loading patient data...</Typography>
                </Box>
              ) : (
                <>
                  {data?.patient && (
                    <Box sx={{ mb: 2 }}>
                      <Typography fontWeight={800} color="#e0f7fa">
                        {data.patient.fullname}
                      </Typography>
                      <Typography variant="body2" color="#80deea">
                        Phone: {data.patient.phone}
                      </Typography>
                      {data.patient.email && (
                        <Typography variant="body2" color="#80deea">
                          Email: {data.patient.email}
                        </Typography>
                      )}
                    </Box>
                  )}

                  <Box display="flex" flexDirection="column" gap={1.5}>
                    {(data?.records || []).length > 0 ? (
                      data!.records
                        .slice()
                        .sort((a, b) => {
                          const ad = a.date ? new Date(a.date).getTime() : 0;
                          const bd = b.date ? new Date(b.date).getTime() : 0;
                          return bd - ad;
                        })
                        .map((r) => (
                          <Paper
                            key={r._id}
                            elevation={2}
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              background: 'rgba(0, 40, 60, 0.95)',
                              boxShadow: '0 2px 8px #00eaff33',
                            }}
                          >
                            <Typography fontWeight={800} color="#e0f7fa">
                              {r.identifications || r.chiefComplaint || 'Medical history'}
                            </Typography>
                            <Typography variant="body2" color="#80deea">
                              Date: {r.date ? new Date(r.date).toLocaleDateString() : 'N/A'}
                            </Typography>
                            {r.notes && (
                              <Typography variant="body2" color="#b2ebf2" sx={{ mt: 0.5 }}>
                                Notes: {r.notes}
                              </Typography>
                            )}
                            {activeMode === 'add-data' && (
                              <Box sx={{ mt: 1.2, display: 'flex', gap: 1 }}>
                                <Button
                                  variant="contained"
                                  color="info"
                                  onClick={() => onEditRecord(r)}
                                  sx={{ fontWeight: 900, borderRadius: 2 }}
                                >
                                  Edit
                                </Button>
                              </Box>
                            )}
                          </Paper>
                        ))
                    ) : (
                      <Typography color="#b2ebf2">No medical history records found.</Typography>
                    )}
                  </Box>
                </>
              )}
            </Paper>

            {activeMode === 'view' ? (
              <Paper
                elevation={4}
                sx={{
                  borderRadius: 4,
                  p: 3,
                  background: 'rgba(40, 20, 70, 0.85)',
                  border: '1.5px solid #a78bfa',
                  boxShadow: '0 2px 12px #a78bfa33',
                }}
              >
                <Typography variant="h6" color="#c4b5fd" fontWeight={900} mb={2}>
                  Patient Analytics / Vitals
                </Typography>

                <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Weight</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.weight || 'N/A'}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Height</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.height || 'N/A'}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Blood Sugar</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.blood_sugar || 'N/A'}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Cholesterol</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.cholesterol_level || 'N/A'}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Pressure Level</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.Pressure_level || 'N/A'}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2, background: 'rgba(22, 18, 35, 0.85)' }}>
                    <Typography variant="body2" color="#c4b5fd">Notes</Typography>
                    <Typography fontWeight={700} color="#f5f3ff">{data?.parameters?.notes || 'N/A'}</Typography>
                  </Paper>
                </Box>
              </Paper>
            ) : (
              <>
                <Paper
                  elevation={4}
                  sx={{
                    borderRadius: 4,
                    p: 3,
                    background: 'rgba(0, 60, 40, 0.85)',
                    border: '1.5px solid #00ffb7',
                    boxShadow: '0 2px 12px #00ffb733',
                  }}
                >
                  <Typography variant="h6" color="#00ffb7" fontWeight={900} mb={2}>
                    {editingHistoryId ? 'Update Medical History' : 'Add Medical History'}
                  </Typography>

                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField
                      label="Diagnosis / Identifications"
                      value={form.identifications}
                      onChange={(e) => setForm((f) => ({ ...f, identifications: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Chief Complaint"
                      value={form.chiefComplaint}
                      onChange={(e) => setForm((f) => ({ ...f, chiefComplaint: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Prescriptions"
                      value={form.prescriptions}
                      onChange={(e) => setForm((f) => ({ ...f, prescriptions: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Treatment Plan"
                      value={form.treatmentPlan}
                      onChange={(e) => setForm((f) => ({ ...f, treatmentPlan: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Notes"
                      value={form.notes}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      fullWidth
                      multiline
                      minRows={2}
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Risk Level (LOW/MEDIUM/HIGH/CRITICAL)"
                      value={form.riskLevel}
                      onChange={(e) => setForm((f) => ({ ...f, riskLevel: parseRiskLevel(e.target.value) }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Follow Up Date"
                      type="date"
                      value={form.followUpDate}
                      onChange={(e) => setForm((f) => ({ ...f, followUpDate: e.target.value }))}
                      InputLabelProps={{ shrink: true }}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Chronic Diseases (comma separated)"
                      value={form.chronicDiseases}
                      onChange={(e) => setForm((f) => ({ ...f, chronicDiseases: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                    <TextField
                      label="Allergies (comma separated)"
                      value={form.allergies}
                      onChange={(e) => setForm((f) => ({ ...f, allergies: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                      InputLabelProps={{ style: { color: '#00eaff' } }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={onSubmit}
                      disabled={saving}
                      sx={{ fontWeight: 900, borderRadius: 2 }}
                      startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
                    >
                      {saving ? 'Saving...' : editingHistoryId ? 'Update' : 'Save'}
                    </Button>

                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={resetForm}
                      disabled={saving}
                      sx={{ fontWeight: 900, borderRadius: 2 }}
                    >
                      Clear
                    </Button>
                  </Box>
                </Paper>

                <Paper
                  elevation={4}
                  sx={{
                    borderRadius: 4,
                    p: 3,
                    background: 'rgba(40, 20, 70, 0.85)',
                    border: '1.5px solid #a78bfa',
                    boxShadow: '0 2px 12px #a78bfa33',
                  }}
                >
                  <Typography variant="h6" color="#c4b5fd" fontWeight={900} mb={2}>
                    Patient Analytics / Vitals
                  </Typography>

                  <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                    <TextField
                      label="Weight"
                      value={analyticsForm.weight}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, weight: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Height"
                      value={analyticsForm.height}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, height: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Blood Sugar"
                      value={analyticsForm.blood_sugar}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, blood_sugar: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Cholesterol Level"
                      value={analyticsForm.cholesterol_level}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, cholesterol_level: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Pressure Level"
                      value={analyticsForm.Pressure_level}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, Pressure_level: e.target.value }))}
                      fullWidth
                      sx={darkTextFieldSx}
                    />
                    <TextField
                      label="Analytics Notes"
                      value={analyticsForm.notes}
                      onChange={(e) => setAnalyticsForm((f) => ({ ...f, notes: e.target.value }))}
                      fullWidth
                      multiline
                      minRows={2}
                      sx={darkTextFieldSx}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={onSaveAnalytics}
                      disabled={saving}
                      sx={{ fontWeight: 900, borderRadius: 2, background: '#8b5cf6' }}
                      startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
                    >
                      {saving ? 'Saving...' : 'Save Analytics'}
                    </Button>

                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={resetAnalyticsForm}
                      disabled={saving}
                      sx={{ fontWeight: 900, borderRadius: 2 }}
                    >
                      Reset Analytics
                    </Button>
                  </Box>
                </Paper>
              </>
            )}
          </Box>
        </Paper>
      </Box>
    </div>
  );
}
