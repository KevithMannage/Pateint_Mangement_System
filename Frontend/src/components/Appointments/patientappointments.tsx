import { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Mail, Star, Filter, Search, Plus, Upload, AlertCircle, CheckCircle, FileText, ExternalLink } from 'lucide-react';
import DashboardNavbar from "../Patientnavbar";
import { API_BASE_URL as API_BASE } from "../../lib/api";

const API_BASE_URL = API_BASE;

type ApiDoctor = {
  _id: string;
  fullname?: string;
  email?: string;
  address?: string;
  specialty?: string;
  specialization?: string;
  degree?: string;
  description?: string;
  hospital?: string;
  national_id?: string;
  imageUrl?: string;
  image?: string;
  profileImage?: string;
  availability?: {
    date: string;
    slots: string[];
  }[];
};

type UiDoctor = {
  id: string;
  name: string;
  specialty: string;
  location?: string;
  phone?: string;
  email?: string;
  image: string;
  degree?: string;
  description?: string;
  hospital?: string;
  nationalId?: string;
  availability?: {
    date: string;
    slots: string[];
  }[];
  consultationFee?: string;
  rating?: number;
  experience?: string;
};

type Appointment = {
  _id?: string;
  id?: string;
  appointmentId?: string;
  patientId?: string;
  doctorId?: string;
  doctor?: string;
  specialty?: string;
  type?: string;
  date?: string;
  time?: string;
  status?: string;
  description?: string;
  docCID?: string;
  documentUrl?: string;
};

const DEFAULT_DOCTOR_IMAGE_URL =
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&h=150&fit=crop&crop=face';

const DEFAULT_TIME_SLOTS = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
];

const formatDateKey = (value: Date | string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
};

const buildNextSevenDays = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return formatDateKey(date);
  });
};

const normalizeAvailability = (
  availability?: {
    date: string;
    slots: string[];
  }[]
) => {
  const nextSevenDays = buildNextSevenDays();
  const byDate = new Map(
    (availability || []).map((entry) => [
      entry.date,
      Array.isArray(entry.slots) ? entry.slots : DEFAULT_TIME_SLOTS,
    ])
  );

  return nextSevenDays.map((date) => ({
    date,
    slots: byDate.get(date) || DEFAULT_TIME_SLOTS,
  }));
};

 const HealthcareAppointments = () => {
  const [activeTab, setActiveTab] = useState('book');
  const [selectedDoctor, setSelectedDoctor] = useState<UiDoctor | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [appointmentFile, setAppointmentFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [appointmentDescription, setAppointmentDescription] = useState('');
  const [doctors, setDoctors] = useState<UiDoctor[]>([]);

  const specialties = [
    'all',
    ...Array.from(new Set(doctors.map((d) => d.specialty).filter((s) => s && s !== 'General'))),
  ];

  // Fetch doctors + appointments from backend
  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDoctors = async () => {
    try {
      setDoctorsLoading(true);
      const response = await fetch(`${API_BASE_URL}/patient/alldoctors`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        setError('Failed to fetch doctors');
        return;
      }

      const data = (await response.json()) as ApiDoctor[] | { doctors?: ApiDoctor[] };
      const list = Array.isArray(data) ? data : data.doctors || [];

      const normalized: UiDoctor[] = list.map((doctor, index) => {
        const image = doctor.profileImage || doctor.imageUrl || doctor.image || DEFAULT_DOCTOR_IMAGE_URL;
        const name = doctor.fullname || 'Doctor';
        const specialty = doctor.specialization || doctor.specialty || 'undefined';
        const degree = doctor.degree ?? 'undefined';
        const description = doctor.description ?? 'undefined';
        const hospital = doctor.hospital ?? 'undefined';
        const nationalId = doctor.national_id ?? 'undefined';
        const location = doctor.address || hospital || 'undefined';
        return {
          id: doctor._id || String(index),
          name,
          specialty,
          email: doctor.email,
          location,
          image,
          degree,
          description,
          hospital,
          nationalId,
          availability: normalizeAvailability(doctor.availability),
        };
      });

      setDoctors(normalized);
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setError('Error fetching doctors');
    } finally {
      setDoctorsLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const patientId = localStorage.getItem('userId');
      const url = patientId
        ? `${API_BASE_URL}/appointments?patientId=${encodeURIComponent(patientId)}`
        : `${API_BASE_URL}/appointments`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-msp-id': 'Org1MSP'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setMyAppointments(data.appointments || data || []);
      } else {
        console.error('Failed to fetch appointments');
        // Use default appointments if backend fails
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
      // Use default appointments
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = filterSpecialty === 'all' || doctor.specialty === filterSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  const visibleDoctors = selectedDoctor
    ? filteredDoctors.filter((doctor) => doctor.id === selectedDoctor.id)
    : filteredDoctors;

  const getAvailableSlotsForDate = (doctor: UiDoctor | null, date: string) => {
    if (!doctor || !date) return [];
    const dayAvailability = doctor.availability?.find((entry) => entry.date === date);
    return dayAvailability?.slots || [];
  };

  const handleDoctorSelect = (doctor: UiDoctor) => {
    setSelectedDoctor(doctor);
    setSelectedDate(doctor.availability?.[0]?.date || '');
    setSelectedTime('');
    setError('');
    setSuccess('');
  };

  const resetDoctorSelection = () => {
    setSelectedDoctor(null);
    setSelectedDate('');
    setSelectedTime('');
    setAppointmentFile(null);
    setAppointmentDescription('');
    setError('');
  };

  const selectedDoctorSlots = getAvailableSlotsForDate(selectedDoctor, selectedDate);
  const selectableDates = selectedDoctor?.availability?.map((entry) => entry.date) || buildNextSevenDays();

  const getDoctorForAppointment = (appointment: Appointment) => {
    if (!appointment.doctorId) return null;
    return doctors.find((doctor) => doctor.id === appointment.doctorId) || null;
  };

  const formatAppointmentDate = (dateValue?: string) => {
    if (!dateValue) return 'No date available';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) {
      return dateValue;
    }

    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatAppointmentTime = (dateValue?: string) => {
    if (!dateValue) return 'No time available';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) {
      return 'No time available';
    }

    return parsed.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStatusBadgeClass = (status?: string) => {
    switch ((status || '').toUpperCase()) {
      case 'CONFIRMED':
        return 'bg-emerald-900/40 text-emerald-300';
      case 'PENDING':
        return 'bg-yellow-900/40 text-yellow-300';
      case 'COMPLETED':
        return 'bg-blue-900/40 text-blue-300';
      case 'CANCELLED':
        return 'bg-red-900/40 text-red-300';
      default:
        return 'bg-slate-800/60 text-slate-300';
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !appointmentFile) {
      setError('Please fill all required fields and select a document');
      return;
    }

    const patientId = localStorage.getItem('userId');
    const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}:00`);

    const formData = new FormData();
    formData.append('patientId', patientId || 'PATIENT-001');
    formData.append('doctorId', selectedDoctor.id);
    formData.append('hospitalId', 'HOSPITAL-001');
    formData.append('date', appointmentDateTime.toISOString());
    formData.append('description', appointmentDescription);
    formData.append('document', appointmentFile);

    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'x-msp-id': 'Org1MSP'
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setSuccess(`Appointment booked successfully! ID: ${data.appointmentId}`);
        // Reset form
        setSelectedDoctor(null);
        setSelectedDate('');
        setSelectedTime('');
        setAppointmentFile(null);
        setAppointmentDescription('');
        // Fetch updated appointments
        setTimeout(() => {
          fetchAppointments();
          setSuccess('');
        }, 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to book appointment');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error booking appointment';
      setError(message);
      console.error('Booking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const confirmAppointment = async (appointmentId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-msp-id': 'Org1MSP'
        }
      });

      if (response.ok) {
        setSuccess('Appointment confirmed successfully');
        fetchAppointments();
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError('Failed to confirm appointment');
      }
    } catch (err) {
      console.error('Error confirming appointment:', err);
      setError('Error confirming appointment');
    } finally {
      setLoading(false);
    }
  };

  const completeAppointment = async (appointmentId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-msp-id': 'Org1MSP'
        }
      });

      if (response.ok) {
        setSuccess('Appointment marked as completed');
        fetchAppointments();
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError('Failed to complete appointment');
      }
    } catch (err) {
      console.error('Error completing appointment:', err);
      setError('Error completing appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <div className="max-w-7xl mx-auto p-6 sm:p-8 relative">
        <div className="rounded-2xl border border-cyan-400/20 bg-slate-950/60 backdrop-blur-xl px-6 py-5 shadow-xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Patient Portal</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Appointments</h1>
          <p className="mt-1 text-sm text-slate-300">Book consultations, upload documents, and monitor appointment status.</p>
        </div>
        {/* Header */}
        <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 mb-8 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Healthcare Appointments</h2>
              <p className="text-white">Book and manage your medical appointments</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-cyan-900/40 p-3 rounded-full">
                <Calendar className="h-8 w-8 text-cyan-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 mb-8">
          <div className="flex border-b border-cyan-900/30">
            <button
              onClick={() => setActiveTab('book')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors rounded-t-2xl ${
                activeTab === 'book'
                  ? 'text-cyan-300 border-b-2 border-cyan-400 bg-black/30'
                  : 'text-cyan-500 hover:text-cyan-300'
              }`}
            >
              Book Appointment
            </button>
            <button
              onClick={() => setActiveTab('appointments')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors rounded-t-2xl ${
                activeTab === 'appointments'
                  ? 'text-cyan-300 border-b-2 border-cyan-400 bg-black/30'
                  : 'text-cyan-500 hover:text-cyan-300'
              }`}
            >
              My Appointments
            </button>
          </div>
        </div>

        {activeTab === 'book' && (
          <div className="space-y-8">
        {/* Error and Success Messages */}
        {error && (
          <div className="mb-8 bg-red-900/40 backdrop-blur-xl rounded-2xl shadow-lg border border-red-700/30 p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
            <p className="text-red-200">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-300 hover:text-red-100">✕</button>
          </div>
        )}
        {success && (
          <div className="mb-8 bg-emerald-900/40 backdrop-blur-xl rounded-2xl shadow-lg border border-emerald-700/30 p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-200">{success}</p>
          </div>
        )}

        {/* Appointment Booking */}
            <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-cyan-400" />
                  <input
                    type="text"
                    placeholder="Search doctors or specialties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-cyan-400"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-3 h-5 w-5 text-cyan-400" />
                  <select
                    value={filterSpecialty}
                    onChange={(e) => setFilterSpecialty(e.target.value)}
                    className="pl-10 pr-8 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  >
                    {specialties.map(specialty => (
                      <option key={specialty} value={specialty}>
                        {specialty === 'all' ? 'All Specialties' : specialty}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Doctor Cards */}
            {doctorsLoading ? (
              <div className="text-center py-8">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
                </div>
                <p className="text-white mt-3">Loading doctors...</p>
              </div>
            ) : (
              <div className="space-y-4">
              {selectedDoctor && (
                <div className="flex flex-col gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Selected doctor</p>
                    <h3 className="mt-1 text-lg font-semibold text-white">{selectedDoctor.name}</h3>
                    <p className="text-sm text-cyan-100">
                      {selectedDoctor.specialty}
                      {selectedDoctor.hospital ? ` • ${selectedDoctor.hospital}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetDoctorSelection}
                    className="inline-flex items-center justify-center rounded-lg border border-cyan-400/40 px-4 py-2 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-500/10"
                  >
                    Change doctor
                  </button>
                </div>
              )}

              {selectedDoctor && filteredDoctors.length > 1 && (
                <p className="text-sm text-cyan-200">
                  Other doctors are hidden while you complete this booking.
                </p>
              )}

              {!selectedDoctor && filteredDoctors.length === 0 && (
                <div className="rounded-2xl border border-dashed border-cyan-700/40 bg-black/20 p-8 text-center">
                  <p className="text-white">No doctors match your search.</p>
                  <p className="mt-2 text-sm text-cyan-300">Try another name or specialty.</p>
                </div>
              )}

              <div className={`grid gap-6 ${selectedDoctor ? 'grid-cols-1 max-w-xl mx-auto' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
              {visibleDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className={`bg-black/40 backdrop-blur-lg rounded-2xl shadow-lg border p-6 cursor-pointer transition-all hover:shadow-xl transform hover:-translate-y-1 ${
                    selectedDoctor?.id === doctor.id
                      ? 'border-cyan-400 ring-2 ring-cyan-400/70 bg-cyan-900/20 shadow-cyan-900/30'
                      : 'border-white/20'
                  }`}
                  onClick={() => handleDoctorSelect(doctor)}
                >
                  <div className="flex items-center mb-4">
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-16 h-16 rounded-full object-cover mr-4"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg text-white">{doctor.name}</h3>
                        {selectedDoctor?.id === doctor.id && (
                          <span className="rounded-full bg-cyan-400/20 px-2 py-1 text-xs font-medium text-cyan-200">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-white font-medium">{doctor.specialty}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {typeof doctor.rating === 'number' && (
                      <div className="flex items-center text-white">
                        <Star className="h-4 w-4 text-yellow-400 mr-2" />
                        <span>
                          {doctor.rating}
                          {doctor.experience ? ` • ${doctor.experience}` : ''}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center text-white">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="text-sm">{doctor.location || 'undefined'}</span>
                    </div>
                    <div className="flex items-center text-white">
                      <Mail className="h-4 w-4 mr-2" />
                      <span className="text-sm">{doctor.email || 'undefined'}</span>
                    </div>
                    <div className="text-white text-sm">
                      <span className="text-cyan-200">Degree:</span> {doctor.degree || 'undefined'}
                    </div>
                    <div className="text-white text-sm">
                      <span className="text-cyan-200">Hospital:</span> {doctor.hospital || 'undefined'}
                    </div>
                    <div className="text-white text-sm">
                      <span className="text-cyan-200">Description:</span> {doctor.description || 'undefined'}
                    </div>
                    <div className="text-white text-sm">
                      <span className="text-cyan-200">Today:</span>{' '}
                      {doctor.availability?.[0]?.slots?.length ? `${doctor.availability[0].slots.length} slots open` : 'Unavailable'}
                    </div>
                    {!!doctor.consultationFee && (
                      <div className="pt-2 border-t border-cyan-900/30">
                        <span className="text-lg font-semibold text-white">{doctor.consultationFee}</span>
                        <span className="text-white text-sm ml-1">consultation</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              </div>
              </div>
            )}

        {/* Appointment Booking */}
        {selectedDoctor && (
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6">
              Book Appointment with {selectedDoctor.name}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedTime('');
                  }}
                  min={selectableDates[0]}
                  max={selectableDates[selectableDates.length - 1]}
                  className="w-full px-4 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                />
                <p className="mt-2 text-xs text-cyan-300">
                  Available for the next 7 days only.
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Select Time
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                  className="w-full px-4 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                >
                  <option value="" className="bg-black text-cyan-100">Choose time slot</option>
                  {selectedDoctorSlots.map((time) => (
                    <option key={time} value={time} className="bg-black text-cyan-100">{time}</option>
                  ))}
                </select>
                {selectedDate && selectedDoctorSlots.length === 0 && (
                  <p className="mt-2 text-xs text-amber-300">
                    No slots available on this day. Pick another date.
                  </p>
                )}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-white mb-2">
                Description (Optional)
              </label>
              <textarea
                value={appointmentDescription}
                onChange={(e) => setAppointmentDescription(e.target.value)}
                placeholder="Describe your symptoms or reason for visit..."
                className="w-full px-4 py-3 border border-cyan-700 bg-black/30 text-cyan-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-cyan-400"
                rows={3}
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-white mb-2">
                Upload Medical Document *
              </label>
              <div className="relative border-2 border-dashed border-cyan-700 rounded-lg p-6 hover:border-cyan-500 transition-colors cursor-pointer bg-black/30">
                <input
                  type="file"
                  onChange={(e) => setAppointmentFile(e.target.files?.[0] || null)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                <div className="flex flex-col items-center justify-center pointer-events-none">
                  <Upload className="h-8 w-8 text-cyan-400 mb-2" />
                  <p className="text-cyan-200 font-medium">
                    {appointmentFile ? appointmentFile.name : 'Click to upload or drag file'}
                  </p>
                  <p className="text-cyan-400 text-sm mt-1">PDF, DOC, or Image files</p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={handleBookAppointment}
                disabled={!selectedDate || !selectedTime || !appointmentFile || loading || selectedDoctorSlots.length === 0}
                className="flex-1 bg-cyan-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow flex items-center justify-center gap-2"
              >
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
              <button
                onClick={resetDoctorSelection}
                disabled={loading}
                className="px-6 py-3 border border-cyan-700 text-cyan-200 rounded-lg font-medium hover:bg-cyan-900/30 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">My Appointments</h3>
              <button
                onClick={() => setActiveTab('book')}
                className="flex items-center bg-cyan-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-cyan-700 transition-colors"
                disabled={loading}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Appointment
              </button>
            </div>

            {error && (
              <div className="mb-4 bg-red-900/40 backdrop-blur-xl rounded-lg border border-red-700/30 p-3 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
                <p className="text-red-200 text-sm">{error}</p>
                <button onClick={() => setError('')} className="ml-auto text-red-300 hover:text-red-100">✕</button>
              </div>
            )}

            {loading && (
              <div className="text-center py-8">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
                </div>
                <p className="text-white mt-3">Loading appointments...</p>
              </div>
            )}
            
            {!loading && myAppointments.length > 0 && (
              <div className="space-y-4">
                {myAppointments.map(appointment => (
                  <div
                    key={appointment._id || appointment.id || appointment.appointmentId}
                    className="border border-cyan-900/30 bg-black/30 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    {(() => {
                      const doctor = getDoctorForAppointment(appointment);
                      const doctorName = doctor?.name || appointment.doctor || 'Doctor';
                      const doctorSpecialty = doctor?.specialty || appointment.specialty || 'General';
                      const description = appointment.description || 'No description provided';

                      return (
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start flex-1">
                        <div className="mr-4 flex-shrink-0">
                          {doctor?.image ? (
                            <img
                              src={doctor.image}
                              alt={doctorName}
                              className="w-14 h-14 rounded-full object-cover border border-cyan-700/40"
                            />
                          ) : (
                            <div className="bg-cyan-900/40 p-3 rounded-full">
                              <User className="h-6 w-6 text-cyan-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{doctorName}</h4>
                          <p className="text-white text-sm">{doctorSpecialty}</p>
                          {appointment.type && <p className="text-white text-sm">{appointment.type}</p>}
                          <p className="text-cyan-100 text-sm mt-2">
                            <span className="text-cyan-300 font-medium">Description:</span> {description}
                          </p>
                          {appointment.docCID && (
                            <div className="mt-3 rounded-2xl border border-white/10 bg-black/20 p-4 shadow-sm backdrop-blur-sm">
                              <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
                                  <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-gray-100">Uploaded document</p>
                                  <p className="mt-1 text-sm text-gray-300">A medical file is attached to this appointment.</p>
                                </div>
                              </div>
                              <a
                                href={appointment.documentUrl || `https://gateway.pinata.cloud/ipfs/${appointment.docCID}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-gray-100 transition hover:bg-white/15"
                              >
                                View document
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right min-w-[180px]">
                        <div className="flex items-center text-white mb-1">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span className="text-sm">{formatAppointmentDate(appointment.date)}</span>
                        </div>
                        <div className="flex items-center text-white mb-2">
                          <Clock className="h-4 w-4 mr-1" />
                          <span className="text-sm">{appointment.time || formatAppointmentTime(appointment.date)}</span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(appointment.status)}`}
                        >
                          {appointment.status}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {(appointment.status === 'PENDING' || appointment.status === 'pending') && (
                          <button
                            onClick={() => {
                              const id = appointment.id || appointment.appointmentId;
                              if (id) confirmAppointment(id);
                            }}
                            disabled={loading}
                            className="px-3 py-2 bg-emerald-600 text-white rounded text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                          >
                            Confirm
                          </button>
                        )}
                        {(appointment.status === 'confirmed' || appointment.status === 'CONFIRMED') && (
                          <button
                            onClick={() => {
                              const id = appointment.id || appointment.appointmentId;
                              if (id) completeAppointment(id);
                            }}
                            disabled={loading}
                            className="px-3 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                      );
                    })()}
                  </div>
                ))}
              </div>
            )}
            
            {!loading && myAppointments.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="h-16 w-16 text-cyan-700 mx-auto mb-4" />
                <p className="text-white">No appointments scheduled</p>
                <button
                  onClick={() => setActiveTab('book')}
                  className="mt-4 bg-cyan-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-cyan-700 transition-colors"
                >
                  Book Your First Appointment
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthcareAppointments;


