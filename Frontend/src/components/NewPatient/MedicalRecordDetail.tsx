import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { apiUrl } from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  User,
  Pill,
  TrendingUp,
  Heart,
  Activity,
  FileText,
  AlertCircle,
} from "lucide-react";

type MedicalRecordType = "visit" | "prescription" | "test" | "vaccination";
type MedicalRecordStatus = "completed" | "pending" | "upcoming";

interface ApiMedicalRecord {
  _id: string;
  date?: string;
  identifications?: string;
  prescriptions?: string;
  notes?: string;
  chiefComplaint?: string;
  treatmentPlan?: string;
  followUpDate?: string;
  chronicDiseases?: string[];
  allergies?: string[];
}

interface ApiPatientResponse {
  records?: ApiMedicalRecord[];
  Healthcare?: Array<{
    _id?: string;
    fullname?: string;
  }>;
  parameters?: {
    weight?: string;
    height?: string;
    blood_sugar?: string;
    cholesterol_level?: string;
    Pressure_level?: string;
    notes?: string;
  } | null;
}

interface MedicalRecordDetailData {
  id: string;
  date: string;
  type: MedicalRecordType;
  title: string;
  description: string;
  provider: string;
  status?: MedicalRecordStatus;
  prescriptions: string;
  notes: string;
  chiefComplaint: string;
  treatmentPlan: string;
  followUpDate: string;
  chronicDiseases: string[];
  allergies: string[];
}

const emptyValue = "Not available";

const getRecordType = (record: ApiMedicalRecord): MedicalRecordType => {
  if (record.prescriptions) return "prescription";
  if (record.chiefComplaint) return "visit";
  return "test";
};

const getRecordStatus = (record: ApiMedicalRecord): MedicalRecordStatus => {
  if (!record.followUpDate) return "completed";
  return new Date(record.followUpDate) > new Date() ? "upcoming" : "completed";
};

const formatDate = (dateString?: string) => {
  if (!dateString) return emptyValue;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return emptyValue;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getTypeColor = (type: MedicalRecordType) => {
  switch (type) {
    case "visit":
      return "bg-blue-500/15 text-blue-200 ring-blue-400/30";
    case "prescription":
      return "bg-green-500/15 text-green-200 ring-green-400/30";
    case "test":
      return "bg-purple-500/15 text-purple-200 ring-purple-400/30";
    case "vaccination":
      return "bg-orange-500/15 text-orange-200 ring-orange-400/30";
    default:
      return "bg-slate-500/15 text-slate-200 ring-slate-400/30";
  }
};

const getStatusColor = (status?: MedicalRecordStatus) => {
  switch (status) {
    case "completed":
      return "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30";
    case "pending":
      return "bg-yellow-500/15 text-yellow-200 ring-yellow-400/30";
    case "upcoming":
      return "bg-cyan-500/15 text-cyan-200 ring-cyan-400/30";
    default:
      return "bg-slate-500/15 text-slate-200 ring-slate-400/30";
  }
};

const getTypeIcon = (type: MedicalRecordType) => {
  switch (type) {
    case "visit":
      return <Activity className="h-7 w-7" />;
    case "prescription":
      return <Pill className="h-7 w-7" />;
    case "test":
      return <TrendingUp className="h-7 w-7" />;
    case "vaccination":
      return <Activity className="h-7 w-7" />;
    default:
      return <FileText className="h-7 w-7" />;
  }
};

const detailItems = (items: string[]) => (items.length > 0 ? items : [emptyValue]);

const MedicalRecordDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<MedicalRecordDetailData | null>(null);
  const [parameterNotes, setParameterNotes] = useState("");
  const [vitals, setVitals] = useState({
    bloodPressure: "",
    weight: "",
    height: "",
  });
  const [labs, setLabs] = useState({
    bloodSugar: "",
    cholesterol: "",
  });

  useEffect(() => {
    const fetchRecord = async () => {
      if (!id) {
        setError("Medical record ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("accessToken");
        const response = await axios.get<ApiPatientResponse>(
          apiUrl("/patient/getinformation"),
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const records = Array.isArray(response.data.records) ? response.data.records : [];
        const matched = records.find((entry) => entry._id === id);

        if (!matched) {
          setRecord(null);
          setError("Medical record not found.");
          return;
        }

        const healthcareProvider =
          Array.isArray(response.data.Healthcare) && response.data.Healthcare.length > 0
            ? response.data.Healthcare[0].fullname || "Unknown Provider"
            : "Unknown Provider";

        const detailRecord: MedicalRecordDetailData = {
          id: matched._id,
          date: matched.date || "",
          type: getRecordType(matched),
          title: matched.identifications || matched.chiefComplaint || "Medical Record",
          description:
            [
              matched.notes,
              matched.treatmentPlan,
              matched.prescriptions,
              matched.chiefComplaint,
            ]
              .filter(Boolean)
              .join(" | ") || "No description available",
          provider: healthcareProvider,
          status: getRecordStatus(matched),
          prescriptions: matched.prescriptions || "",
          notes: matched.notes || "",
          chiefComplaint: matched.chiefComplaint || "",
          treatmentPlan: matched.treatmentPlan || "",
          followUpDate: matched.followUpDate || "",
          chronicDiseases: Array.isArray(matched.chronicDiseases) ? matched.chronicDiseases : [],
          allergies: Array.isArray(matched.allergies) ? matched.allergies : [],
        };

        setRecord(detailRecord);
        setVitals({
          bloodPressure: response.data.parameters?.Pressure_level || "",
          weight: response.data.parameters?.weight || "",
          height: response.data.parameters?.height || "",
        });
        setLabs({
          bloodSugar: response.data.parameters?.blood_sugar || "",
          cholesterol: response.data.parameters?.cholesterol_level || "",
        });
        setParameterNotes(response.data.parameters?.notes || "");
      } catch (fetchError) {
        console.error("Failed to fetch medical record:", fetchError);
        setError("Failed to load medical record details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id]);

  const notesSections = useMemo(() => {
    if (!record) return [];

    return [
      { label: "Clinical notes", value: record.notes || emptyValue },
      { label: "Chief complaint", value: record.chiefComplaint || emptyValue },
      { label: "Treatment plan", value: record.treatmentPlan || emptyValue },
      { label: "Patient analytics notes", value: parameterNotes || emptyValue },
    ];
  }, [parameterNotes, record]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white">
      <header className="border-b border-cyan-900/30 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-16">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-cyan-200 hover:text-white hover:bg-cyan-500/10 transition-colors duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Medical History
            </Button>
            <div className="h-6 border-l border-cyan-900/30"></div>
            <h1 className="text-xl font-bold text-white">Medical Record Details</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-cyan-200">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-cyan-950 border-t-cyan-400" />
            <p className="mt-4 text-lg font-semibold">Loading record details...</p>
          </div>
        ) : error || !record ? (
          <Card className="rounded-2xl border border-red-700/30 bg-red-900/30 backdrop-blur-xl">
            <CardContent className="p-8 flex items-center gap-3 text-red-200">
              <AlertCircle className="h-5 w-5 text-red-300" />
              <p>{error || "Medical record not found."}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="rounded-2xl shadow-xl border border-white/15 bg-black/40 backdrop-blur-xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-cyan-900/60 via-slate-900/80 to-blue-900/60 text-white p-6 border-b border-cyan-900/30">
                <CardTitle className="text-2xl font-bold flex items-center gap-3">
                  {getTypeIcon(record.type)}
                  {record.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Calendar className="h-4 w-4 text-cyan-400" />
                    <span className="font-semibold">Date:</span>
                    <span>{formatDate(record.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-200">
                    <User className="h-4 w-4 text-cyan-400" />
                    <span className="font-semibold">Provider:</span>
                    <span>{record.provider}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Badge className={`${getTypeColor(record.type)} text-xs px-2 py-0.5 rounded-full ring-1`}>
                    {record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                  </Badge>
                  {record.status && (
                    <Badge className={`${getStatusColor(record.status)} text-xs px-2 py-0.5 rounded-full ring-1`}>
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </Badge>
                  )}
                  {record.followUpDate && (
                    <Badge className="bg-amber-500/15 text-amber-200 ring-amber-400/30 text-xs px-2 py-0.5 rounded-full ring-1">
                      Follow-up: {formatDate(record.followUpDate)}
                    </Badge>
                  )}
                </div>
                <p className="text-slate-200 leading-relaxed">{record.description}</p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-xl border border-white/15 bg-black/40 backdrop-blur-xl">
              <CardContent className="p-6">
                <Tabs defaultValue="vitals" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto p-1 bg-slate-950/70 rounded-lg border border-cyan-900/20">
                    <TabsTrigger value="vitals" className="data-[state=active]:bg-cyan-500/15 data-[state=active]:shadow-sm data-[state=active]:text-cyan-200 data-[state=active]:font-semibold py-2 px-4 rounded-md transition-all duration-200 text-slate-400 hover:text-cyan-200">
                      Vital Signs
                    </TabsTrigger>
                    <TabsTrigger value="labs" className="data-[state=active]:bg-cyan-500/15 data-[state=active]:shadow-sm data-[state=active]:text-cyan-200 data-[state=active]:font-semibold py-2 px-4 rounded-md transition-all duration-200 text-slate-400 hover:text-cyan-200">
                      Lab Results
                    </TabsTrigger>
                    <TabsTrigger value="medications" className="data-[state=active]:bg-cyan-500/15 data-[state=active]:shadow-sm data-[state=active]:text-cyan-200 data-[state=active]:font-semibold py-2 px-4 rounded-md transition-all duration-200 text-slate-400 hover:text-cyan-200">
                      Medications
                    </TabsTrigger>
                    <TabsTrigger value="notes" className="data-[state=active]:bg-cyan-500/15 data-[state=active]:shadow-sm data-[state=active]:text-cyan-200 data-[state=active]:font-semibold py-2 px-4 rounded-md transition-all duration-200 text-slate-400 hover:text-cyan-200">
                      Notes
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="vitals" className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-3 text-white">
                      <Heart className="h-6 w-6 text-red-400" />
                      Vital Signs
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4 text-center">
                          <h4 className="font-medium text-sm text-slate-400">Blood Pressure</h4>
                          <p className="text-2xl font-extrabold text-cyan-300 mt-1">{vitals.bloodPressure || emptyValue}</p>
                        </CardContent>
                      </Card>
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4 text-center">
                          <h4 className="font-medium text-sm text-slate-400">Weight</h4>
                          <p className="text-2xl font-extrabold text-cyan-300 mt-1">{vitals.weight || emptyValue}</p>
                        </CardContent>
                      </Card>
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4 text-center">
                          <h4 className="font-medium text-sm text-slate-400">Height</h4>
                          <p className="text-2xl font-extrabold text-cyan-300 mt-1">{vitals.height || emptyValue}</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="labs" className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-3 text-white">
                      <TrendingUp className="h-6 w-6 text-cyan-400" />
                      Laboratory Results
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4 text-center">
                          <h4 className="font-medium text-sm text-slate-400">Blood Sugar</h4>
                          <p className="text-2xl font-extrabold text-cyan-300 mt-1">{labs.bloodSugar || emptyValue}</p>
                        </CardContent>
                      </Card>
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4 text-center">
                          <h4 className="font-medium text-sm text-slate-400">Cholesterol</h4>
                          <p className="text-2xl font-extrabold text-cyan-300 mt-1">{labs.cholesterol || emptyValue}</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="medications" className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-3 text-white">
                      <Pill className="h-6 w-6 text-emerald-400" />
                      Medications and Conditions
                    </h3>
                    <div className="space-y-3">
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-lg text-white">Prescriptions</h4>
                          <p className="mt-2 text-slate-200 leading-relaxed">{record.prescriptions || emptyValue}</p>
                        </CardContent>
                      </Card>
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-lg text-white">Chronic Diseases</h4>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {detailItems(record.chronicDiseases).map((item) => (
                              <Badge key={item} className="bg-orange-500/15 text-orange-200 ring-orange-400/30 rounded-full ring-1">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-lg text-white">Allergies</h4>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {detailItems(record.allergies).map((item) => (
                              <Badge key={item} className="bg-red-500/15 text-red-200 ring-red-400/30 rounded-full ring-1">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="notes" className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-3 text-white">
                      <FileText className="h-6 w-6 text-cyan-400" />
                      Clinical Notes
                    </h3>
                    <div className="space-y-3">
                      {notesSections.map((section) => (
                        <Card key={section.label} className="rounded-lg shadow-sm border border-white/10 bg-slate-950/50">
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-white">{section.label}</h4>
                            <p className="mt-2 text-slate-200 leading-relaxed">{section.value}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default MedicalRecordDetail;


