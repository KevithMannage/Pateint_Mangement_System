import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Calendar,
  FileText,
  Pill,
  Activity,
  TrendingUp,
  Search,
} from "lucide-react";
import DashboardNavbar from "../Patientnavbar";
import { apiUrl } from "../../lib/api";

interface MedicalRecord {
  id: string;
  date: string;
  type: "visit" | "prescription" | "test" | "vaccination";
  title: string;
  description: string;
  provider: string;
  status?: "completed" | "pending" | "upcoming";
}

interface ApiMedicalRecord {
  _id: string;
  date: string;
  prescriptions?: string;
  chiefComplaint?: string;
  identifications?: string;
  notes?: string;
  treatmentPlan?: string;
  followUpDate?: string;
}

const MedicalHistory = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMedicalRecords = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("accessToken");
        if (!token) {
          console.error("Access token not found.");
          return;
        }

        const response = await axios.get(
          apiUrl("/patient/getinformation"),
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const healthcareProvider =
          Array.isArray(response.data.Healthcare) &&
          response.data.Healthcare.length > 0
            ? response.data.Healthcare[0].fullname
            : "Unknown Provider";

        const mappedRecords: MedicalRecord[] = Array.isArray(
          response.data.records
        )
            ? response.data.records.map((record: ApiMedicalRecord) => ({
              id: record._id,
              date: record.date,

              type: record.prescriptions
                ? "prescription"
                : record.chiefComplaint
                ? "visit"
                : "test",

              title:
                record.identifications ||
                record.chiefComplaint ||
                "Medical Record",

              description:
                [
                  record.notes,
                  record.treatmentPlan,
                  record.prescriptions,
                  record.chiefComplaint,
                ]
                  .filter(Boolean)
                  .join(" | ") || "No description available",

              provider: healthcareProvider,

              status: record.followUpDate
                ? new Date(record.followUpDate) > new Date()
                  ? "upcoming"
                  : "completed"
                : "completed",
            }))
          : [];

        setRecords(mappedRecords);
      } catch (error) {
        console.error("Failed to fetch medical records:", error);
        setRecords([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMedicalRecords();
  }, []);


  const handleViewDetails = (id: string) => {
    navigate(`/medical-record/${id}`);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "visit":
        return <Activity className="h-4 w-4 text-blue-400" />;
      case "prescription":
        return <Pill className="h-4 w-4 text-green-400" />;
      case "test":
        return <TrendingUp className="h-4 w-4 text-purple-400" />;
      case "vaccination":
        return <FileText className="h-4 w-4 text-orange-400" />;
      default:
        return <FileText className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "visit":
        return "bg-blue-900/50 text-blue-300 ring-blue-700/50";
      case "prescription":
        return "bg-green-900/50 text-green-300 ring-green-700/50";
      case "test":
        return "bg-purple-900/50 text-purple-300 ring-purple-700/50";
      case "vaccination":
        return "bg-orange-900/50 text-orange-300 ring-orange-700/50";
      default:
        return "bg-gray-900/50 text-gray-300 ring-gray-700/50";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-900/50 text-green-300 ring-green-700/50";
      case "pending":
        return "bg-yellow-900/50 text-yellow-300 ring-yellow-700/50";
      case "upcoming":
        return "bg-blue-900/50 text-blue-300 ring-blue-700/50";
      default:
        return "bg-gray-900/50 text-gray-300 ring-gray-700/50";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const filteredRecords = Array.isArray(records)
    ? records.filter((record) =>
        [record.title, record.description, record.provider, record.type]
          .some((field) =>
            field.toLowerCase().includes(searchTerm.toLowerCase())
          )
      )
    : [];

  const sortedRecords = [...filteredRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
      <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="flex items-start justify-center p-6 sm:p-8 relative">
        <div className="w-full max-w-5xl space-y-6">
          <div className="rounded-2xl border border-cyan-400/20 bg-slate-950/60 backdrop-blur-xl px-6 py-5 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Patient Portal</p>
            <h1 className="mt-2 text-3xl font-bold text-white">Medical History</h1>
            <p className="mt-1 text-sm text-slate-300">Review your visit notes, prescriptions, and care timeline in one place.</p>
          </div>

          <Card className="rounded-2xl shadow-xl border border-cyan-400/20 bg-slate-950/70 backdrop-blur-xl">
            <CardHeader className="p-6 bg-gradient-to-r from-slate-900/90 to-slate-800/90 border-b border-cyan-400/20">
              <CardTitle className="text-2xl font-bold flex items-center gap-3 text-white">
                <FileText className="h-7 w-7" />
                Records Timeline
              </CardTitle>
            </CardHeader>

            <CardContent className="p-6 sm:p-8">
              {/* SEARCH */}
              <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search medical records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-700 border-gray-600 text-gray-100"
                />
              </div>

              {/* EMPTY STATE */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-300">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-600 border-t-cyan-400" />
                  <p className="mt-4 text-lg font-semibold">
                    Loading medical history...
                  </p>
                </div>
              ) : sortedRecords.length === 0 ? (
                <div className="text-center py-12 text-gray-300">
                  <FileText className="h-16 w-16 mx-auto mb-4 opacity-40" />
                  <p className="text-lg font-semibold">
                    {searchTerm
                      ? "No records found."
                      : "No medical history available."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {sortedRecords.map((record) => (
                    <Card
                      key={record.id}
                      className="border-l-4 border-blue-500 bg-gray-800/90"
                    >
                      <CardContent className="p-5">
                        {/* HEADER */}
                        <div className="flex justify-between flex-col sm:flex-row gap-2">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(record.type)}

                            <h3 className="font-bold text-lg text-white">
                              {record.title}
                            </h3>

                            <Badge className={getTypeColor(record.type)}>
                              {record.type}
                            </Badge>

                            {record.status && (
                              <Badge
                                className={getStatusColor(record.status)}
                              >
                                {record.status}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-sm text-gray-300">
                            <Calendar className="h-4 w-4" />
                            {formatDate(record.date)}
                          </div>
                        </div>

                        {/* DESCRIPTION */}
                        <p className="mt-3 text-gray-300 line-clamp-2">
                          {record.description}
                        </p>

                        {/* FOOTER */}
                        <div className="flex justify-between items-center mt-3 border-t border-gray-700 pt-2">
                          <p className="text-sm text-gray-300">
                            Provider:{" "}
                            <span className="text-white">
                              {record.provider}
                            </span>
                          </p>

                          <Button
                            size="sm"
                            variant="outline"
                            className="text-purple-400 border-purple-600/50"
                            onClick={() => handleViewDetails(record.id)}
                          >
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MedicalHistory;


