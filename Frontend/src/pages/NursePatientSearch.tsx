import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { TextField, Paper, Typography, Box, Button } from '@mui/material';
import { Search, UserRound, FileText, Activity, ArrowRight } from 'lucide-react';
import NurseNavbar from '../components/NurseNavbar';
import { apiUrl } from '../lib/api';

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
          apiUrl(`/nurse/searchpatient?id=${encodeURIComponent(queryId)}`),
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_26%),linear-gradient(135deg,#04070d_0%,#09111f_45%,#101927_100%)] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-12 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute top-40 right-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <NurseNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <Box sx={{ maxWidth: 1040, mx: 'auto', py: { xs: 5, md: 8 }, px: { xs: 2, md: 4 }, position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: 8,
            p: { xs: 3, md: 5 },
            background: 'linear-gradient(180deg, rgba(8,17,29,0.92) 0%, rgba(12,21,35,0.86) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 28px 80px rgba(0,0,0,0.45)',
            border: '1px solid rgba(148, 163, 184, 0.16)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 4, alignItems: 'center' }}>
            <Box>
              <Typography variant="overline" sx={{ color: '#67e8f9', letterSpacing: '0.24em', fontWeight: 800 }}>
                Nurse Workspace
              </Typography>
              <Typography variant="h3" fontWeight={800} color="#e6fbff" sx={{ mb: 1 }}>
                Find a Patient Quickly
              </Typography>
              <Typography color="#93c5d9" sx={{ maxWidth: 560, lineHeight: 1.7 }}>
                Choose a patient to {mode === 'reports' ? 'add reports' : 'add parameters'}.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate('/nurse/dashboard')}
              sx={{
                borderRadius: 999,
                px: 3,
                py: 1.1,
                borderColor: 'rgba(103,232,249,0.35)',
                color: '#d8fbff',
                background: 'rgba(15, 23, 42, 0.45)',
              }}
            >
              Back to Dashboard
            </Button>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.3fr 0.7fr' }, gap: 2, mb: 4 }}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 5,
                p: 2.5,
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.16), rgba(14, 165, 233, 0.08))',
                border: '1px solid rgba(34,211,238,0.2)',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Search size={18} color="#67e8f9" />
                <Typography color="#e6fbff" fontWeight={700}>Search by NIC or patient name</Typography>
              </Box>
              <Typography color="#b6d8e4" variant="body2">
                Open a patient profile to update clinical parameters or attach a new care report.
              </Typography>
            </Paper>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 5,
                p: 2.5,
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(6, 95, 70, 0.1))',
                border: '1px solid rgba(52,211,153,0.18)',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                {mode === 'reports' ? <FileText size={18} color="#6ee7b7" /> : <Activity size={18} color="#6ee7b7" />}
                <Typography color="#eafff7" fontWeight={700}>
                  {mode === 'reports' ? 'Report Upload Mode' : 'Parameter Update Mode'}
                </Typography>
              </Box>
              <Typography color="#c4f1df" variant="body2">
                {mode === 'reports' ? 'Attach new medical documents for selected patients.' : 'Capture the latest patient vitals and observations.'}
              </Typography>
            </Paper>
          </Box>

          {error && (
            <Paper elevation={0} sx={{ mb: 3, borderRadius: 4, p: 2, background: 'rgba(127, 29, 29, 0.28)', border: '1px solid rgba(248, 113, 113, 0.25)' }}>
              <Typography color="#fecaca">{error}</Typography>
            </Paper>
          )}

          <TextField
            fullWidth
            variant="outlined"
            label="Search patient by NIC or name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              mb: 4,
              input: { color: '#ecfeff', background: '#101826', borderRadius: '18px' },
              label: { color: '#7dd3fc' },
              '& .MuiOutlinedInput-root': {
                background: 'rgba(15, 23, 42, 0.7)',
                borderRadius: '18px',
                '& fieldset': { borderColor: 'rgba(103, 232, 249, 0.35)' },
                '&:hover fieldset': { borderColor: '#67e8f9' },
                '&.Mui-focused fieldset': { borderColor: '#67e8f9', boxShadow: '0 0 0 3px rgba(103,232,249,0.12)' },
              },
            }}
            InputLabelProps={{ style: { color: '#7dd3fc' } }}
          />

          <Paper
            elevation={0}
            sx={{
              borderRadius: 6,
              p: 3,
              background: 'rgba(5, 12, 22, 0.62)',
              border: '1px solid rgba(148,163,184,0.14)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
            }}
          >
            <Typography variant="h6" color="#dffaff" fontWeight={700} mb={2.5}>Matching Patients</Typography>
            <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
              {availablePatients.length > 0 ? (
                availablePatients.map((p) => (
                  <Paper
                    key={p._id}
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 4,
                      background: 'linear-gradient(180deg, rgba(11, 26, 40, 0.92) 0%, rgba(7, 17, 30, 0.92) 100%)',
                      border: '1px solid rgba(34,211,238,0.15)',
                      boxShadow: '0 16px 32px rgba(0,0,0,0.24)',
                      cursor: 'pointer',
                      transition: 'all 180ms ease',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        borderColor: 'rgba(103,232,249,0.45)',
                        boxShadow: '0 22px 40px rgba(0,0,0,0.34)',
                      },
                    }}
                    onClick={() => onSelectPatient(p)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                      <Box sx={{ display: 'flex', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '14px',
                            display: 'grid',
                            placeItems: 'center',
                            background: 'linear-gradient(135deg, rgba(34,211,238,0.22), rgba(16,185,129,0.18))',
                            border: '1px solid rgba(103,232,249,0.25)',
                          }}
                        >
                          <UserRound size={20} color="#67e8f9" />
                        </Box>
                        <Box>
                          <Typography fontWeight={700} color="#effdff">{p.fullname}</Typography>
                          <Typography variant="body2" color="#8fd3e8" sx={{ mt: 0.5 }}>Phone: {p.phone}</Typography>
                          <Typography variant="body2" color="#8fd3e8">NIC: {p.national_id || 'N/A'}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: '#67e8f9' }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.14em' }}>OPEN</Typography>
                        <ArrowRight size={16} />
                      </Box>
                    </Box>
                  </Paper>
                ))
              ) : (
                <Box sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 6 }}>
                  <Typography color="#d3eef5" fontWeight={700} mb={1}>No matching patients found.</Typography>
                  <Typography color="#89aebe">Try searching by NIC or a patient&apos;s full name.</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Paper>
      </Box>
    </div>
  );
}


