
// import { useNavigate } from 'react-router-dom'
// import DashboardNavbar from '../components/DashboardNavbar';
// import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
// import { FaUserMd, FaEnvelope, FaPhone, FaHospital, FaIdCard, FaUserShield, FaGraduationCap, FaCog } from 'react-icons/fa'
// import { motion } from 'framer-motion'
// import { CheckCircle, Stethoscope, Users, Calendar, Activity, Clock, ArrowRight, Star } from 'lucide-react'
// import { apiUrl } from '../lib/api'

// type AvailabilityEntry = {
//   date: string;
//   slots: string[];
// };

// type DoctorForm = {
//   fullname: string;
//   email: string;
//   phone: string;
//   hospital: string;
//   national_id: string;
//   degree: string;
//   specialization: string;
//   description: string;
//   profileImage?: string;
//   availability: AvailabilityEntry[];
// };

// const DEFAULT_TIME_SLOTS = [
//   '08:00', '08:30', '09:00', '09:30', '10:00',
//   '10:30', '11:00', '11:30', '12:00', '12:30',
//   '13:00', '13:30', '14:00', '14:30', '15:00',
//   '15:30', '16:00', '16:30', '17:00', '17:30',
// ];

// const formatAvailabilityDate = (value: Date | string) => {
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) {
//     return '';
//   }
//   return date.toISOString().slice(0, 10);
// };

// const buildNextSevenDays = (): AvailabilityEntry[] => {
//   const start = new Date();
//   start.setHours(0, 0, 0, 0);

//   return Array.from({ length: 7 }, (_, index) => {
//     const date = new Date(start);
//     date.setDate(start.getDate() + index);
//     return { date: formatAvailabilityDate(date), slots: [...DEFAULT_TIME_SLOTS] };
//   });
// };

// const normalizeAvailability = (availability?: AvailabilityEntry[]): AvailabilityEntry[] => {
//   const fallback = buildNextSevenDays();
//   const byDate = new Map((availability || []).map((entry) => [entry.date, entry.slots || []]));

//   return fallback.map((entry) => ({
//     date: entry.date,
//     slots: byDate.has(entry.date) ? [...(byDate.get(entry.date) || [])].sort() : entry.slots,
//   }));
// };

// const formatAvailabilityLabel = (date: string) =>
//   new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
//     weekday: 'short',
//     month: 'short',
//     day: 'numeric',
//   });

// // Simple modal component
// function EditDetailsModal({
//   open,
//   onClose,
//   user,
//   onSave,
//   loading,
// }: {
//   open: boolean;
//   onClose: () => void;
//   user: DoctorUser | null;
//   onSave: (form: DoctorForm) => void;
//   loading: boolean;
// }) {
//   const [form, setForm] = useState<DoctorForm>({
//     fullname: user?.fullname || '',
//     email: user?.email || '',
//     phone: user?.phone || '',
//     hospital: user?.hospital || '',
//     national_id: user?.national_id || '',
//     degree: user?.degree || '',
//     specialization: user?.specialization || '',
//     description: user?.description || '',
//     profileImage: user?.profileImage || '',
//     availability: normalizeAvailability(user?.availability),
//   });
//   const [imagePreview, setImagePreview] = useState('');

//   useEffect(() => {
//     setForm({
//       fullname: user?.fullname || '',
//       email: user?.email || '',
//       phone: user?.phone || '',
//       hospital: user?.hospital || '',
//       national_id: user?.national_id || '',
//       degree: user?.degree || '',
//       specialization: user?.specialization || '',
//       description: user?.description || '',
//       profileImage: user?.profileImage || '',
//       availability: normalizeAvailability(user?.availability),
//     });
//     setImagePreview(user?.profileImage || '');
//   }, [user, open]);

//   const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0] || null;
//     if (file) {
//       const base64 = await fileToBase64(file);
//       setForm((prev) => ({ ...prev, profileImage: base64 }));
//       setImagePreview(base64);
//     } else {
//       setForm((prev) => ({ ...prev, profileImage: user?.profileImage || '' }));
//       setImagePreview(user?.profileImage || '');
//     }
//   };

//   const toggleSlot = (date: string, slot: string) => {
//     setForm((prev) => ({
//       ...prev,
//       availability: prev.availability.map((entry) => {
//         if (entry.date !== date) return entry;
//         const hasSlot = entry.slots.includes(slot);
//         return {
//           ...entry,
//           slots: hasSlot
//             ? entry.slots.filter((item) => item !== slot)
//             : [...entry.slots, slot].sort(),
//         };
//       }),
//     }));
//   };

//   const setDayAvailability = (date: string, enabled: boolean) => {
//     setForm((prev) => ({
//       ...prev,
//       availability: prev.availability.map((entry) =>
//         entry.date === date
//           ? { ...entry, slots: enabled ? [...DEFAULT_TIME_SLOTS] : [] }
//           : entry
//       ),
//     }));
//   };

//   const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     onSave(form);
//   };

//   if (!open) return null;
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
//       <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative">
//         <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-2xl font-bold">×</button>
//         <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Edit Details</h2>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Full Name</label>
//               <input name="fullname" value={form.fullname} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" required />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Email</label>
//               <input name="email" value={form.email} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" required type="email" />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Phone</label>
//               <input name="phone" value={form.phone} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Hospital</label>
//               <input name="hospital" value={form.hospital} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">National ID</label>
//               <input name="national_id" value={form.national_id} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Degree</label>
//               <input name="degree" value={form.degree} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" />
//             </div>
//             <div>
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Specialization</label>
//               <input name="specialization" value={form.specialization} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" />
//             </div>
//             <div className="md:col-span-2">
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Description</label>
//               <textarea name="description" value={form.description} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white" rows={2} />
//             </div>
//             <div className="md:col-span-2">
//               <label className="block text-gray-700 dark:text-gray-200 mb-1">Profile Image</label>
//               <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
//                 <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
//                   {imagePreview ? (
//                     <img
//                       src={imagePreview}
//                       alt="Profile preview"
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     <FaUserMd className="text-2xl text-white" />
//                   )}
//                 </div>
//                 <input
//                   name="profileImage"
//                   type="file"
//                   accept="image/*"
//                   onChange={handleImageChange}
//                   className="w-full text-sm text-gray-700 dark:text-gray-200 file:mr-4 file:rounded-lg file:border-0 file:bg-green-600 file:px-4 file:py-2 file:text-white"
//                 />
//               </div>
//             </div>
//             <div className="md:col-span-2">
//               <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
//                 <div className="mb-4 flex items-center justify-between gap-4">
//                   <div>
//                     <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Availability</h3>
//                     <p className="text-sm text-gray-600 dark:text-gray-300">Update today and the next 7 days of bookable time slots.</p>
//                   </div>
//                   <div className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">
//                     {form.availability[0]?.slots.length || 0} slots today
//                   </div>
//                 </div>
//                 <div className="space-y-4">
//                   {form.availability.map((entry) => (
//                     <div key={entry.date} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
//                       <div className="mb-3 flex items-center justify-between gap-4">
//                         <div>
//                           <p className="font-medium text-gray-900 dark:text-white">{formatAvailabilityLabel(entry.date)}</p>
//                           <p className="text-xs text-gray-500 dark:text-gray-400">{entry.date}</p>
//                         </div>
//                         <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
//                           <input
//                             type="checkbox"
//                             checked={entry.slots.length > 0}
//                             onChange={(e) => setDayAvailability(entry.date, e.target.checked)}
//                             className="h-4 w-4 rounded border-gray-300"
//                           />
//                           Available all day
//                         </label>
//                       </div>
//                       <div className="grid grid-cols-4 gap-2 md:grid-cols-5">
//                         {DEFAULT_TIME_SLOTS.map((slot) => {
//                           const active = entry.slots.includes(slot);
//                           return (
//                             <button
//                               key={slot}
//                               type="button"
//                               onClick={() => toggleSlot(entry.date, slot)}
//                               className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
//                                 active
//                                   ? 'bg-green-600 text-white'
//                                   : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
//                               }`}
//                             >
//                               {slot}
//                             </button>
//                           );
//                         })}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//           <div className="sticky bottom-0 flex justify-end mt-4 border-t border-gray-200 bg-white pt-4 dark:border-gray-700 dark:bg-gray-900">
//             <button type="submit" disabled={loading} className="min-w-[140px] px-6 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400 disabled:opacity-60">
//               {loading ? 'Saving...' : 'Save Changes'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// // Mock BackgroundDecorations component
// const BackgroundDecorations = () => (
//   <div className="absolute inset-0 overflow-hidden pointer-events-none">
//     <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/30 to-pink-600/30 rounded-full blur-3xl animate-pulse"></div>
//     <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-blue-400/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
//     <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-green-400/10 to-teal-600/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
//   </div>
// );

// interface DoctorUser {
//   email: string;
//   role: string;
//   userId: string;
//   fullname: string;
//   phone: string;
//   hospital: string;
//   national_id: string;
//   degree?: string;
//   specialization?: string;
//   description?: string;
//   profileImage?: string;
//   availability?: AvailabilityEntry[];
//   iat?: number;
//   exp?: number;
// }

// interface DoctorDashboardStats {
//   patientCount: number;
//   patientsTreated: number;
//   appointmentsToday: number;
// }

// type RecentActivityType =
//   | 'appointment_created'
//   | 'appointment_confirmed'
//   | 'appointment_completed'
//   | 'appointment_cancelled'
//   | 'medical_history_updated'
//   | 'patient_analytics_updated';

// interface RecentActivity {
//   type: RecentActivityType;
//   action: string;
//   patient: string;
//   occurredAt: string;
// }

// const fileToBase64 = (file: File) =>
//   new Promise<string>((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(String(reader.result || ''));
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });

// const getProfileImageUrl = (profileImage?: string) => {
//   if (!profileImage || profileImage === 'undefined') {
//     return '';
//   }
//   if (profileImage.startsWith('data:image') || profileImage.startsWith('http')) {
//     return profileImage;
//   }
//   return profileImage;
// };

// const formatRelativeTime = (value: string) => {
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) {
//     return 'Recently';
//   }

//   const diffMs = Date.now() - date.getTime();
//   const diffMinutes = Math.max(1, Math.floor(diffMs / (1000 * 60)));

//   if (diffMinutes < 60) {
//     return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
//   }

//   const diffHours = Math.floor(diffMinutes / 60);
//   if (diffHours < 24) {
//     return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
//   }

//   const diffDays = Math.floor(diffHours / 24);
//   if (diffDays < 7) {
//     return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
//   }

//   return date.toLocaleDateString('en-US', {
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   });
// };

// function Dashboard() {
//   const navigate = useNavigate();
//   const [user, setUser] = useState<DoctorUser | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [editOpen, setEditOpen] = useState(false);
//   const [editLoading, setEditLoading] = useState(false);
//   const [dashboardStats, setDashboardStats] = useState<DoctorDashboardStats>({
//     patientCount: 0,
//     patientsTreated: 0,
//     appointmentsToday: 0,
//   });
//   const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

//   const fetchDoctorInfo = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem('accessToken');
//       if (!token) {
//         setError('No access token found. Please login.');
//         setLoading(false);
//         return;
//       }
//       const res = await fetch(apiUrl('/doctor/getinformation'), {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//         },
//       });
//       const data = await res.json();
//       if (res.ok && data.user) {
//         setUser(data.user);
//       } else {
//         setError(data.message || 'Failed to fetch user info');
//       }
//     } catch (err) {
//       setError('Error fetching user info');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchDashboardStats = async () => {
//     try {
//       const token = localStorage.getItem('accessToken');
//       if (!token) {
//         return;
//       }

//       const res = await fetch(apiUrl('/doctor/dashboard-stats'), {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await res.json();
//       if (res.ok && data.stats) {
//         setDashboardStats({
//           patientCount: Number(data.stats.patientCount || 0),
//           patientsTreated: Number(data.stats.patientsTreated || 0),
//           appointmentsToday: Number(data.stats.appointmentsToday || 0),
//         });
//       }
//     } catch (error) {
//       console.error('Error fetching dashboard stats', error);
//     }
//   };

//   const fetchRecentActivities = async () => {
//     try {
//       const token = localStorage.getItem('accessToken');
//       if (!token) {
//         return;
//       }

//       const res = await fetch(apiUrl('/doctor/recent-activities'), {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await res.json();
//       if (res.ok && Array.isArray(data.activities)) {
//         setRecentActivities(data.activities);
//       }
//     } catch (error) {
//       console.error('Error fetching recent activities', error);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate('/');
//   };

//   useEffect(() => {
//     fetchDoctorInfo();
//     fetchDashboardStats();
//     fetchRecentActivities();
//   }, []);

//   const infoItems = [
//     { icon: FaUserShield, label: 'Role', value: user?.role, color: 'text-purple-400' },
//     { icon: FaEnvelope, label: 'Email', value: user?.email, color: 'text-blue-400' },
//     { icon: FaPhone, label: 'Phone', value: user?.phone && user?.phone !== 'undefined' ? user?.phone : 'N/A', color: 'text-green-400' },
//     { icon: FaHospital, label: 'Hospital', value: user?.hospital && user?.hospital !== 'undefined' ? user?.hospital : 'N/A', color: 'text-red-400' },
//     { icon: FaIdCard, label: 'National ID', value: user?.national_id && user?.national_id !== 'undefined' ? user?.national_id : 'N/A', color: 'text-yellow-400' },
//     { icon: FaIdCard, label: 'User ID', value: user?.userId, color: 'text-indigo-400' },
//     { icon: FaGraduationCap, label: 'Degree', value: user?.degree && user?.degree !== 'undefined' ? user?.degree : 'N/A', color: 'text-pink-400' },
//     { icon: FaUserMd, label: 'Specialization', value: user?.specialization && user?.specialization !== 'undefined' ? user?.specialization : 'N/A', color: 'text-teal-400' },
//     { icon: FaIdCard, label: 'Description', value: user?.description && user?.description !== 'undefined' ? user?.description : 'N/A', color: 'text-gray-400' },
//   ];
//   const upcomingAvailability = normalizeAvailability(user?.availability);
//   const todayAvailability = upcomingAvailability[0]?.slots.length || 0;

//   const statCards = [
//     { 
//       icon: Stethoscope, 
//       label: 'Patients Treated', 
//       value: dashboardStats.patientsTreated.toString(),
//       color: 'from-emerald-500 to-teal-600',
//       textColor: 'text-emerald-400',
//       bgGradient: 'bg-gradient-to-br from-emerald-500/10 to-teal-600/10'
//     },
//     { 
//       icon: Users, 
//       label: 'Patient Count', 
//       value: dashboardStats.patientCount.toString(),
//       color: 'from-blue-500 to-indigo-600',
//       textColor: 'text-blue-400',
//       bgGradient: 'bg-gradient-to-br from-blue-500/10 to-indigo-600/10'
//     },
//     { 
//       icon: Calendar, 
//       label: 'Appointments Today', 
//       value: dashboardStats.appointmentsToday.toString(),
//       color: 'from-purple-500 to-violet-600',
//       textColor: 'text-purple-400',
//       bgGradient: 'bg-gradient-to-br from-purple-500/10 to-violet-600/10'
//     },
//   ];

//   const quickActions = [
//     { icon: Calendar, label: 'Schedule Appointment', color: 'from-blue-500 to-blue-600', hoverColor: 'hover:from-blue-600 hover:to-blue-700' },
//     { icon: Users, label: 'View Patients', color: 'from-green-500 to-green-600', hoverColor: 'hover:from-green-600 hover:to-green-700' },
//     { icon: Activity, label: 'Health Reports', color: 'from-purple-500 to-purple-600', hoverColor: 'hover:from-purple-600 hover:to-purple-700' },
//     { icon: FaCog, label: 'Settings', color: 'from-gray-500 to-gray-600', hoverColor: 'hover:from-gray-600 hover:to-gray-700' },
//   ];

//   const recentActivityMeta: Record<
//     RecentActivityType,
//     { icon: typeof Activity; color: string; bgColor: string }
//   > = {
//     appointment_created: { icon: Calendar, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
//     appointment_confirmed: { icon: Calendar, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
//     appointment_completed: { icon: CheckCircle, color: 'text-green-400', bgColor: 'bg-green-500/20' },
//     appointment_cancelled: { icon: Clock, color: 'text-red-400', bgColor: 'bg-red-500/20' },
//     medical_history_updated: { icon: Activity, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
//     patient_analytics_updated: { icon: Users, color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-hidden dark:bg-black">
//       <BackgroundDecorations />
//       <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

//       <div className="max-w-7xl mx-auto p-6 lg:p-8 relative z-10">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           className="mb-8"
//         >
//           <h1 className="text-3xl lg:text-6xl font-bold mb-4">
//             <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
//               Welcome back, {user?.fullname ?? ""}
//             </span>
//           </h1>
//           <p className="text-xl text-gray-300 max-w-2xl">
//             Manage your patients, track appointments, and maintain excellence in healthcare delivery.
//           </p>
//         </motion.div>

//         {loading ? (
//           <div className="flex justify-center items-center h-64">
//             <div className="relative">
//               <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-400"></div>
//               <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
//                 <Stethoscope className="w-6 h-6 text-blue-400" />
//               </div>
//             </div>
//           </div>
//         ) : error ? (
//           <motion.div 
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 text-white p-6 rounded-2xl text-center mb-6 backdrop-blur-sm"
//           >
//             <div className="flex items-center justify-center mb-2">
//               <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-2">
//                 <span className="text-white text-sm">!</span>
//               </div>
//               {error}
//             </div>
//           </motion.div>
//         ) : user ? (
//           <>
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: 0.1 }}
//               className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl relative overflow-hidden mb-8 group hover:from-white/15 hover:to-white/10 transition-all duration-500"
//             >
//               <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

//               <div className="absolute top-6 right-6 z-20 flex space-x-3">
//                 <button
//                   className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400"
//                   type="button"
//                   onClick={() => setEditOpen(true)}
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.071-6.071a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H7v-3a2 2 0 01.586-1.414z" /></svg>
//                   <span>Edit Details</span>
//                 </button>
//                 <button
//                   className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400"
//                   type="button"
//                   onClick={handleLogout}
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
//                   <span>Logout</span>
//                 </button>
//               </div>

//               <EditDetailsModal
//                 open={editOpen}
//                 onClose={() => { setEditOpen(false); }}
//                 user={user}
//                 loading={editLoading}
//                 onSave={async (form) => {
//                   setEditLoading(true);
//                   try {
//                     const token = localStorage.getItem('accessToken');
//                     const res = await fetch(apiUrl('/doctor/updateinformation'), {
//                       method: 'POST',
//                       headers: {
//                         'Content-Type': 'application/json',
//                         'Authorization': `Bearer ${token}`,
//                       },
//                       body: JSON.stringify(form),
//                     });
//                     const data = await res.json();
//                     if (res.ok && data.success) {
//                       setEditOpen(false);
//                       await fetchDoctorInfo();
//                     } else {
//                       console.error('Failed to update details:', data.message);
//                     }
//                   } catch (err) {
//                     console.error('Error updating details:', err);
//                   } finally {
//                     setEditLoading(false);
//                   }
//                 }}
//               />

//               <div className="relative z-10">
//                 <div className="grid lg:grid-cols-3 gap-8 items-start">
//                   <div className="flex flex-col items-center lg:items-start space-y-4">
//                     <div className="relative">
//                       <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center border-4 border-white/20 shadow-2xl group-hover:scale-105 transition-transform duration-300 overflow-hidden">
//                         {getProfileImageUrl(user.profileImage) ? (
//                           <img
//                             src={getProfileImageUrl(user.profileImage)}
//                             alt={user.fullname}
//                             className="w-full h-full object-cover"
//                           />
//                         ) : (
//                           <FaUserMd className="text-6xl text-white" />
//                         )}
//                       </div>
//                       <div className="absolute -bottom-3 -right-3 flex space-x-1">
//                         <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-white/20 flex items-center justify-center shadow-lg">
//                           <CheckCircle size={16} className="text-white" />
//                         </div>
//                         <div className="w-8 h-8 bg-yellow-500 rounded-full border-4 border-white/20 flex items-center justify-center shadow-lg">
//                           <Star size={16} className="text-white" />
//                         </div>
//                       </div>
//                     </div>
                    
//                     <div className="text-center lg:text-left">
//                       <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 rounded-full border border-green-500/30 mb-2">
//                         <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
//                         <span className="font-medium">Active • Online</span>
//                       </div>
//                       <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
//                         <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm border border-blue-500/30">Verified</span>
//                         <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm border border-purple-500/30">Premium</span>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="lg:col-span-2">
//                     <h2 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
//                       {user.fullname}
//                     </h2>
//                     <p className="text-gray-300 mb-6 text-lg">{user.description}</p>
                    
//                     <div className="grid md:grid-cols-2 gap-4">
//                       {infoItems.map((item, index) => (
//                         <motion.div
//                           key={item.label}
//                           initial={{ opacity: 0, x: -20 }}
//                           animate={{ opacity: 1, x: 0 }}
//                           transition={{ duration: 0.3, delay: index * 0.05 }}
//                           className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200 group/item"
//                         >
//                           <div className={`p-2 rounded-lg bg-gradient-to-r ${item.color === 'text-blue-400' ? 'from-blue-500/20 to-blue-600/20' : 
//                                         item.color === 'text-purple-400' ? 'from-purple-500/20 to-purple-600/20' :
//                                         item.color === 'text-green-400' ? 'from-green-500/20 to-green-600/20' :
//                                         item.color === 'text-red-400' ? 'from-red-500/20 to-red-600/20' :
//                                         item.color === 'text-yellow-400' ? 'from-yellow-500/20 to-yellow-600/20' :
//                                         item.color === 'text-pink-400' ? 'from-pink-500/20 to-pink-600/20' :
//                                         item.color === 'text-teal-400' ? 'from-teal-500/20 to-teal-600/20' :
//                                         'from-indigo-500/20 to-indigo-600/20'
//                                       } group-hover/item:scale-110 transition-transform duration-200`}>
//                             <item.icon size={18} className={`${item.color} transition-colors duration-200`} />
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <p className="font-medium text-gray-400 text-sm">{item.label}</p>
//                             <p className="text-white truncate font-medium">{item.value}</p>
//                           </div>
//                         </motion.div>
//                       ))}
//                     </div>
//                     <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
//                       <div className="mb-3 flex items-center justify-between">
//                         <h3 className="text-lg font-semibold text-white">7-Day Availability</h3>
//                         <span className="text-sm text-cyan-200">{todayAvailability} slots today</span>
//                       </div>
//                       <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
//                         {upcomingAvailability.map((entry) => (
//                           <div key={entry.date} className="rounded-xl border border-white/10 bg-white/5 p-3">
//                             <p className="text-sm font-medium text-white">{formatAvailabilityLabel(entry.date)}</p>
//                             <p className="mt-1 text-xs text-gray-400">{entry.date}</p>
//                             <p className="mt-2 text-sm text-cyan-200">
//                               {entry.slots.length > 0 ? `${entry.slots.length} slots available` : 'Unavailable'}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </motion.div>

//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: 0.2 }}
//               className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 max-w-5xl mx-auto"
//             >
//               {statCards.map((stat, index) => (
//                 <motion.div
//                   key={stat.label}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ duration: 0.4, delay: 0.1 * index }}
//                   className={`${stat.bgGradient} backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group hover:scale-105 flex flex-col items-center text-center`}
//                 >
//                   <div className="mb-4">
//                     <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
//                       <stat.icon size={24} className="text-white" />
//                     </div>
//                   </div>
//                   <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
//                   <p className="text-gray-400 font-medium">{stat.label}</p>
//                 </motion.div>
//               ))}
//             </motion.div>

//             <div className="grid lg:grid-cols-3 gap-8">
//               <motion.div
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 transition={{ duration: 0.6, delay: 0.3 }}
//                 className="lg:col-span-2 bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl"
//               >
//                 <div className="flex items-center justify-between mb-6">
//                   <h3 className="text-2xl font-semibold text-white">Quick Actions</h3>
//                   <ArrowRight className="w-5 h-5 text-gray-400" />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   {quickActions.map((action) => (
//                     <motion.button
//                       key={action.label}
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       className={`p-4 bg-gradient-to-r ${action.color} ${action.hoverColor} rounded-xl text-white font-medium transition-all duration-200 flex items-center space-x-3 shadow-lg hover:shadow-xl`}
//                     >
//                       <action.icon className="w-5 h-5" />
//                       <span>{action.label}</span>
//                     </motion.button>
//                   ))}
//                 </div>
//               </motion.div>

//               <motion.div
//                 initial={{ opacity: 0, x: 20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 transition={{ duration: 0.6, delay: 0.4 }}
//                 className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl"
//               >
//                 <h3 className="text-2xl font-semibold text-white mb-6">Recent Activity</h3>
//                 <div className="space-y-4">
//                   {recentActivities.length > 0 ? (
//                     recentActivities.map((activity, index) => {
//                       const meta = recentActivityMeta[activity.type] || recentActivityMeta.medical_history_updated;
//                       const Icon = meta.icon;

//                       return (
//                         <motion.div
//                           key={`${activity.type}-${activity.patient}-${activity.occurredAt}-${index}`}
//                           initial={{ opacity: 0, y: 10 }}
//                           animate={{ opacity: 1, y: 0 }}
//                           transition={{ duration: 0.3, delay: 0.1 * index }}
//                           className="flex items-start space-x-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200"
//                         >
//                           <div className={`p-2 rounded-lg ${meta.bgColor}`}>
//                             <Icon size={16} className={meta.color} />
//                           </div>
//                           <div className="flex-1">
//                             <p className="text-white font-medium text-sm">{activity.action}</p>
//                             <p className="text-gray-400 text-sm">{activity.patient}</p>
//                             <div className="flex items-center mt-1">
//                               <Clock size={12} className="text-gray-500 mr-1" />
//                               <span className="text-gray-500 text-xs">{formatRelativeTime(activity.occurredAt)}</span>
//                             </div>
//                           </div>
//                         </motion.div>
//                       );
//                     })
//                   ) : (
//                     <div className="rounded-xl bg-white/5 p-4 text-sm text-gray-400">
//                       No recent activity yet.
//                     </div>
//                   )}
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         ) : null}
//       </div>
//     </div>
//   );
// }

// export default Dashboard;


import { useNavigate } from 'react-router-dom'
import DashboardNavbar from '../components/DashboardNavbar';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { FaUserMd, FaEnvelope, FaPhone, FaHospital, FaIdCard, FaUserShield, FaGraduationCap, FaCog } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Stethoscope, Users, Calendar, Activity, Clock, ArrowRight, Star, X, Save, Edit3, LogOut, ChevronRight, TrendingUp } from 'lucide-react'
import { apiUrl } from '../lib/api'

type AvailabilityEntry = {
  date: string;
  slots: string[];
};

type DoctorForm = {
  fullname: string;
  email: string;
  phone: string;
  hospital: string;
  national_id: string;
  degree: string;
  specialization: string;
  description: string;
  profileImage?: string;
  availability: AvailabilityEntry[];
};

const DEFAULT_TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00',
  '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00',
  '15:30', '16:00', '16:30', '17:00', '17:30',
];

const formatAvailabilityDate = (value: Date | string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const buildNextSevenDays = (): AvailabilityEntry[] => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { date: formatAvailabilityDate(date), slots: [...DEFAULT_TIME_SLOTS] };
  });
};

const normalizeAvailability = (availability?: AvailabilityEntry[]): AvailabilityEntry[] => {
  const fallback = buildNextSevenDays();
  const byDate = new Map((availability || []).map((entry) => [entry.date, entry.slots || []]));
  return fallback.map((entry) => ({
    date: entry.date,
    slots: byDate.has(entry.date) ? [...(byDate.get(entry.date) || [])].sort() : entry.slots,
  }));
};

const formatAvailabilityLabel = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') return '';
  return profileImage;
};

const formatRelativeTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(1, Math.floor(diffMs / (1000 * 60)));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ─── Edit Modal ────────────────────────────────────────────────────────────────
function EditDetailsModal({
  open, onClose, user, onSave, loading,
}: {
  open: boolean; onClose: () => void; user: DoctorUser | null;
  onSave: (form: DoctorForm) => void; loading: boolean;
}) {
  const [form, setForm] = useState<DoctorForm>({
    fullname: user?.fullname || '', email: user?.email || '',
    phone: user?.phone || '', hospital: user?.hospital || '',
    national_id: user?.national_id || '', degree: user?.degree || '',
    specialization: user?.specialization || '', description: user?.description || '',
    profileImage: user?.profileImage || '',
    availability: normalizeAvailability(user?.availability),
  });
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    setForm({
      fullname: user?.fullname || '', email: user?.email || '',
      phone: user?.phone || '', hospital: user?.hospital || '',
      national_id: user?.national_id || '', degree: user?.degree || '',
      specialization: user?.specialization || '', description: user?.description || '',
      profileImage: user?.profileImage || '',
      availability: normalizeAvailability(user?.availability),
    });
    setImagePreview(user?.profileImage || '');
  }, [user, open]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const base64 = await fileToBase64(file);
      setForm((prev) => ({ ...prev, profileImage: base64 }));
      setImagePreview(base64);
    } else {
      setForm((prev) => ({ ...prev, profileImage: user?.profileImage || '' }));
      setImagePreview(user?.profileImage || '');
    }
  };

  const toggleSlot = (date: string, slot: string) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.map((entry) => {
        if (entry.date !== date) return entry;
        const hasSlot = entry.slots.includes(slot);
        return {
          ...entry,
          slots: hasSlot ? entry.slots.filter((i) => i !== slot) : [...entry.slots, slot].sort(),
        };
      }),
    }));
  };

  const setDayAvailability = (date: string, enabled: boolean) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.map((entry) =>
        entry.date === date ? { ...entry, slots: enabled ? [...DEFAULT_TIME_SLOTS] : [] } : entry
      ),
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); onSave(form); };

  const fields = [
    { name: 'fullname', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'hospital', label: 'Hospital', type: 'text' },
    { name: 'national_id', label: 'National ID', type: 'text' },
    { name: 'degree', label: 'Degree', type: 'text' },
    { name: 'specialization', label: 'Specialization', type: 'text' },
  ];

  if (!open) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(12px)' }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl relative"
          style={{ background: 'linear-gradient(135deg, #0f1629 0%, #1a1040 50%, #0f1629 100%)', border: '1px solid rgba(99,102,241,0.2)', boxShadow: '0 0 60px rgba(99,102,241,0.15), 0 25px 50px rgba(0,0,0,0.5)' }}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5" style={{ background: 'rgba(15,22,41,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Edit3 size={14} className="text-white" />
              </div>
              <h2 className="text-lg font-semibold text-white">Edit Profile</h2>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Profile Image */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4">Profile Photo</p>
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)' }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FaUserMd className="text-3xl text-white/80" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <label className="flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl text-sm font-medium text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/10 transition-colors w-fit" style={{ background: 'rgba(99,102,241,0.05)' }}>
                    <span>Choose photo</span>
                    <input name="profileImage" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  <p className="text-xs text-gray-500 mt-1.5">PNG, JPG up to 5MB</p>
                </div>
              </div>
            </div>

            {/* Info Fields */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4">Personal Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map((field) => (
                  <div key={field.name} className={field.name === 'specialization' ? 'md:col-span-2' : ''}>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">{field.label}</label>
                    <input
                      name={field.name} type={field.type}
                      value={(form as any)[field.name]} onChange={handleChange}
                      required={field.required}
                      className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all focus:ring-1 focus:ring-indigo-500"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
                  <textarea
                    name="description" value={form.description} onChange={handleChange} rows={3}
                    className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all resize-none focus:ring-1 focus:ring-indigo-500"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  />
                </div>
              </div>
            </div>

            {/* Availability */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">Availability Schedule</p>
                <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: 'rgba(34,197,94,0.1)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)' }}>
                  {form.availability[0]?.slots.length || 0} slots today
                </span>
              </div>
              <div className="space-y-3">
                {form.availability.map((entry) => (
                  <div key={entry.date} className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-medium text-white">{formatAvailabilityLabel(entry.date)}</p>
                        <p className="text-xs text-gray-500">{entry.date}</p>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <span className="text-xs text-gray-400">All day</span>
                        <div className="relative">
                          <input type="checkbox" checked={entry.slots.length > 0} onChange={(e) => setDayAvailability(entry.date, e.target.checked)} className="sr-only" />
                          <div className={`w-9 h-5 rounded-full transition-colors ${entry.slots.length > 0 ? 'bg-indigo-500' : 'bg-gray-700'}`}
                            onClick={() => setDayAvailability(entry.date, entry.slots.length === 0)}>
                            <div className={`w-3 h-3 bg-white rounded-full mt-1 transition-transform ${entry.slots.length > 0 ? 'translate-x-5' : 'translate-x-1'}`} />
                          </div>
                        </div>
                      </label>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 md:grid-cols-10">
                      {DEFAULT_TIME_SLOTS.map((slot) => {
                        const active = entry.slots.includes(slot);
                        return (
                          <button key={slot} type="button" onClick={() => toggleSlot(entry.date, slot)}
                            className="rounded-lg py-1.5 text-xs font-medium transition-all"
                            style={{
                              background: active ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.04)',
                              border: active ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.06)',
                              color: active ? '#a5b4fc' : '#6b7280',
                            }}
                          >{slot}</button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.05)' }}>
                Cancel
              </button>
              <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Save size={14} />
                {loading ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Interfaces ────────────────────────────────────────────────────────────────
interface DoctorUser {
  email: string; role: string; userId: string; fullname: string;
  phone: string; hospital: string; national_id: string;
  degree?: string; specialization?: string; description?: string;
  profileImage?: string; availability?: AvailabilityEntry[];
  iat?: number; exp?: number;
}

interface DoctorDashboardStats {
  patientCount: number; patientsTreated: number; appointmentsToday: number;
}

type RecentActivityType =
  | 'appointment_created' | 'appointment_confirmed' | 'appointment_completed'
  | 'appointment_cancelled' | 'medical_history_updated' | 'patient_analytics_updated';

interface RecentActivity {
  type: RecentActivityType; action: string; patient: string; occurredAt: string;
}

// ─── Sub-components ────────────────────────────────────────────────────────────
const Dot = ({ color }: { color: string }) => (
  <span className="inline-block w-1.5 h-1.5 rounded-full mr-2" style={{ background: color }} />
);

function StatCard({ icon: Icon, label, value, gradient, delay }: {
  icon: any; label: string; value: string; gradient: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative rounded-2xl p-6 overflow-hidden group"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: gradient }} />
      <div className="relative z-10">
        <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center" style={{ background: gradient }}>
          <Icon size={18} className="text-white" />
        </div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-sm text-gray-400">{label}</p>
      </div>
    </motion.div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<DoctorUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<DoctorDashboardStats>({
    patientCount: 0, patientsTreated: 0, appointmentsToday: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

  const fetchDoctorInfo = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) { setError('No access token found. Please login.'); setLoading(false); return; }
      const res = await fetch(apiUrl('/doctor/getinformation'), { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok && data.user) setUser(data.user);
      else setError(data.message || 'Failed to fetch user info');
    } catch { setError('Error fetching user info'); }
    finally { setLoading(false); }
  };

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;
      const res = await fetch(apiUrl('/doctor/dashboard-stats'), { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok && data.stats) setDashboardStats({
        patientCount: Number(data.stats.patientCount || 0),
        patientsTreated: Number(data.stats.patientsTreated || 0),
        appointmentsToday: Number(data.stats.appointmentsToday || 0),
      });
    } catch (e) { console.error(e); }
  };

  const fetchRecentActivities = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;
      const res = await fetch(apiUrl('/doctor/recent-activities'), { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok && Array.isArray(data.activities)) setRecentActivities(data.activities);
    } catch (e) { console.error(e); }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  useEffect(() => {
    fetchDoctorInfo();
    fetchDashboardStats();
    fetchRecentActivities();
  }, []);

  const upcomingAvailability = normalizeAvailability(user?.availability);
  const todaySlots = upcomingAvailability[0]?.slots.length || 0;

  const infoItems = [
    { icon: FaUserShield, label: 'Role', value: user?.role, accent: '#818cf8' },
    { icon: FaEnvelope, label: 'Email', value: user?.email, accent: '#60a5fa' },
    { icon: FaPhone, label: 'Phone', value: user?.phone && user.phone !== 'undefined' ? user.phone : '—', accent: '#34d399' },
    { icon: FaHospital, label: 'Hospital', value: user?.hospital && user.hospital !== 'undefined' ? user.hospital : '—', accent: '#f87171' },
    { icon: FaIdCard, label: 'National ID', value: user?.national_id && user.national_id !== 'undefined' ? user.national_id : '—', accent: '#fbbf24' },
    { icon: FaIdCard, label: 'User ID', value: user?.userId, accent: '#a78bfa' },
    { icon: FaGraduationCap, label: 'Degree', value: user?.degree && user.degree !== 'undefined' ? user.degree : '—', accent: '#f472b6' },
    { icon: FaUserMd, label: 'Specialization', value: user?.specialization && user.specialization !== 'undefined' ? user.specialization : '—', accent: '#2dd4bf' },
  ];

  const statCards = [
    { icon: Stethoscope, label: 'Patients Treated', value: dashboardStats.patientsTreated.toString(), gradient: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.08))', delay: 0 },
    { icon: Users, label: 'Total Patients', value: dashboardStats.patientCount.toString(), gradient: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(37,99,235,0.08))', delay: 0.08 },
    { icon: Calendar, label: 'Today\'s Appointments', value: dashboardStats.appointmentsToday.toString(), gradient: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(109,40,217,0.08))', delay: 0.16 },
  ];

  const quickActions = [
    { icon: Calendar, label: 'Schedule', sub: 'New appointment', color: '#6366f1' },
    { icon: Users, label: 'Patients', sub: 'View all records', color: '#10b981' },
    { icon: Activity, label: 'Reports', sub: 'Health analytics', color: '#8b5cf6' },
    { icon: FaCog, label: 'Settings', sub: 'Preferences', color: '#f59e0b' },
  ];

  const activityMeta: Record<RecentActivityType, { icon: any; color: string; bg: string }> = {
    appointment_created: { icon: Calendar, color: '#60a5fa', bg: 'rgba(59,130,246,0.1)' },
    appointment_confirmed: { icon: Calendar, color: '#34d399', bg: 'rgba(16,185,129,0.1)' },
    appointment_completed: { icon: CheckCircle, color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
    appointment_cancelled: { icon: Clock, color: '#f87171', bg: 'rgba(248,113,113,0.1)' },
    medical_history_updated: { icon: Activity, color: '#c084fc', bg: 'rgba(192,132,252,0.1)' },
    patient_analytics_updated: { icon: TrendingUp, color: '#fbbf24', bg: 'rgba(251,191,36,0.1)' },
  };

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #6366f1, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>

      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 relative">

        {/* Page Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">Doctor Portal</p>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
            Welcome back, <span style={{ color: '#a5b4fc' }}>{user?.fullname?.split(' ')[0] ?? ''}</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-xl">Your medical practice overview for today.</p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin" />
            <p className="text-sm text-gray-500">Loading your profile…</p>
          </div>
        ) : error ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl p-6 text-sm text-red-400 mb-6" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </motion.div>
        ) : user ? (
          <div className="space-y-6">

            {/* ── Profile Card ── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05 }}
              className="rounded-2xl overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              {/* Top stripe */}
              <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899)' }} />

              <div className="p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row gap-8">

                  {/* Avatar + status */}
                  <div className="flex flex-col items-center gap-3 lg:w-44 flex-shrink-0">
                    <div className="relative">
                      <div className="w-28 h-28 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)' }}>
                        {getProfileImageUrl(user.profileImage) ? (
                          <img src={getProfileImageUrl(user.profileImage)} alt={user.fullname} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><FaUserMd className="text-4xl text-white/80" /></div>
                        )}
                      </div>
                      <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: '#10b981', border: '2px solid #050b1a' }}>
                        <CheckCircle size={12} className="text-white" />
                      </div>
                    </div>
                    <div className="text-center">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                        Online
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>Verified</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.1)', color: '#fcd34d', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <Star size={9} className="inline mr-0.5" />Premium
                      </span>
                    </div>
                  </div>

                  {/* Info grid */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-white">{user.fullname}</h2>
                        {user.description && user.description !== 'undefined' && (
                          <p className="text-sm text-gray-400 mt-1 max-w-lg">{user.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => setEditOpen(true)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-indigo-300 transition-all hover:text-indigo-200"
                          style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)' }}>
                          <Edit3 size={14} /> Edit
                        </button>
                        <button onClick={handleLogout}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-red-300 transition-all hover:text-red-200"
                          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                          <LogOut size={14} /> Logout
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                      {infoItems.map((item, i) => (
                        <motion.div key={item.label}
                          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 * i }}
                          className="flex items-center gap-3 rounded-xl px-3 py-3 group cursor-default"
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                        >
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${item.accent}15` }}>
                            <item.icon size={13} style={{ color: item.accent }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
                            <p className="text-xs font-medium text-gray-200 truncate">{item.value}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Availability strip */}
                <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">7-Day Availability</p>
                    <span className="text-xs text-gray-400">{todaySlots} slots available today</span>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {upcomingAvailability.map((entry, i) => (
                      <div key={entry.date} className="rounded-xl p-2.5 text-center" style={{
                        background: entry.slots.length > 0 ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
                        border: entry.slots.length > 0 ? '1px solid rgba(99,102,241,0.2)' : '1px solid rgba(255,255,255,0.05)',
                      }}>
                        <p className="text-[10px] font-medium uppercase tracking-wide" style={{ color: entry.slots.length > 0 ? '#a5b4fc' : '#4b5563' }}>
                          {formatAvailabilityLabel(entry.date).split(' ')[0]}
                        </p>
                        <p className="text-xs font-semibold mt-0.5" style={{ color: entry.slots.length > 0 ? '#e0e7ff' : '#374151' }}>
                          {entry.slots.length > 0 ? entry.slots.length : '—'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* ── Stats Row ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {statCards.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </div>

            {/* ── Bottom Grid ── */}
            <div className="grid lg:grid-cols-5 gap-4">

              {/* Quick actions */}
              <motion.div
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="lg:col-span-3 rounded-2xl p-6"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div className="flex items-center justify-between mb-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">Quick Actions</p>
                  <ArrowRight size={14} className="text-gray-600" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {quickActions.map((action) => (
                    <motion.button
                      key={action.label}
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center gap-3 p-4 rounded-xl text-left transition-all group"
                      style={{ background: `${action.color}08`, border: `1px solid ${action.color}20` }}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${action.color}15` }}>
                        <action.icon size={16} style={{ color: action.color }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{action.label}</p>
                        <p className="text-xs text-gray-500">{action.sub}</p>
                      </div>
                      <ChevronRight size={14} className="text-gray-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Recent activity */}
              <motion.div
                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="lg:col-span-2 rounded-2xl p-6"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-5">Recent Activity</p>
                <div className="space-y-2.5">
                  {recentActivities.length > 0 ? (
                    recentActivities.slice(0, 6).map((activity, index) => {
                      const meta = activityMeta[activity.type] || activityMeta.medical_history_updated;
                      const Icon = meta.icon;
                      return (
                        <motion.div
                          key={`${activity.type}-${activity.patient}-${activity.occurredAt}-${index}`}
                          initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 * index }}
                          className="flex items-start gap-3 p-3 rounded-xl"
                          style={{ background: 'rgba(255,255,255,0.02)' }}
                        >
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: meta.bg }}>
                            <Icon size={12} style={{ color: meta.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-200 truncate">{activity.action}</p>
                            <p className="text-[11px] text-gray-500 truncate">{activity.patient}</p>
                          </div>
                          <span className="text-[10px] text-gray-600 flex-shrink-0 mt-0.5">{formatRelativeTime(activity.occurredAt)}</span>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="rounded-xl p-4 text-xs text-gray-500 text-center" style={{ background: 'rgba(255,255,255,0.02)' }}>
                      No recent activity yet.
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        ) : null}
      </div>

      <EditDetailsModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        user={user}
        loading={editLoading}
        onSave={async (form) => {
          setEditLoading(true);
          try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(apiUrl('/doctor/updateinformation'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify(form),
            });
            const data = await res.json();
            if (res.ok && data.success) { setEditOpen(false); await fetchDoctorInfo(); }
            else console.error('Failed to update details:', data.message);
          } catch (err) { console.error('Error updating details:', err); }
          finally { setEditLoading(false); }
        }}
      />
    </div>
  );
}

export default Dashboard;