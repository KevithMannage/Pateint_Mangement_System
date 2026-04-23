import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DashboardNavbar from '../components/DashboardNavbar';
import { Box, Paper, Typography, Button, CircularProgress } from '@mui/material';

type PatientDetails = {
  _id: string;
  fullname: string;
  phone: string;
  national_id: string;
  email?: string;
  age?: string;
  bloodgroup?: string;
  address?: string;
  sex?: string;
  profileImage?: string;
  role?: string;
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

const displayValue = (value?: string) => {
  if (!value || value === 'undefined') return 'N/A';
  return value;
};

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') return '';
  if (profileImage.startsWith('data:image')) return profileImage;
  if (profileImage.startsWith('http://') || profileImage.startsWith('https://')) return profileImage;
  return `http://localhost:3000/${profileImage.replace(/^\/+/, '')}`;
};

export default function DoctorPatientProfile() {
  const navigate = useNavigate();
  const query = useQuery();
  const nationalId = useMemo(() => (query.get('national_id') || query.get('id') || '').trim(), [query]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DoctorPatientInfoResponse | null>(null);

  useEffect(() => {
    if (!nationalId) {
      setError('Patient national id is missing.');
      setData(null);
      return;
    }

    const controller = new AbortController();
    const fetchPatient = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get<DoctorPatientInfoResponse>(
          `http://localhost:3000/doctor/getinformationpatient?id=${encodeURIComponent(nationalId)}`,
          {
            signal: controller.signal,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setData(response.data);
      } catch (err) {
        if (isCanceledRequest(err)) return;
        setData(null);
        setError('Failed to load patient profile.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    void fetchPatient();
    return () => controller.abort();
  }, [nationalId]);

  const profileImageUrl = getProfileImageUrl(data?.patient?.profileImage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0b1320] to-[#111827] relative overflow-hidden">
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <Box sx={{ maxWidth: 1180, mx: 'auto', py: { xs: 5, md: 7 }, px: { xs: 2, md: 4 } }}>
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight={800} color="#f8fbff" mb={0.5}>
                Patient Profile
              </Typography>
              <Typography color="#8fb7c9">
                Database-backed patient details and recent medical information
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => navigate('/addpatient')}
                sx={{ fontWeight: 800, borderRadius: 2 }}
              >
                Back to Search
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=add-data`)}
                sx={{ fontWeight: 800, borderRadius: 2, background: '#00eaff', color: '#04131a' }}
              >
                Add Data
              </Button>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 8 }}>
              <CircularProgress size={22} />
              <Typography color="#b2ebf2">Loading patient profile...</Typography>
            </Box>
          ) : error ? (
            <Typography color="error">{error}</Typography>
          ) : data?.patient ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.05fr 0.95fr' }, gap: 3 }}>
              <Paper
                elevation={3}
                sx={{
                  borderRadius: 4,
                  p: 3,
                  background: 'rgba(9, 18, 32, 0.92)',
                  border: '1px solid rgba(0, 234, 255, 0.18)',
                }}
              >
                <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', alignItems: 'center', mb: 3 }}>
                  <Box
                    sx={{
                      width: 104,
                      height: 104,
                      borderRadius: 4,
                      overflow: 'hidden',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'linear-gradient(135deg, rgba(0,234,255,0.22), rgba(59,130,246,0.2))',
                      border: '1px solid rgba(0,234,255,0.25)',
                    }}
                  >
                    {profileImageUrl ? (
                      <img src={profileImageUrl} alt={data.patient.fullname} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Typography variant="h4" fontWeight={800} color="#e0f7fa">
                        {data.patient.fullname.slice(0, 1).toUpperCase()}
                      </Typography>
                    )}
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#f8fbff">
                      {data.patient.fullname}
                    </Typography>
                    <Typography color="#7dd3fc" sx={{ mt: 0.8 }}>
                      NIC: {displayValue(data.patient.national_id)}
                    </Typography>
                    <Typography color="#9fb7c9" sx={{ mt: 0.5 }}>
                      Role: {displayValue(data.patient.role)}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Email</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.email)}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Phone</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.phone)}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Age</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.age)}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Sex</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.sex)}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Blood Group</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.bloodgroup)}</Typography>
                  </Paper>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                    <Typography variant="body2" color="#8fb7c9">Address</Typography>
                    <Typography fontWeight={700} color="#f8fbff">{displayValue(data.patient.address)}</Typography>
                  </Paper>
                </Box>
              </Paper>

              <Box sx={{ display: 'grid', gap: 3 }}>
                <Paper
                  elevation={3}
                  sx={{
                    borderRadius: 4,
                    p: 3,
                    background: 'rgba(24, 18, 46, 0.92)',
                    border: '1px solid rgba(167, 139, 250, 0.2)',
                  }}
                >
                  <Typography variant="h6" fontWeight={800} color="#ddd6fe" mb={2}>
                    Latest Vitals
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Weight</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.weight)}</Typography>
                    </Paper>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Height</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.height)}</Typography>
                    </Paper>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Blood Sugar</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.blood_sugar)}</Typography>
                    </Paper>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Cholesterol</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.cholesterol_level)}</Typography>
                    </Paper>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Pressure</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.Pressure_level)}</Typography>
                    </Paper>
                    <Paper elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)' }}>
                      <Typography variant="body2" color="#c4b5fd">Notes</Typography>
                      <Typography fontWeight={700} color="#f5f3ff">{displayValue(data.parameters?.notes)}</Typography>
                    </Paper>
                  </Box>
                </Paper>

                <Paper
                  elevation={3}
                  sx={{
                    borderRadius: 4,
                    p: 3,
                    background: 'rgba(4, 40, 60, 0.9)',
                    border: '1px solid rgba(0, 234, 255, 0.18)',
                  }}
                >
                  <Typography variant="h6" fontWeight={800} color="#bff6ff" mb={2}>
                    Medical History
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1.5}>
                    {data.records.length > 0 ? (
                      data.records
                        .slice()
                        .sort((a, b) => {
                          const ad = a.date ? new Date(a.date).getTime() : 0;
                          const bd = b.date ? new Date(b.date).getTime() : 0;
                          return bd - ad;
                        })
                        .map((record) => (
                          <Paper key={record._id} elevation={1} sx={{ p: 2, borderRadius: 3, background: 'rgba(0,0,0,0.16)' }}>
                            <Typography fontWeight={700} color="#f0fdff">
                              {record.identifications || record.chiefComplaint || 'Medical record'}
                            </Typography>
                            <Typography variant="body2" color="#8fd3e8" sx={{ mt: 0.5 }}>
                              Date: {record.date ? new Date(record.date).toLocaleDateString() : 'N/A'}
                            </Typography>
                            {record.notes && (
                              <Typography variant="body2" color="#d8f8ff" sx={{ mt: 0.8 }}>
                                Notes: {record.notes}
                              </Typography>
                            )}
                            {record.prescriptions && (
                              <Typography variant="body2" color="#d8f8ff" sx={{ mt: 0.5 }}>
                                Prescriptions: {record.prescriptions}
                              </Typography>
                            )}
                          </Paper>
                        ))
                    ) : (
                      <Typography color="#b2ebf2">No medical history records found.</Typography>
                    )}
                  </Box>
                </Paper>
              </Box>
            </Box>
          ) : null}
        </Paper>
      </Box>
    </div>
  );
}
