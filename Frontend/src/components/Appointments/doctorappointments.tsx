import { useEffect, useState } from 'react';
import { Calendar, Clock, User, Phone, Mail, Check, X, AlertCircle, Search, Filter, FileText, ExternalLink } from 'lucide-react';
import DashboardNavbar from "../DashboardNavbar";
import { API_BASE_URL as API_BASE } from "../../lib/api";

const API_BASE_URL = API_BASE;

type AppointmentRecord = {
  _id?: string;
  appointmentId?: string;
  patientId?: string;
  doctorId?: string;
  hospitalId?: string;
  date?: string;
  time?: string;
  status?: string;
  description?: string;
  docCID?: string;
  documentUrl?: string;
  patient?: {
    fullname?: string;
    email?: string;
    phone?: string;
    age?: string;
    national_id?: string;
    profileImage?: string;
  } | null;
};

type DoctorProfile = {
  fullname?: string;
  specialization?: string;
  hospital?: string;
  profileImage?: string;
};

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') {
    return '';
  }
  if (profileImage.startsWith('data:image') || profileImage.startsWith('http')) {
    return profileImage;
  }
  return profileImage;
};

const DoctorAppointmentDashboard = () => {
  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'all'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);

  useEffect(() => {
    fetchDoctorProfile();
    fetchAppointments();
  }, []);

  const fetchDoctorProfile = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/doctor/getinformation`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok && data.user) {
        setDoctorProfile(data.user);
      }
    } catch (fetchError) {
      console.error('Failed to fetch doctor profile', fetchError);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      const doctorId = localStorage.getItem('userId');
      const url = doctorId
        ? `${API_BASE_URL}/appointments?doctorId=${encodeURIComponent(doctorId)}`
        : `${API_BASE_URL}/appointments`;

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'x-msp-id': 'Org1MSP',
        },
      });

      if (!response.ok) {
        setError('Failed to fetch appointments');
        return;
      }

      const data = await response.json();
      setAppointments(Array.isArray(data) ? data : data.appointments || []);
    } catch (fetchError) {
      console.error('Failed to fetch appointments', fetchError);
      setError('Error fetching appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, action: 'confirm' | 'cancel') => {
    try {
      setActionLoadingId(appointmentId);
      setError('');
      setSuccess('');

      const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-msp-id': 'Org1MSP',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || `Failed to ${action} appointment`);
        return;
      }

      setSuccess(
        action === 'confirm'
          ? 'Appointment confirmed successfully'
          : 'Appointment cancelled successfully'
      );
      await fetchAppointments();
      setTimeout(() => setSuccess(''), 2500);
    } catch (updateError) {
      console.error(`Failed to ${action} appointment`, updateError);
      setError(`Error trying to ${action} appointment`);
    } finally {
      setActionLoadingId('');
    }
  };

  const formatAppointmentDate = (dateValue?: string) => {
    if (!dateValue) return 'No date available';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return dateValue;
    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatAppointmentTime = (dateValue?: string) => {
    if (!dateValue) return 'No time available';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return dateValue;
    return parsed.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const isSameDay = (dateValue?: string, compareDate = new Date()) => {
    if (!dateValue) return false;
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return false;

    return parsed.getFullYear() === compareDate.getFullYear()
      && parsed.getMonth() === compareDate.getMonth()
      && parsed.getDate() === compareDate.getDate();
  };

  const isUpcoming = (dateValue?: string) => {
    if (!dateValue) return false;
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDate = new Date(parsed);
    appointmentDate.setHours(0, 0, 0, 0);

    return appointmentDate > today;
  };

  const normalizedStatus = (status?: string) => String(status || '').toUpperCase();

  const getFilteredAppointments = () => {
    let filteredAppointments = appointments;

    if (activeTab === 'today') {
      filteredAppointments = filteredAppointments.filter((appointment) => isSameDay(appointment.date));
    } else if (activeTab === 'upcoming') {
      filteredAppointments = filteredAppointments.filter((appointment) => isUpcoming(appointment.date));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredAppointments = filteredAppointments.filter((appointment) =>
        String(appointment.patient?.fullname || '').toLowerCase().includes(query) ||
        String(appointment.patient?.email || '').toLowerCase().includes(query) ||
        String(appointment.description || '').toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      filteredAppointments = filteredAppointments.filter(
        (appointment) => normalizedStatus(appointment.status) === statusFilter.toUpperCase()
      );
    }

    return filteredAppointments;
  };

  const getStatusColor = (status?: string) => {
    switch (normalizedStatus(status)) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAppointments = getFilteredAppointments();
  const todayCount = appointments.filter((appointment) => isSameDay(appointment.date)).length;
  const confirmedCount = appointments.filter((appointment) => normalizedStatus(appointment.status) === 'CONFIRMED').length;
  const pendingCount = appointments.filter((appointment) => normalizedStatus(appointment.status) === 'PENDING').length;
  const cancelledCount = appointments.filter((appointment) => normalizedStatus(appointment.status) === 'CANCELLED').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 relative overflow-hidden">
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl shadow-xl mb-8 p-6 backdrop-blur-md bg-white/10 border border-white/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {getProfileImageUrl(doctorProfile?.profileImage) ? (
                <img
                  src={getProfileImageUrl(doctorProfile?.profileImage)}
                  alt={doctorProfile?.fullname || 'Doctor'}
                  className="w-16 h-16 rounded-full object-cover mr-4 border-4 border-white/20 shadow"
                />
              ) : (
                <div className="w-16 h-16 rounded-full mr-4 border-4 border-white/20 shadow bg-cyan-900/40 flex items-center justify-center">
                  <User className="h-8 w-8 text-cyan-200" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-white drop-shadow">{doctorProfile?.fullname || 'Doctor'}</h1>
                <p className="text-cyan-300 font-medium">{doctorProfile?.specialization || 'Specialist'}</p>
                <p className="text-gray-300">{doctorProfile?.hospital || 'Hospital'}</p>
              </div>
            </div>
            <div className="bg-cyan-900/40 p-3 rounded-full">
              <Calendar className="h-8 w-8 text-cyan-300" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="rounded-xl shadow-lg p-6 backdrop-blur-md bg-white/10 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Today's Appointments</p>
                <p className="text-2xl font-bold text-white">{todayCount}</p>
              </div>
              <div className="bg-cyan-900/40 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-cyan-300" />
              </div>
            </div>
          </div>
          <div className="rounded-xl shadow-lg p-6 backdrop-blur-md bg-white/10 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Confirmed</p>
                <p className="text-2xl font-bold text-green-400">{confirmedCount}</p>
              </div>
              <div className="bg-green-900/40 p-3 rounded-lg">
                <Check className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </div>
          <div className="rounded-xl shadow-lg p-6 backdrop-blur-md bg-white/10 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Pending</p>
                <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
              </div>
              <div className="bg-yellow-900/40 p-3 rounded-lg">
                <AlertCircle className="h-6 w-6 text-yellow-400" />
              </div>
            </div>
          </div>
          <div className="rounded-xl shadow-lg p-6 backdrop-blur-md bg-white/10 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Cancelled</p>
                <p className="text-2xl font-bold text-red-400">{cancelledCount}</p>
              </div>
              <div className="bg-red-900/40 p-3 rounded-lg">
                <X className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl shadow-xl mb-8 backdrop-blur-md bg-white/10 border border-white/20">
          <div className="flex border-b border-white/20">
            {[
              { id: 'today', label: "Today's Appointments" },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'all', label: 'All Appointments' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'today' | 'upcoming' | 'all')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors rounded-t-2xl ${
                  activeTab === tab.id
                    ? 'text-cyan-300 bg-white/10 border-b-2 border-cyan-400 shadow-inner backdrop-blur-md'
                    : 'text-gray-400 hover:text-cyan-200 hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl shadow-xl p-6 mb-8 backdrop-blur-md bg-white/10 border border-white/20">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search patients, email, or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ colorScheme: 'dark' }}
                className="pl-10 pr-8 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="all" className="bg-black text-cyan-100">All Status</option>
                <option value="confirmed" className="bg-black text-cyan-100">Confirmed</option>
                <option value="pending" className="bg-black text-cyan-100">Pending</option>
                <option value="cancelled" className="bg-black text-cyan-100">Cancelled</option>
                <option value="completed" className="bg-black text-cyan-100">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-900/40 backdrop-blur-xl rounded-2xl shadow-lg border border-red-700/30 p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
            <p className="text-red-200">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-300 hover:text-red-100">×</button>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-emerald-900/40 backdrop-blur-xl rounded-2xl shadow-lg border border-emerald-700/30 p-4 flex items-center gap-3">
            <Check className="h-5 w-5 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-200">{success}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
            </div>
            <p className="text-white mt-3">Loading appointments...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => {
              const appointmentId = appointment.appointmentId || appointment._id || '';
              const status = normalizedStatus(appointment.status);
              const canConfirm = status === 'PENDING';
              const canCancel = status === 'PENDING' || status === 'CONFIRMED';

              return (
                <div
                  key={appointmentId}
                  className="rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-shadow backdrop-blur-md bg-white/10 border border-white/20"
                >
                  <div className="flex items-start justify-between mb-4 gap-4">
                    <div className="flex items-start">
                      <div className="mr-4 flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10">
                        {getProfileImageUrl(appointment.patient?.profileImage) ? (
                          <img
                            src={getProfileImageUrl(appointment.patient?.profileImage)}
                            alt={appointment.patient?.fullname || 'Patient'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User className="h-6 w-6 text-cyan-300" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-white drop-shadow">
                          {appointment.patient?.fullname || 'Patient'}
                        </h3>
                        <p className="text-gray-300">Age: {appointment.patient?.age || 'N/A'}</p>
                        <div className="flex items-center mt-1">
                          <Phone className="h-4 w-4 text-cyan-300 mr-1" />
                          <span className="text-sm text-gray-300">{appointment.patient?.phone || 'N/A'}</span>
                        </div>
                        <div className="flex items-center mt-1">
                          <Mail className="h-4 w-4 text-cyan-300 mr-1" />
                          <span className="text-sm text-gray-300">{appointment.patient?.email || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right min-w-[180px]">
                      <div className="flex items-center justify-end mb-2">
                        <Calendar className="h-4 w-4 text-cyan-300 mr-1" />
                        <span className="text-sm text-gray-300">{formatAppointmentDate(appointment.date)}</span>
                      </div>
                      <div className="flex items-center justify-end mb-2">
                        <Clock className="h-4 w-4 text-cyan-300 mr-1" />
                        <span className="text-sm text-gray-300">{appointment.time || formatAppointmentTime(appointment.date)}</span>
                      </div>
                      <div className="flex items-center justify-end">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                          {status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-200 mb-1">Patient ID</p>
                      <p className="text-cyan-300 font-medium">{appointment.patient?.national_id || appointment.patientId || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-200 mb-1">Reason</p>
                      <p className="text-gray-300 text-sm">{appointment.description || 'No description provided'}</p>
                    </div>
                  </div>

                  {appointment.docCID && (
                    <div className="mb-4 rounded-2xl border border-white/10 bg-black/20 p-4 shadow-sm backdrop-blur-sm">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-100">Uploaded document</p>
                          <p className="mt-1 text-sm text-gray-300">A medical file has been attached to this appointment.</p>
                        </div>
                      </div>
                      <a
                        href={appointment.documentUrl || `https://gateway.pinata.cloud/ipfs/${appointment.docCID}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-gray-100 transition hover:bg-white/15"
                      >
                        Open document
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-white/20">
                    {canConfirm && (
                      <button
                        onClick={() => updateAppointmentStatus(appointmentId, 'confirm')}
                        disabled={actionLoadingId === appointmentId}
                        className="bg-green-600/80 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center shadow disabled:opacity-50"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        {actionLoadingId === appointmentId ? 'Confirming...' : 'Confirm'}
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => updateAppointmentStatus(appointmentId, 'cancel')}
                        disabled={actionLoadingId === appointmentId}
                        className="bg-red-600/80 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors flex items-center shadow disabled:opacity-50"
                      >
                        <X className="h-4 w-4 mr-1" />
                        {actionLoadingId === appointmentId ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredAppointments.length === 0 && (
          <div className="rounded-2xl shadow-xl p-12 text-center backdrop-blur-md bg-white/10 border border-white/20">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-white text-lg">No appointments found</p>
            <p className="text-gray-300">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAppointmentDashboard;


