import { useState, useEffect } from "react";
import DashboardNavbar from '../components/DashboardNavbar';
import axios from 'axios';
import { apiUrl } from '../lib/api';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, User, Phone, CreditCard, Eye, PlusCircle, Users } from 'lucide-react';
import BackgroundDecorations from '../components/PatientProfile/BackgroundDecorations';

type RawPatient = {
  _id: string;
  fullname: string;
  phone: string;
  national_id?: string;
};

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

function AddPatient() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [availablePatients, setAvailablePatients] = useState<RawPatient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const query = useQuery();
  const patientId = query.get('id');

  const isCanceledRequest = (err: unknown) => {
    if (axios.isAxiosError(err)) return err.code === 'ERR_CANCELED';
    return err instanceof Error && err.name === 'CanceledError';
  };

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
          apiUrl(`/doctor/searchpatient?id=${encodeURIComponent(queryId)}`),
          {
            signal: controller.signal,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const patients = Array.isArray(response.data) ? response.data : [response.data];
        setAvailablePatients(patients);
        setError(null);
      } catch (err: unknown) {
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

  const openPatient = (p: RawPatient, mode: 'view' | 'add-data') => {
    const nationalId = (p.national_id || '').trim();
    if (!nationalId) {
      setError('Selected patient has no national_id to open records.');
      return;
    }
    if (mode === 'view') {
      navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=view`);
      return;
    }
    navigate(`/doctor/patient?national_id=${encodeURIComponent(nationalId)}&mode=${mode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 relative overflow-hidden">
      <BackgroundDecorations />
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main className="flex-1 p-4 lg:p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto space-y-8"
        >
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Search Patients</h1>
            <p className="text-gray-400 text-lg">Find and manage patient records by NIC or name</p>
          </div>

          {/* Search Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-white/20 bg-white/10 p-6 lg:p-8 backdrop-blur-xl shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-cyan-400/20 border border-cyan-400/30">
                <Search size={20} className="text-cyan-300" />
              </div>
              <h2 className="text-xl font-semibold text-white">Patient Lookup</h2>
            </div>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient by NIC or name..."
                className="w-full rounded-xl border border-white/20 bg-black/20 pl-12 pr-4 py-3.5 text-white outline-none transition placeholder:text-gray-500 focus:border-cyan-400/60 focus:bg-black/30"
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-200 text-sm"
              >
                {error}
              </motion.div>
            )}
          </motion.div>

          {/* Results Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            {/* Results Header */}
            <div className="p-6 lg:p-8 border-b border-white/10">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/10 border border-white/20">
                    <Users size={18} className="text-gray-300" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Matching Patients</h2>
                </div>
                <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-300">
                  {availablePatients.length} result{availablePatients.length === 1 ? '' : 's'}
                </div>
              </div>
            </div>

            {/* Results List */}
            <div className="p-6 lg:p-8 space-y-4">
              {availablePatients.length > 0 ? (
                availablePatients.map((p, index) => (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.08 * index }}
                    className="bg-white/5 rounded-xl p-5 border border-white/10 hover:bg-white/10 transition-all duration-200"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      {/* Patient Info */}
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/40 to-blue-600/40 border border-white/20 flex items-center justify-center flex-shrink-0">
                          <User size={20} className="text-white" />
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-white font-semibold text-lg leading-tight">{p.fullname}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                              <Phone size={13} className="text-gray-500" />
                              <span>{p.phone || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                              <CreditCard size={13} className="text-gray-500" />
                              <span>NIC: {p.national_id || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => openPatient(p, 'view')}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15"
                        >
                          <Eye size={15} />
                          View
                        </button>
                        <button
                          onClick={() => openPatient(p, 'add-data')}
                          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/20 px-4 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/30"
                        >
                          <PlusCircle size={15} />
                          Add Data
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                    <Users size={24} className="text-gray-600" />
                  </div>
                  <p className="text-gray-400 text-sm">
                    {search.trim()
                      ? 'No matching patients found. Try a different NIC or name.'
                      : 'Start typing to search for patients.'}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}

export default AddPatient;