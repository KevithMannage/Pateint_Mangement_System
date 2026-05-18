import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, FileText, Download, Eye, Filter, Search, Activity, Heart, Thermometer } from 'lucide-react';
import DashboardNavbar from '../Patientnavbar';
import { API_BASE_URL as API_BASE } from '../../lib/api';

const API_BASE_URL = API_BASE;

type ApiMedicalRecord = {
  _id?: string;
  recordId: string;
  patientId: string;
  uploadedById: string;
  uploadedByRole: string;
  hospitalId: string;
  recordType: string;
  description?: string;
  docCID: string;
  createdAt?: string;
};

type UiHealthReport = {
  recordId: string;
  title: string;
  date: string;
  type: string;
  doctor: string;
  status: string;
  summary: string;
  docCID?: string;
};

const PatientHealthRecords = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<UiHealthReport | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [healthReports, setHealthReports] = useState<UiHealthReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadingRecordId, setDownloadingRecordId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadRecordType, setUploadRecordType] = useState('laboratory');
  const [uploadHospitalId, setUploadHospitalId] = useState(() => localStorage.getItem('hospitalId') || '');
  const [uploadDescription, setUploadDescription] = useState('');

  const fetchReports = useCallback(async () => {
    const patientMongoId = localStorage.getItem('userId');
    if (!patientMongoId) {
      setError('No patient id found. Please login again.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/records?patientId=${encodeURIComponent(patientMongoId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('accessToken')
            ? { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            : {}),
        },
      });

      const data = (await response.json()) as ApiMedicalRecord[] | { error?: string };
      if (!response.ok) {
        const message = !Array.isArray(data) && data?.error ? data.error : 'Failed to load records';
        throw new Error(message);
      }

      const list = Array.isArray(data) ? data : [];

      const mapped: UiHealthReport[] = list.map((r) => {
        const createdAt = r.createdAt ? new Date(r.createdAt) : null;
        const dateStr = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt.toISOString() : new Date().toISOString();

        return {
          recordId: r.recordId,
          title: r.recordType || 'Medical Record',
          date: dateStr,
          type: r.recordType || 'Record',
          // Do not expose raw internal IDs in the UI (e.g., Mongo IDs).
          // Show only the uploader role or a friendly label.
          doctor: r.uploadedByRole || 'STAFF',
          status: 'Completed',
          summary: r.description || 'No description provided.',
          docCID: r.docCID,
        };
      });

      setHealthReports(mapped);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load records';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const handleUpload = async () => {
    const patientMongoId = localStorage.getItem('userId');
    if (!patientMongoId) {
      setError('No patient id found. Please login again.');
      return;
    }

    if (!uploadFile) {
      setError('Please choose a document to upload.');
      return;
    }
    if (!uploadHospitalId.trim()) {
      setError('Hospital id is required to upload.');
      return;
    }
    if (!uploadRecordType.trim()) {
      setError('Record type is required to upload.');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      const formData = new FormData();
      formData.append('document', uploadFile);
      formData.append('patientId', patientMongoId);
      formData.append('uploadedById', patientMongoId);
      formData.append('uploadedByRole', 'PATIENT');
      formData.append('hospitalId', uploadHospitalId.trim());
      formData.append('recordType', uploadRecordType.trim());
      if (uploadDescription.trim()) formData.append('description', uploadDescription.trim());

      const response = await fetch(`${API_BASE_URL}/records`, {
        method: 'POST',
        body: formData,
        headers: {
          ...(localStorage.getItem('accessToken')
            ? { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            : {}),
        },
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data?.error || 'Failed to upload document');

      setUploadFile(null);
      setUploadDescription('');
      await fetchReports();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Upload failed';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (report: UiHealthReport) => {
    try {
      setDownloadingRecordId(report.recordId);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/records/${encodeURIComponent(report.recordId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('accessToken')
            ? { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            : {}),
        },
      });

      const data = (await response.json()) as { documentUrl?: string; docCID?: string; error?: string };
      if (!response.ok) throw new Error(data?.error || 'Failed to fetch document link');

      const documentUrl = data.documentUrl || (report.docCID ? `https://gateway.pinata.cloud/ipfs/${report.docCID}` : undefined);
      if (!documentUrl) throw new Error('No document URL available for this record');

      window.open(documentUrl, '_blank', 'noopener,noreferrer');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Download failed';
      setError(message);
    } finally {
      setDownloadingRecordId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'laboratory': return <FileText className="w-5 h-5 text-purple-600" />;
      case 'consultation': return <Heart className="w-5 h-5 text-red-600" />;
      case 'imaging': return <Eye className="w-5 h-5 text-green-600" />;
      case 'screening': return <Thermometer className="w-5 h-5 text-orange-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const filteredReports = useMemo(() => {
    return healthReports.filter((report) => {
      const matchesFilter = selectedFilter === 'all' || report.type.toLowerCase().includes(selectedFilter.toLowerCase());
      const matchesSearch =
        report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.summary.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [healthReports, searchTerm, selectedFilter]);

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <div className="flex items-start justify-center p-6 sm:p-8 relative">
        <div className="w-full max-w-5xl">
        <div className="rounded-2xl border border-cyan-400/20 bg-slate-950/60 backdrop-blur-xl px-6 py-5 shadow-xl mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Patient Portal</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Reports</h1>
          <p className="mt-1 text-sm text-slate-300">View and manage uploaded medical records, lab reports, and supporting documents.</p>
        </div>
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2 drop-shadow">Health Records</h2>
          <p className="text-white">View and manage your medical history and test results</p>
        </div>

        {error && (
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-red-400/30 p-4 mb-6">
            <p className="text-red-200">{error}</p>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="bg-black/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-5 h-5" />
              <input
                type="text"
                placeholder="Search reports, doctors, or conditions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-white"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="px-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              >
                <option value="all">All Types</option>
                <option value="laboratory">Laboratory</option>
                <option value="consultation">Consultation</option>
                <option value="imaging">Imaging</option>
                <option value="screening">Screening</option>
              </select>
              <button className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>

          {/* Upload (Patient) */}
          <div className="mt-5 pt-5 border-t border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="file"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full px-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-white"
              />

              <select
                value={uploadRecordType}
                onChange={(e) => setUploadRecordType(e.target.value)}
                className="px-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              >
                <option value="laboratory">Laboratory</option>
                <option value="consultation">Consultation</option>
                <option value="imaging">Imaging</option>
                <option value="screening">Screening</option>
              </select>

              <input
                type="text"
                placeholder="Hospital ID (e.g., hos-001)"
                value={uploadHospitalId}
                onChange={(e) => setUploadHospitalId(e.target.value)}
                className="w-full px-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-white"
              />

              <button
                onClick={handleUpload}
                disabled={uploading}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <FileText className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>

            <div className="mt-3">
              <input
                type="text"
                placeholder="Description (optional)"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                className="w-full px-4 py-2 border border-cyan-700 bg-black/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder-white"
              />
            </div>
          </div>
        </div>

        {/* Records Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading && (
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 text-white">
              Loading records...
            </div>
          )}
          {filteredReports.map((report) => (
            <div key={report.recordId} className="bg-black/40 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getTypeIcon(report.type)}
                    <div>
                      <h3 className="text-lg font-semibold text-white">{report.title}</h3>
                      <p className="text-sm text-white">{report.type}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)} bg-opacity-80`}> 
                    {report.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <Calendar className="w-4 h-4" />
                    {new Date(report.date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white">
                    <Activity className="w-4 h-4" />
                    {report.doctor}
                  </div>
                </div>

                <p className="text-white text-sm mb-4">{report.summary}</p>

                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedRecord(report)}
                    className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 text-sm shadow"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  <button
                    onClick={() => handleDownload(report)}
                    disabled={downloadingRecordId === report.recordId}
                    className="px-4 py-2 border border-cyan-700 text-white rounded-lg hover:bg-cyan-900/30 transition-colors flex items-center gap-2 text-sm shadow disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    {downloadingRecordId === report.recordId ? 'Downloading...' : 'Download'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Record Detail Modal */}
        {selectedRecord && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-black/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-cyan-900/40 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedRecord.title}</h2>
                    <p className="text-white mt-1">{selectedRecord.type} • {selectedRecord.doctor}</p>
                    <p className="text-sm text-white mt-1">
                      {new Date(selectedRecord.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedRecord(null)}
                    className="text-white hover:text-cyan-200"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Summary</h3>
                    <p className="text-white">{selectedRecord.summary}</p>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-cyan-900/30">
                    <button
                      onClick={() => handleDownload(selectedRecord)}
                      className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 shadow"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingRecordId === selectedRecord.recordId ? 'Downloading...' : 'Download Report'}
                    </button>
                    <button 
                      onClick={() => setSelectedRecord(null)}
                      className="px-6 py-2 border border-cyan-700 text-white rounded-lg hover:bg-cyan-900/30 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredReports.length === 0 && (
          <div className="bg-black/40 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-12 text-center">
            <FileText className="w-16 h-16 text-white mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No records found</h3>
            <p className="text-white">Try adjusting your search or filter criteria</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default PatientHealthRecords;

