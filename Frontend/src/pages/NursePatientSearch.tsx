import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import NurseNavbar from '../components/NurseNavbar';
import { TextField, Paper, Typography, Box, Button } from '@mui/material';

type RawPatient = {
  _id: string;
  fullname: string;
  phone: string;
  national_id?: string;
};

const useQuery = () => new URLSearchParams(useLocation().search);

const isCanceledRequest = (err: unknown) => {
  if (axios.isAxiosError(err)) return err.code === 'ERR_CANCELED';
  return err instanceof Error && err.name === 'CanceledError';
};

export default function NursePatientSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const query = useQuery();
  const patientId = query.get('id');
  const mode = useMemo(() => (location.pathname.includes('reports') ? 'reports' : 'records'), [location.pathname]);

  const [search, setSearch] = useState('');
  const [availablePatients, setAvailablePatients] = useState<RawPatient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const queryId = (search || patientId || '').trim();
    if (!queryId) {
      setAvailablePatients([]);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(
          `http://localhost:3000/nurse/searchpatient?id=${encodeURIComponent(queryId)}`,
          {
            signal: controller.signal,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const patients = Array.isArray(response.data) ? response.data : [response.data];
        setAvailablePatients(patients);
        setError(null);
      } catch (err) {
        if (isCanceledRequest(err)) return;
        setError('Failed to fetch patients. Please try again.');
        console.error(err);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, patientId]);

  const onSelectPatient = (p: RawPatient) => {
    const nationalId = (p.national_id || '').trim();
    if (!nationalId) {
      setError('Selected patient has no national_id to open profile.');
      return;
    }
    navigate(`/nurse/patient?national_id=${encodeURIComponent(nationalId)}&tab=${mode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#10131a] to-[#181c24] relative overflow-hidden">
      <NurseNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Box sx={{ maxWidth: 900, mx: 'auto', py: 8, px: { xs: 2, md: 4 } }}>
        <Paper elevation={8} sx={{ borderRadius: 6, p: { xs: 3, md: 6 }, background: 'rgba(10,12,24,0.92)', backdropFilter: 'blur(20px)', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.7)', border: '1.5px solid #222b3a' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} color="#00eaff">Search Patient</Typography>
              <Typography color="#80deea">
                Choose a patient to {mode === 'reports' ? 'add reports' : 'add parameters'}.
              </Typography>
            </Box>
            <Button variant="outlined" color="inherit" onClick={() => navigate('/nurse/dashboard')}>
              Back to Dashboard
            </Button>
          </Box>

          {error && <Typography color="error" mb={2}>{error}</Typography>}

          <TextField
            fullWidth
            variant="outlined"
            label="Search patient by NIC or name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              mb: 4,
              input: { color: '#e0f7fa', background: '#181c24' },
              label: { color: '#00eaff' },
              '& .MuiOutlinedInput-root': {
                background: '#181c24',
                '& fieldset': { borderColor: '#00eaff' },
                '&:hover fieldset': { borderColor: '#00eaff' },
              },
            }}
            InputLabelProps={{ style: { color: '#00eaff' } }}
          />

          <Paper elevation={4} sx={{ borderRadius: 4, p: 3, background: 'rgba(0, 40, 60, 0.85)', border: '1.5px solid #00eaff', mb: 2, boxShadow: '0 2px 12px #00eaff22' }}>
            <Typography variant="h6" color="#00eaff" fontWeight={600} mb={2}>Matching Patients</Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              {availablePatients.length > 0 ? (
                availablePatients.map((p) => (
                  <Paper
                    key={p._id}
                    elevation={2}
                    sx={{ p: 2, borderRadius: 2, background: 'rgba(0, 40, 60, 0.95)', boxShadow: '0 2px 8px #00eaff33', cursor: 'pointer' }}
                    onClick={() => onSelectPatient(p)}
                  >
                    <Typography fontWeight={600} color="#e0f7fa">{p.fullname}</Typography>
                    <Typography variant="body2" color="#80deea">Phone: {p.phone}</Typography>
                    <Typography variant="body2" color="#80deea">NIC: {p.national_id || 'N/A'}</Typography>
                  </Paper>
                ))
              ) : (
                <Typography color="#b2ebf2">No matching patients found.</Typography>
              )}
            </Box>
          </Paper>
        </Paper>
      </Box>
    </div>
  );
}
