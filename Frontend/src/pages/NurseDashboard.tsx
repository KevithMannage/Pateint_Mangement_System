import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelope, FaPhone, FaHospital, FaIdCard, FaUserShield, FaCog, FaUserNurse } from 'react-icons/fa';
import { CheckCircle, HeartPulse, Users, Calendar, ClipboardList, Clock, ArrowRight, Star } from 'lucide-react';
import DashboardNavbar from '../components/NurseNavbar';

interface NurseUser {
  _id?: string;
  email: string;
  role: string;
  userId?: string;
  fullname: string;
  phone: string;
  hospital: string;
  national_id: string;
  department?: string;
  specialization?: string;
  description?: string;
  profileImage?: string;
}

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === 'undefined') return '';
  if (profileImage.startsWith('data:image')) return profileImage;
  if (profileImage.startsWith('http://') || profileImage.startsWith('https://')) return profileImage;
  return `http://localhost:3000/${profileImage.replace(/^\/+/, '')}`;
};

const NurseDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<NurseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const fetchNurseInfo = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setError('No access token found. Please login.');
        return;
      }

      const res = await fetch('http://localhost:3000/nurse/getinformation', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
      } else {
        setError(data.message || 'Failed to fetch user info');
      }
    } catch (err) {
      setError('Error fetching user info');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNurseInfo();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const infoItems = [
    { icon: FaUserShield, label: 'Role', value: user?.role || 'nurse', color: 'text-purple-400' },
    { icon: FaEnvelope, label: 'Email', value: user?.email || 'N/A', color: 'text-blue-400' },
    { icon: FaPhone, label: 'Phone', value: user?.phone && user.phone !== 'undefined' ? user.phone : 'N/A', color: 'text-green-400' },
    { icon: FaHospital, label: 'Hospital', value: user?.hospital && user.hospital !== 'undefined' ? user.hospital : 'N/A', color: 'text-red-400' },
    { icon: FaIdCard, label: 'National ID', value: user?.national_id && user.national_id !== 'undefined' ? user.national_id : 'N/A', color: 'text-yellow-400' },
    { icon: FaCog, label: 'Department', value: user?.department && user.department !== 'undefined' ? user.department : 'General Ward', color: 'text-pink-400' },
    { icon: FaUserNurse, label: 'Specialization', value: user?.specialization && user.specialization !== 'undefined' ? user.specialization : 'Patient Care', color: 'text-teal-400' },
  ];

  const stats = [
    { icon: HeartPulse, label: 'Patients Monitored', value: '86', change: '+9%', color: 'from-emerald-500 to-teal-600', textColor: 'text-emerald-400', bgGradient: 'bg-gradient-to-br from-emerald-500/10 to-teal-600/10' },
    { icon: ClipboardList, label: 'Care Tasks', value: '24', change: '+5', color: 'from-blue-500 to-indigo-600', textColor: 'text-blue-400', bgGradient: 'bg-gradient-to-br from-blue-500/10 to-indigo-600/10' },
    { icon: Calendar, label: 'Shift Handoffs', value: '3', change: 'Today', color: 'from-purple-500 to-violet-600', textColor: 'text-purple-400', bgGradient: 'bg-gradient-to-br from-purple-500/10 to-violet-600/10' },
    { icon: Users, label: 'Ward Coverage', value: '97%', change: '+2%', color: 'from-pink-500 to-rose-600', textColor: 'text-pink-400', bgGradient: 'bg-gradient-to-br from-pink-500/10 to-rose-600/10' },
  ];

  const quickActions = [
    { icon: ClipboardList, label: 'Add Parameters', color: 'from-blue-500 to-blue-600', hoverColor: 'hover:from-blue-600 hover:to-blue-700', to: '/addrecords' },
    { icon: Users, label: 'Add Reports', color: 'from-green-500 to-green-600', hoverColor: 'hover:from-green-600 hover:to-green-700', to: '/addreports' },
    { icon: Calendar, label: 'Shift Schedule', color: 'from-purple-500 to-purple-600', hoverColor: 'hover:from-purple-600 hover:to-purple-700', to: '/nurse/dashboard' },
    { icon: FaCog, label: 'Profile Settings', color: 'from-gray-500 to-gray-600', hoverColor: 'hover:from-gray-600 hover:to-gray-700', to: '/nurse/dashboard' },
  ];

  const recentActivities = [
    { action: 'Completed medication round', patient: 'Ward A', time: '30 minutes ago', icon: HeartPulse, color: 'text-green-400' },
    { action: 'Updated care handoff', patient: 'Ward B', time: '2 hours ago', icon: ClipboardList, color: 'text-blue-400' },
    { action: 'Checked vital sign queue', patient: 'Ward C', time: 'Today', icon: Users, color: 'text-purple-400' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-950/20 to-slate-900 relative overflow-hidden dark:bg-black">
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="max-w-7xl mx-auto p-6 lg:p-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-8">
          <h1 className="text-3xl lg:text-6xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-emerald-300 bg-clip-text text-transparent">
              Welcome back, {user?.fullname ?? ''}
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl">
            Coordinate patient care, keep handoffs organized, and stay on top of every shift.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400" />
          </div>
        ) : error ? (
          <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 text-white p-6 rounded-2xl text-center mb-6 backdrop-blur-sm">
            {error}
          </div>
        ) : user ? (
          <>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl relative overflow-hidden mb-8">
              <div className="absolute top-6 right-6 z-20">
                <button
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg transition-all duration-200"
                  type="button"
                  onClick={handleLogout}
                >
                  <span>Logout</span>
                </button>
              </div>

              <div className="grid lg:grid-cols-3 gap-8 items-start">
                <div className="flex flex-col items-center lg:items-start space-y-4">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-emerald-500 flex items-center justify-center border-4 border-white/20 shadow-2xl overflow-hidden">
                      {getProfileImageUrl(user.profileImage) ? (
                        <img src={getProfileImageUrl(user.profileImage)} alt={user.fullname} className="w-full h-full object-cover" />
                      ) : (
                        <FaUserNurse className="text-6xl text-white" />
                      )}
                    </div>
                    <div className="absolute -bottom-3 -right-3 flex space-x-1">
                      <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-white/20 flex items-center justify-center shadow-lg">
                        <CheckCircle size={16} className="text-white" />
                      </div>
                      <div className="w-8 h-8 bg-yellow-500 rounded-full border-4 border-white/20 flex items-center justify-center shadow-lg">
                        <Star size={16} className="text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="text-center lg:text-left">
                    <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 rounded-full border border-green-500/30 mb-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
                      <span className="font-medium">On Shift</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <h2 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    {user.fullname}
                  </h2>
                  <p className="text-gray-300 mb-6 text-lg">
                    {user.description && user.description !== 'undefined' ? user.description : 'Frontline nursing dashboard and profile overview.'}
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    {infoItems.map((item, index) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200"
                      >
                        <div className="p-2 rounded-lg bg-white/10">
                          <item.icon size={18} className={item.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-400 text-sm">{item.label}</p>
                          <p className="text-white truncate font-medium">{item.value}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className={`${stat.bgGradient} backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-xl shadow-lg`}>
                      <stat.icon size={24} className="text-white" />
                    </div>
                    <span className={`text-sm font-medium ${stat.textColor} bg-white/10 px-2 py-1 rounded-full`}>
                      {stat.change}
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-gray-400 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-8">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="lg:col-span-2 bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-semibold text-white">Quick Actions</h3>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => navigate(action.to)}
                      className={`p-4 bg-gradient-to-r ${action.color} ${action.hoverColor} rounded-xl text-white font-medium transition-all duration-200 flex items-center space-x-3 shadow-lg hover:shadow-xl`}
                    >
                      <action.icon className="w-5 h-5" />
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-2xl font-semibold text-white mb-6">Recent Activity</h3>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 * index }} className="flex items-start space-x-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200">
                      <div className="p-2 rounded-lg bg-white/10">
                        <activity.icon size={16} className={activity.color} />
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">{activity.action}</p>
                        <p className="text-gray-400 text-sm">{activity.patient}</p>
                        <div className="flex items-center mt-1">
                          <Clock size={12} className="text-gray-500 mr-1" />
                          <span className="text-gray-500 text-xs">{activity.time}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default NurseDashboard;
