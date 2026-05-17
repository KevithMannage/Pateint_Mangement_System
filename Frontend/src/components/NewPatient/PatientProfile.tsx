import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Edit,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import { useToast } from "../../hooks/use-toast";
import { apiUrl } from "../../lib/api";

interface PatientUser {
  _id?: string;
  fullname: string;
  email: string;
  phone: string;
  role?: string;
  national_id?: string;
  age?: string;
  bloodgroup?: string;
  address?: string;
  sex?: string;
  profileImage?: string;
}

interface AccessRequestRecord {
  requestId: string;
  patientId: string;
  doctorId: string;
  recordIds?: string[];
  durationHours: number;
  reason?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt?: string;
  reviewedAt?: string;
}

interface EditDetailsModalProps {
  open: boolean;
  onClose: () => void;
  user: PatientUser | null;
  loading: boolean;
  error: string;
  onSave: (form: PatientUser) => Promise<void>;
}

function EditDetailsModal({
  open,
  onClose,
  user,
  loading,
  error,
  onSave,
}: EditDetailsModalProps) {
  const [form, setForm] = useState<PatientUser>({
    fullname: "",
    email: "",
    phone: "",
    national_id: "",
    age: "",
    bloodgroup: "",
    address: "",
    sex: "",
  });
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    setForm({
      fullname: user?.fullname || "",
      email: user?.email || "",
      phone: user?.phone || "",
      national_id: user?.national_id === "undefined" ? "" : user?.national_id || "",
      age: user?.age === "undefined" ? "" : user?.age || "",
      bloodgroup: user?.bloodgroup === "undefined" ? "" : user?.bloodgroup || "",
      address: user?.address === "undefined" ? "" : user?.address || "",
      sex: user?.sex === "undefined" ? "" : user?.sex || "",
      profileImage: user?.profileImage === "undefined" ? "" : user?.profileImage || "",
    });
    setImagePreview(user?.profileImage === "undefined" ? "" : user?.profileImage || "");
  }, [user, open]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const base64 = await fileToBase64(file);
      setForm((prev) => ({ ...prev, profileImage: base64 }));
      setImagePreview(base64);
    } else {
      setForm((prev) => ({ ...prev, profileImage: user?.profileImage || "" }));
      setImagePreview(user?.profileImage || "");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/95 p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Edit Patient Details</h2>
            <p className="mt-1 text-sm text-gray-400">Update your profile details and save changes.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="fullname" className="mb-2 block text-gray-200">Full Name</Label>
              <Input
                id="fullname"
                name="fullname"
                value={form.fullname}
                onChange={handleChange}
                required
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="email" className="mb-2 block text-gray-200">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="phone" className="mb-2 block text-gray-200">Phone</Label>
              <Input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="national_id" className="mb-2 block text-gray-200">National ID</Label>
              <Input
                id="national_id"
                name="national_id"
                value={form.national_id || ""}
                onChange={handleChange}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="age" className="mb-2 block text-gray-200">Age</Label>
              <Input
                id="age"
                name="age"
                value={form.age || ""}
                onChange={handleChange}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="sex" className="mb-2 block text-gray-200">Sex</Label>
              <Input
                id="sex"
                name="sex"
                value={form.sex || ""}
                onChange={handleChange}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div>
              <Label htmlFor="bloodgroup" className="mb-2 block text-gray-200">Blood Group</Label>
              <Input
                id="bloodgroup"
                name="bloodgroup"
                value={form.bloodgroup || ""}
                onChange={handleChange}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="address" className="mb-2 block text-gray-200">Address</Label>
              <Input
                id="address"
                name="address"
                value={form.address || ""}
                onChange={handleChange}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="profileImage" className="mb-2 block text-gray-200">Profile Image</Label>
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-white" />
                  )}
                </div>
                <Input
                  id="profileImage"
                  name="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="border-white/10 bg-white/5 text-white file:mr-4 file:rounded-md file:border-0 file:bg-cyan-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
                />
              </div>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}

          <div className="sticky bottom-0 flex justify-end gap-3 border-t border-white/10 bg-slate-950/95 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="border-white/15 bg-transparent text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="min-w-[140px] bg-green-600 text-white hover:bg-green-700"
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

const displayValue = (value?: string) => {
  if (!value || value === "undefined") {
    return "N/A";
  }
  return value;
};

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === "undefined") {
    return "";
  }
  if (profileImage.startsWith("data:image") || profileImage.startsWith("http")) {
    return profileImage;
  }
  return profileImage;
};

const getAccessRequestLabel = (request: AccessRequestRecord) => {
  if (!request.recordIds || request.recordIds.includes("all")) {
    return "All records";
  }

  return `${request.recordIds.length} selected record${request.recordIds.length === 1 ? "" : "s"}`;
};

const PatientProfile = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [requestDurations, setRequestDurations] = useState<Record<string, string>>({});
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestActionId, setRequestActionId] = useState<string | null>(null);
  const [requestsError, setRequestsError] = useState("");

  const fetchAccessRequests = useCallback(async (patientId: string) => {
    try {
      setRequestsLoading(true);
      setRequestsError("");
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl(`/records/access/request?patientId=${encodeURIComponent(patientId)}&status=PENDING`), {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const data = await res.json();
      if (res.ok) {
        const requests = Array.isArray(data) ? data : [];
        setAccessRequests(requests);
        setRequestDurations(
          requests.reduce<Record<string, string>>((acc, request) => {
            acc[request.requestId] = String(request.durationHours ?? 1);
            return acc;
          }, {})
        );
      } else {
        setAccessRequests([]);
        setRequestDurations({});
        setRequestsError(data.error || data.message || "Failed to load access requests");
      }
    } catch (requestError) {
      console.error("Failed to fetch access requests:", requestError);
      setAccessRequests([]);
      setRequestDurations({});
      setRequestsError("Error loading access requests");
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  const fetchPatientInfo = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const res = await fetch(apiUrl("/patient/getinformation"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setPatient(data.user);
        if (data.user._id) {
          await fetchAccessRequests(String(data.user._id));
        }
      } else {
        setError(data.message || "Failed to load patient profile");
      }
    } catch (fetchError) {
      console.error("Failed to fetch patient profile:", fetchError);
      setError("Error fetching patient profile");
    } finally {
      setLoading(false);
    }
  }, [fetchAccessRequests]);

  useEffect(() => {
    fetchPatientInfo();
  }, [fetchPatientInfo]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleSave = async (form: PatientUser) => {
    setEditLoading(true);
    setEditError("");

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl("/patient/updatepatientprofile"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setEditOpen(false);
        setPatient(data.user);
        await fetchPatientInfo();
        toast({
          title: "Profile Updated",
          description: "Your profile has been updated successfully.",
        });
      } else {
        setEditError(data.message || "Failed to update patient profile");
      }
    } catch (saveError) {
      console.error("Failed to update patient profile:", saveError);
      setEditError("Error updating patient profile");
    } finally {
      setEditLoading(false);
    }
  };

  const refreshRequests = async () => {
    if (!patient?._id) return;
    await fetchAccessRequests(String(patient._id));
  };

  const approveRequest = async (requestId: string, durationHours: number) => {
    try {
      setRequestActionId(requestId);
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/approve`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ durationHours }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to approve request");
      }

      toast({
        title: "Access granted",
        description: "The doctor can now read the requested records.",
      });
      await refreshRequests();
    } catch (approveError) {
      console.error("Failed to approve request:", approveError);
      setRequestsError("Failed to approve request");
    } finally {
      setRequestActionId(null);
    }
  };

  const rejectRequest = async (requestId: string) => {
    try {
      setRequestActionId(requestId);
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/reject`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to reject request");
      }

      toast({
        title: "Access rejected",
        description: "The request was removed from the pending list.",
      });
      await refreshRequests();
    } catch (rejectError) {
      console.error("Failed to reject request:", rejectError);
      setRequestsError("Failed to reject request");
    } finally {
      setRequestActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-4 sm:p-6 lg:p-8">
      <Card className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-2xl backdrop-blur-lg">
        <CardHeader className="border-b border-white/10 bg-black/50 p-6 text-white">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl font-bold tracking-tight">Patient Dashboard</CardTitle>
                <p className="mt-1 text-sm text-gray-400">View and edit your personal healthcare profile.</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => {
                  setEditError("");
                  setEditOpen(true);
                }}
                className="bg-green-600 text-white hover:bg-green-700"
                disabled={!patient || loading}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit Details
              </Button>
              <Button
                onClick={handleLogout}
                className="bg-gray-600 text-white hover:bg-gray-700"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 md:p-8 text-white">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-14 w-14 animate-spin rounded-full border-b-2 border-t-2 border-cyan-400"></div>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
              {error}
            </div>
          ) : patient ? (
            <div className="space-y-8">
              <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 shadow-xl">
                    {getProfileImageUrl(patient.profileImage) ? (
                      <img
                        src={getProfileImageUrl(patient.profileImage)}
                        alt={patient.fullname}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-12 w-12 text-white" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{patient.fullname}</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge className="border-0 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/20">
                        {displayValue(patient.role)}
                      </Badge>
                      <Badge className="border-0 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20">
                        Active
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-gray-400">National ID</p>
                    <p className="mt-1 text-lg font-semibold">{displayValue(patient.national_id)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-gray-400">Age</p>
                    <p className="mt-1 text-lg font-semibold">{displayValue(patient.age)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-gray-400">Blood Group</p>
                    <p className="mt-1 flex items-center gap-2 text-lg font-semibold">
                      <Heart className="h-4 w-4 text-red-400" />
                      {displayValue(patient.bloodgroup)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm text-gray-400">Sex</p>
                    <p className="mt-1 text-lg font-semibold">{displayValue(patient.sex)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-xl font-semibold">Contact Details</h3>

                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <Mail className="mt-1 h-5 w-5 text-cyan-300" />
                  <div>
                    <p className="text-sm text-gray-400">Email</p>
                    <p className="font-medium">{displayValue(patient.email)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <Phone className="mt-1 h-5 w-5 text-cyan-300" />
                  <div>
                    <p className="text-sm text-gray-400">Phone</p>
                    <p className="font-medium">{displayValue(patient.phone)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <MapPin className="mt-1 h-5 w-5 text-cyan-300" />
                  <div>
                    <p className="text-sm text-gray-400">Address</p>
                    <p className="font-medium">{displayValue(patient.address)}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-cyan-500/30 bg-cyan-500/5 p-4 text-sm text-cyan-100">
                  Keep these details up to date so doctors can identify you correctly and contact you when needed.
                </div>
              </div>
              </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-semibold text-white">Doctor Access Requests</h3>
                  <p className="mt-1 text-sm text-gray-400">Approve a request to let a doctor read the reports stored for your care.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={refreshRequests}
                  className="border-white/15 bg-transparent text-white hover:bg-white/10"
                  disabled={!patient?._id || requestsLoading}
                >
                  Refresh
                </Button>
              </div>

              {requestsError ? (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {requestsError}
                </div>
              ) : null}

              {requestsLoading ? (
                <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-sm text-gray-300">
                  Loading requests...
                </div>
              ) : accessRequests.length > 0 ? (
                <div className="space-y-4">
                  {accessRequests.map((request) => (
                    <div key={request.requestId} className="rounded-2xl border border-white/10 bg-black/20 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h4 className="text-lg font-semibold text-white">Read request</h4>
                            <Badge className="border-0 bg-yellow-500/20 text-yellow-200 hover:bg-yellow-500/20">
                              {request.status}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm text-gray-300">Doctor ID: {request.doctorId}</p>
                          <p className="mt-1 text-sm text-gray-300">Scope: {getAccessRequestLabel(request)}</p>
                          <div className="mt-3 flex items-center gap-3">
                            <Label htmlFor={`duration-${request.requestId}`} className="text-sm text-gray-300">
                              Duration (hours)
                            </Label>
                            <Input
                              id={`duration-${request.requestId}`}
                              type="number"
                              min="1"
                              value={requestDurations[request.requestId] ?? String(request.durationHours)}
                              onChange={(event) =>
                                setRequestDurations((previous) => ({
                                  ...previous,
                                  [request.requestId]: event.target.value,
                                }))
                              }
                              className="w-28 border-white/10 bg-white/5 text-white"
                            />
                          </div>
                          <p className="mt-1 text-xs text-gray-400">
                            Default requested duration: {request.durationHours} hour{request.durationHours === 1 ? "" : "s"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Requested: {request.createdAt ? new Date(request.createdAt).toLocaleString() : "N/A"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            onClick={() => approveRequest(request.requestId, Number(requestDurations[request.requestId] || request.durationHours || 1))}
                            disabled={requestActionId === request.requestId}
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            {requestActionId === request.requestId ? "Granting..." : "Grant Access"}
                          </Button>
                          <Button
                            type="button"
                            onClick={() => rejectRequest(request.requestId)}
                            disabled={requestActionId === request.requestId}
                            variant="outline"
                            className="border-white/15 bg-transparent text-white hover:bg-white/10"
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-gray-400">
                  No pending access requests.
                </div>
              )}
            </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <EditDetailsModal
        open={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditError("");
        }}
        user={patient}
        loading={editLoading}
        error={editError}
        onSave={handleSave}
      />
    </div>
  );
};

export default PatientProfile;


