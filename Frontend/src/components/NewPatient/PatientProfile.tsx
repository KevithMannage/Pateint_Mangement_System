// import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
// import { useNavigate } from "react-router-dom";
// import { Badge } from "../../components/ui/badge";
// import { Button } from "../../components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
// import { Input } from "../../components/ui/input";
// import { Label } from "../../components/ui/label";
// import {
//   Edit,
//   Heart,
//   LogOut,
//   Mail,
//   MapPin,
//   Phone,
//   User,
//   X,
// } from "lucide-react";
// import { useToast } from "../../hooks/use-toast";
// import { apiUrl } from "../../lib/api";

// interface PatientUser {
//   _id?: string;
//   fullname: string;
//   email: string;
//   phone: string;
//   role?: string;
//   national_id?: string;
//   age?: string;
//   bloodgroup?: string;
//   address?: string;
//   sex?: string;
//   profileImage?: string;
// }

// interface AccessRequestRecord {
//   requestId: string;
//   patientId: string;
//   doctorId: string;
//   recordIds?: string[];
//   durationHours: number;
//   reason?: string;
//   status: "PENDING" | "APPROVED" | "REJECTED";
//   createdAt?: string;
//   reviewedAt?: string;
// }

// interface EditDetailsModalProps {
//   open: boolean;
//   onClose: () => void;
//   user: PatientUser | null;
//   loading: boolean;
//   error: string;
//   onSave: (form: PatientUser) => Promise<void>;
// }

// function EditDetailsModal({
//   open,
//   onClose,
//   user,
//   loading,
//   error,
//   onSave,
// }: EditDetailsModalProps) {
//   const [form, setForm] = useState<PatientUser>({
//     fullname: "",
//     email: "",
//     phone: "",
//     national_id: "",
//     age: "",
//     bloodgroup: "",
//     address: "",
//     sex: "",
//   });
//   const [imagePreview, setImagePreview] = useState("");

//   useEffect(() => {
//     setForm({
//       fullname: user?.fullname || "",
//       email: user?.email || "",
//       phone: user?.phone || "",
//       national_id: user?.national_id === "undefined" ? "" : user?.national_id || "",
//       age: user?.age === "undefined" ? "" : user?.age || "",
//       bloodgroup: user?.bloodgroup === "undefined" ? "" : user?.bloodgroup || "",
//       address: user?.address === "undefined" ? "" : user?.address || "",
//       sex: user?.sex === "undefined" ? "" : user?.sex || "",
//       profileImage: user?.profileImage === "undefined" ? "" : user?.profileImage || "",
//     });
//     setImagePreview(user?.profileImage === "undefined" ? "" : user?.profileImage || "");
//   }, [user, open]);

//   const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
//     setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
//   };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     await onSave(form);
//   };

//   const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0] || null;
//     if (file) {
//       const base64 = await fileToBase64(file);
//       setForm((prev) => ({ ...prev, profileImage: base64 }));
//       setImagePreview(base64);
//     } else {
//       setForm((prev) => ({ ...prev, profileImage: user?.profileImage || "" }));
//       setImagePreview(user?.profileImage || "");
//     }
//   };

//   if (!open) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
//       <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/95 p-6 shadow-2xl">
//         <div className="mb-6 flex items-start justify-between gap-4">
//           <div>
//             <h2 className="text-2xl font-bold text-white">Edit Patient Details</h2>
//             <p className="mt-1 text-sm text-gray-400">Update your profile details and save changes.</p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
//             aria-label="Close"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//             <div>
//               <Label htmlFor="fullname" className="mb-2 block text-gray-200">Full Name</Label>
//               <Input
//                 id="fullname"
//                 name="fullname"
//                 value={form.fullname}
//                 onChange={handleChange}
//                 required
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="email" className="mb-2 block text-gray-200">Email</Label>
//               <Input
//                 id="email"
//                 name="email"
//                 type="email"
//                 value={form.email}
//                 onChange={handleChange}
//                 required
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="phone" className="mb-2 block text-gray-200">Phone</Label>
//               <Input
//                 id="phone"
//                 name="phone"
//                 value={form.phone}
//                 onChange={handleChange}
//                 required
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="national_id" className="mb-2 block text-gray-200">National ID</Label>
//               <Input
//                 id="national_id"
//                 name="national_id"
//                 value={form.national_id || ""}
//                 onChange={handleChange}
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="age" className="mb-2 block text-gray-200">Age</Label>
//               <Input
//                 id="age"
//                 name="age"
//                 value={form.age || ""}
//                 onChange={handleChange}
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="sex" className="mb-2 block text-gray-200">Sex</Label>
//               <Input
//                 id="sex"
//                 name="sex"
//                 value={form.sex || ""}
//                 onChange={handleChange}
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div>
//               <Label htmlFor="bloodgroup" className="mb-2 block text-gray-200">Blood Group</Label>
//               <Input
//                 id="bloodgroup"
//                 name="bloodgroup"
//                 value={form.bloodgroup || ""}
//                 onChange={handleChange}
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div className="md:col-span-2">
//               <Label htmlFor="address" className="mb-2 block text-gray-200">Address</Label>
//               <Input
//                 id="address"
//                 name="address"
//                 value={form.address || ""}
//                 onChange={handleChange}
//                 className="border-white/10 bg-white/5 text-white"
//               />
//             </div>
//             <div className="md:col-span-2">
//               <Label htmlFor="profileImage" className="mb-2 block text-gray-200">Profile Image</Label>
//               <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
//                 <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600">
//                   {imagePreview ? (
//                     <img
//                       src={imagePreview}
//                       alt="Profile preview"
//                       className="h-full w-full object-cover"
//                     />
//                   ) : (
//                     <User className="h-7 w-7 text-white" />
//                   )}
//                 </div>
//                 <Input
//                   id="profileImage"
//                   name="profileImage"
//                   type="file"
//                   accept="image/*"
//                   onChange={handleImageChange}
//                   className="border-white/10 bg-white/5 text-white file:mr-4 file:rounded-md file:border-0 file:bg-cyan-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
//                 />
//               </div>
//             </div>
//           </div>

//           {error ? (
//             <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
//               {error}
//             </div>
//           ) : null}

//           <div className="sticky bottom-0 flex justify-end gap-3 border-t border-white/10 bg-slate-950/95 pt-4">
//             <Button
//               type="button"
//               onClick={onClose}
//               variant="outline"
//               className="border-white/15 bg-transparent text-white hover:bg-white/10"
//             >
//               Cancel
//             </Button>
//             <Button
//               type="submit"
//               disabled={loading}
//               className="min-w-[140px] bg-green-600 text-white hover:bg-green-700"
//             >
//               {loading ? "Saving..." : "Save Changes"}
//             </Button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// const displayValue = (value?: string) => {
//   if (!value || value === "undefined") {
//     return "N/A";
//   }
//   return value;
// };

// const fileToBase64 = (file: File) =>
//   new Promise<string>((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(String(reader.result || ""));
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });

// const getProfileImageUrl = (profileImage?: string) => {
//   if (!profileImage || profileImage === "undefined") {
//     return "";
//   }
//   if (profileImage.startsWith("data:image") || profileImage.startsWith("http")) {
//     return profileImage;
//   }
//   return profileImage;
// };

// const getAccessRequestLabel = (request: AccessRequestRecord) => {
//   if (!request.recordIds || request.recordIds.includes("all")) {
//     return "All records";
//   }

//   return `${request.recordIds.length} selected record${request.recordIds.length === 1 ? "" : "s"}`;
// };

// const PatientProfile = () => {
//   const { toast } = useToast();
//   const navigate = useNavigate();
//   const [patient, setPatient] = useState<PatientUser | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [editOpen, setEditOpen] = useState(false);
//   const [editLoading, setEditLoading] = useState(false);
//   const [editError, setEditError] = useState("");
//   const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
//   const [requestDurations, setRequestDurations] = useState<Record<string, string>>({});
//   const [requestsLoading, setRequestsLoading] = useState(false);
//   const [requestActionId, setRequestActionId] = useState<string | null>(null);
//   const [requestsError, setRequestsError] = useState("");

//   const fetchAccessRequests = useCallback(async (patientId: string) => {
//     try {
//       setRequestsLoading(true);
//       setRequestsError("");
//       const token = localStorage.getItem("accessToken");
//       const res = await fetch(apiUrl(`/records/access/request?patientId=${encodeURIComponent(patientId)}&status=PENDING`), {
//         headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//       });

//       const data = await res.json();
//       if (res.ok) {
//         const requests = Array.isArray(data) ? data : [];
//         setAccessRequests(requests);
//         setRequestDurations(
//           requests.reduce<Record<string, string>>((acc, request) => {
//             acc[request.requestId] = String(request.durationHours ?? 1);
//             return acc;
//           }, {})
//         );
//       } else {
//         setAccessRequests([]);
//         setRequestDurations({});
//         setRequestsError(data.error || data.message || "Failed to load access requests");
//       }
//     } catch (requestError) {
//       console.error("Failed to fetch access requests:", requestError);
//       setAccessRequests([]);
//       setRequestDurations({});
//       setRequestsError("Error loading access requests");
//     } finally {
//       setRequestsLoading(false);
//     }
//   }, []);

//   const fetchPatientInfo = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");
//       const token = localStorage.getItem("accessToken");

//       if (!token) {
//         setError("No access token found. Please login again.");
//         return;
//       }

//       const res = await fetch(apiUrl("/patient/getinformation"), {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const data = await res.json();

//       if (res.ok && data.user) {
//         setPatient(data.user);
//         if (data.user._id) {
//           await fetchAccessRequests(String(data.user._id));
//         }
//       } else {
//         setError(data.message || "Failed to load patient profile");
//       }
//     } catch (fetchError) {
//       console.error("Failed to fetch patient profile:", fetchError);
//       setError("Error fetching patient profile");
//     } finally {
//       setLoading(false);
//     }
//   }, [fetchAccessRequests]);

//   useEffect(() => {
//     fetchPatientInfo();
//   }, [fetchPatientInfo]);

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   const handleSave = async (form: PatientUser) => {
//     setEditLoading(true);
//     setEditError("");

//     try {
//       const token = localStorage.getItem("accessToken");
//       const res = await fetch(apiUrl("/patient/updatepatientprofile"), {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(form),
//       });

//       const data = await res.json();

//       if (res.ok && data.success) {
//         setEditOpen(false);
//         setPatient(data.user);
//         await fetchPatientInfo();
//         toast({
//           title: "Profile Updated",
//           description: "Your profile has been updated successfully.",
//         });
//       } else {
//         setEditError(data.message || "Failed to update patient profile");
//       }
//     } catch (saveError) {
//       console.error("Failed to update patient profile:", saveError);
//       setEditError("Error updating patient profile");
//     } finally {
//       setEditLoading(false);
//     }
//   };

//   const refreshRequests = async () => {
//     if (!patient?._id) return;
//     await fetchAccessRequests(String(patient._id));
//   };

//   const approveRequest = async (requestId: string, durationHours: number) => {
//     try {
//       setRequestActionId(requestId);
//       const token = localStorage.getItem("accessToken");
//       const res = await fetch(apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/approve`), {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//         body: JSON.stringify({ durationHours }),
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.error || data.message || "Failed to approve request");
//       }

//       toast({
//         title: "Access granted",
//         description: "The doctor can now read the requested records.",
//       });
//       await refreshRequests();
//     } catch (approveError) {
//       console.error("Failed to approve request:", approveError);
//       setRequestsError("Failed to approve request");
//     } finally {
//       setRequestActionId(null);
//     }
//   };

//   const rejectRequest = async (requestId: string) => {
//     try {
//       setRequestActionId(requestId);
//       const token = localStorage.getItem("accessToken");
//       const res = await fetch(apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/reject`), {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.error || data.message || "Failed to reject request");
//       }

//       toast({
//         title: "Access rejected",
//         description: "The request was removed from the pending list.",
//       });
//       await refreshRequests();
//     } catch (rejectError) {
//       console.error("Failed to reject request:", rejectError);
//       setRequestsError("Failed to reject request");
//     } finally {
//       setRequestActionId(null);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-4 sm:p-6 lg:p-8">
//       <Card className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-2xl backdrop-blur-lg">
//         <CardHeader className="border-b border-white/10 bg-black/50 p-6 text-white">
//           <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//             <div className="flex items-center gap-4">
//               <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg">
//                 <User className="h-8 w-8 text-white" />
//               </div>
//               <div>
//                 <CardTitle className="text-3xl font-bold tracking-tight">Patient Dashboard</CardTitle>
//                 <p className="mt-1 text-sm text-gray-400">View and edit your personal healthcare profile.</p>
//               </div>
//             </div>

//             <div className="flex flex-wrap gap-3">
//               <Button
//                 onClick={() => {
//                   setEditError("");
//                   setEditOpen(true);
//                 }}
//                 className="bg-green-600 text-white hover:bg-green-700"
//                 disabled={!patient || loading}
//               >
//                 <Edit className="mr-2 h-4 w-4" />
//                 Edit Details
//               </Button>
//               <Button
//                 onClick={handleLogout}
//                 className="bg-gray-600 text-white hover:bg-gray-700"
//               >
//                 <LogOut className="mr-2 h-4 w-4" />
//                 Logout
//               </Button>
//             </div>
//           </div>
//         </CardHeader>

//         <CardContent className="p-6 md:p-8 text-white">
//           {loading ? (
//             <div className="flex h-64 items-center justify-center">
//               <div className="h-14 w-14 animate-spin rounded-full border-b-2 border-t-2 border-cyan-400"></div>
//             </div>
//           ) : error ? (
//             <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
//               {error}
//             </div>
//           ) : patient ? (
//             <div className="space-y-8">
//               <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
//               <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
//                 <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
//                   <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 shadow-xl">
//                     {getProfileImageUrl(patient.profileImage) ? (
//                       <img
//                         src={getProfileImageUrl(patient.profileImage)}
//                         alt={patient.fullname}
//                         className="h-full w-full object-cover"
//                       />
//                     ) : (
//                       <User className="h-12 w-12 text-white" />
//                     )}
//                   </div>
//                   <div>
//                     <h2 className="text-2xl font-bold">{patient.fullname}</h2>
//                     <div className="mt-2 flex flex-wrap gap-2">
//                       <Badge className="border-0 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/20">
//                         {displayValue(patient.role)}
//                       </Badge>
//                       <Badge className="border-0 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20">
//                         Active
//                       </Badge>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="grid gap-4 sm:grid-cols-2">
//                   <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
//                     <p className="text-sm text-gray-400">National ID</p>
//                     <p className="mt-1 text-lg font-semibold">{displayValue(patient.national_id)}</p>
//                   </div>
//                   <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
//                     <p className="text-sm text-gray-400">Age</p>
//                     <p className="mt-1 text-lg font-semibold">{displayValue(patient.age)}</p>
//                   </div>
//                   <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
//                     <p className="text-sm text-gray-400">Blood Group</p>
//                     <p className="mt-1 flex items-center gap-2 text-lg font-semibold">
//                       <Heart className="h-4 w-4 text-red-400" />
//                       {displayValue(patient.bloodgroup)}
//                     </p>
//                   </div>
//                   <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
//                     <p className="text-sm text-gray-400">Sex</p>
//                     <p className="mt-1 text-lg font-semibold">{displayValue(patient.sex)}</p>
//                   </div>
//                 </div>
//               </div>

//               <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
//                 <h3 className="text-xl font-semibold">Contact Details</h3>

//                 <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
//                   <Mail className="mt-1 h-5 w-5 text-cyan-300" />
//                   <div>
//                     <p className="text-sm text-gray-400">Email</p>
//                     <p className="font-medium">{displayValue(patient.email)}</p>
//                   </div>
//                 </div>

//                 <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
//                   <Phone className="mt-1 h-5 w-5 text-cyan-300" />
//                   <div>
//                     <p className="text-sm text-gray-400">Phone</p>
//                     <p className="font-medium">{displayValue(patient.phone)}</p>
//                   </div>
//                 </div>

//                 <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
//                   <MapPin className="mt-1 h-5 w-5 text-cyan-300" />
//                   <div>
//                     <p className="text-sm text-gray-400">Address</p>
//                     <p className="font-medium">{displayValue(patient.address)}</p>
//                   </div>
//                 </div>

//                 <div className="rounded-2xl border border-dashed border-cyan-500/30 bg-cyan-500/5 p-4 text-sm text-cyan-100">
//                   Keep these details up to date so doctors can identify you correctly and contact you when needed.
//                 </div>
//               </div>
//               </div>

//             <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
//               <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//                 <div>
//                   <h3 className="text-2xl font-semibold text-white">Doctor Access Requests</h3>
//                   <p className="mt-1 text-sm text-gray-400">Approve a request to let a doctor read the reports stored for your care.</p>
//                 </div>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={refreshRequests}
//                   className="border-white/15 bg-transparent text-white hover:bg-white/10"
//                   disabled={!patient?._id || requestsLoading}
//                 >
//                   Refresh
//                 </Button>
//               </div>

//               {requestsError ? (
//                 <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
//                   {requestsError}
//                 </div>
//               ) : null}

//               {requestsLoading ? (
//                 <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-sm text-gray-300">
//                   Loading requests...
//                 </div>
//               ) : accessRequests.length > 0 ? (
//                 <div className="space-y-4">
//                   {accessRequests.map((request) => (
//                     <div key={request.requestId} className="rounded-2xl border border-white/10 bg-black/20 p-5">
//                       <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
//                         <div>
//                           <div className="flex flex-wrap items-center gap-3">
//                             <h4 className="text-lg font-semibold text-white">Read request</h4>
//                             <Badge className="border-0 bg-yellow-500/20 text-yellow-200 hover:bg-yellow-500/20">
//                               {request.status}
//                             </Badge>
//                           </div>
//                           <p className="mt-2 text-sm text-gray-300">Doctor ID: {request.doctorId}</p>
//                           <p className="mt-1 text-sm text-gray-300">Scope: {getAccessRequestLabel(request)}</p>
//                           <div className="mt-3 flex items-center gap-3">
//                             <Label htmlFor={`duration-${request.requestId}`} className="text-sm text-gray-300">
//                               Duration (hours)
//                             </Label>
//                             <Input
//                               id={`duration-${request.requestId}`}
//                               type="number"
//                               min="1"
//                               value={requestDurations[request.requestId] ?? String(request.durationHours)}
//                               onChange={(event) =>
//                                 setRequestDurations((previous) => ({
//                                   ...previous,
//                                   [request.requestId]: event.target.value,
//                                 }))
//                               }
//                               className="w-28 border-white/10 bg-white/5 text-white"
//                             />
//                           </div>
//                           <p className="mt-1 text-xs text-gray-400">
//                             Default requested duration: {request.durationHours} hour{request.durationHours === 1 ? "" : "s"}
//                           </p>
//                           <p className="mt-1 text-xs text-gray-500">
//                             Requested: {request.createdAt ? new Date(request.createdAt).toLocaleString() : "N/A"}
//                           </p>
//                         </div>

//                         <div className="flex flex-wrap gap-2">
//                           <Button
//                             type="button"
//                             onClick={() => approveRequest(request.requestId, Number(requestDurations[request.requestId] || request.durationHours || 1))}
//                             disabled={requestActionId === request.requestId}
//                             className="bg-emerald-600 text-white hover:bg-emerald-700"
//                           >
//                             {requestActionId === request.requestId ? "Granting..." : "Grant Access"}
//                           </Button>
//                           <Button
//                             type="button"
//                             onClick={() => rejectRequest(request.requestId)}
//                             disabled={requestActionId === request.requestId}
//                             variant="outline"
//                             className="border-white/15 bg-transparent text-white hover:bg-white/10"
//                           >
//                             Reject
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-gray-400">
//                   No pending access requests.
//                 </div>
//               )}
//             </div>
//             </div>
//           ) : null}
//         </CardContent>
//       </Card>

//       <EditDetailsModal
//         open={editOpen}
//         onClose={() => {
//           setEditOpen(false);
//           setEditError("");
//         }}
//         user={patient}
//         loading={editLoading}
//         error={editError}
//         onSave={handleSave}
//       />
//     </div>
//   );
// };

// export default PatientProfile;


import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit3,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Phone,
  User,
  X,
  Save,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { useToast } from "../../hooks/use-toast";
import { apiUrl } from "../../lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
const displayValue = (value?: string) =>
  !value || value === "undefined" ? "—" : value;

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getProfileImageUrl = (profileImage?: string) => {
  if (!profileImage || profileImage === "undefined") return "";
  return profileImage;
};

const getAccessRequestLabel = (request: AccessRequestRecord) => {
  if (!request.recordIds || request.recordIds.includes("all")) return "All records";
  return `${request.recordIds.length} selected record${request.recordIds.length === 1 ? "" : "s"}`;
};

// ─── Edit Modal ───────────────────────────────────────────────────────────────
interface EditDetailsModalProps {
  open: boolean;
  onClose: () => void;
  user: PatientUser | null;
  loading: boolean;
  error: string;
  onSave: (form: PatientUser) => Promise<void>;
}

function EditDetailsModal({ open, onClose, user, loading, error, onSave }: EditDetailsModalProps) {
  const [form, setForm] = useState<PatientUser>({ fullname: "", email: "", phone: "" });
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => { e.preventDefault(); await onSave(form); };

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

  const fields = [
    { name: "fullname", label: "Full Name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "phone", label: "Phone", type: "text", required: true },
    { name: "national_id", label: "National ID", type: "text" },
    { name: "age", label: "Age", type: "text" },
    { name: "sex", label: "Sex", type: "text" },
    { name: "bloodgroup", label: "Blood Group", type: "text" },
    { name: "address", label: "Address", type: "text", wide: true },
  ];

  if (!open) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(2,6,23,0.88)", backdropFilter: "blur(14px)" }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: "spring", damping: 26, stiffness: 320 }}
          className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl"
          style={{
            background: "linear-gradient(135deg, #060d1f 0%, #0c1535 60%, #060d1f 100%)",
            border: "1px solid rgba(6,182,212,0.18)",
            boxShadow: "0 0 50px rgba(6,182,212,0.08), 0 20px 48px rgba(0,0,0,0.5)",
          }}
        >
          {/* Header */}
          <div
            className="sticky top-0 z-10 flex items-center justify-between px-7 py-5"
            style={{ background: "rgba(6,13,31,0.96)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(6,182,212,0.12)" }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0891b2, #06b6d4)" }}>
                <Edit3 size={14} className="text-white" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Edit Profile</h2>
                <p className="text-xs text-gray-500">Update your personal details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white transition-colors"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-7">
            {/* Photo */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-500 mb-3">Profile Photo</p>
              <div className="flex items-center gap-4">
                <div
                  className="w-18 h-18 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                  style={{ width: 72, height: 72, background: "linear-gradient(135deg, #0891b2, #06b6d4, #6366f1)" }}
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User size={28} className="text-white/80" />
                  )}
                </div>
                <div>
                  <label
                    className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                    style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)" }}
                  >
                    Choose photo
                    <input name="profileImage" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  <p className="text-xs text-gray-600 mt-1.5">PNG, JPG up to 5MB</p>
                </div>
              </div>
            </div>

            {/* Fields */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-500 mb-3">Personal Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {fields.map((f) => (
                  <div key={f.name} className={(f as any).wide ? "md:col-span-2" : ""}>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wide">{f.label}</label>
                    <input
                      name={f.name} type={f.type}
                      value={(form as any)[f.name] || ""}
                      onChange={handleChange}
                      required={f.required}
                      className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none transition-all focus:ring-1 focus:ring-cyan-500"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-red-300" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <AlertCircle size={14} className="flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors" style={{ background: "rgba(255,255,255,0.04)" }}>
                Cancel
              </button>
              <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50" style={{ background: "linear-gradient(135deg, #0891b2, #06b6d4)" }}>
                <Save size={13} />
                {loading ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Info Row ─────────────────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value, accent = "#06b6d4" }: {
  icon: any; label: string; value: string; accent?: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl px-4 py-3.5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${accent}12` }}>
        <Icon size={14} style={{ color: accent }} />
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: accent + "99" }}>{label}</p>
        <p className="text-sm font-medium text-gray-200 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

// ─── Stat Pill ────────────────────────────────────────────────────────────────
function StatPill({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl px-5 py-4 text-center" style={{ background: `${accent}0a`, border: `1px solid ${accent}20` }}>
      <p className="text-xl font-bold" style={{ color: accent }}>{value}</p>
      <p className="text-[11px] text-gray-500 mt-0.5 uppercase tracking-wide">{label}</p>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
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
        setRequestDurations(requests.reduce<Record<string, string>>((acc, r) => {
          acc[r.requestId] = String(r.durationHours ?? 1); return acc;
        }, {}));
      } else {
        setAccessRequests([]);
        setRequestDurations({});
        setRequestsError(data.error || data.message || "Failed to load access requests");
      }
    } catch (e) {
      setAccessRequests([]); setRequestDurations({});
      setRequestsError("Error loading access requests");
    } finally { setRequestsLoading(false); }
  }, []);

  const fetchPatientInfo = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const token = localStorage.getItem("accessToken");
      if (!token) { setError("No access token found. Please login again."); return; }
      const res = await fetch(apiUrl("/patient/getinformation"), { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok && data.user) {
        setPatient(data.user);
        if (data.user._id) await fetchAccessRequests(String(data.user._id));
      } else setError(data.message || "Failed to load patient profile");
    } catch { setError("Error fetching patient profile"); }
    finally { setLoading(false); }
  }, [fetchAccessRequests]);

  useEffect(() => { fetchPatientInfo(); }, [fetchPatientInfo]);

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const handleSave = async (form: PatientUser) => {
    setEditLoading(true); setEditError("");
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl("/patient/updatepatientprofile"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEditOpen(false); setPatient(data.user); await fetchPatientInfo();
        toast({ title: "Profile Updated", description: "Your profile has been updated successfully." });
      } else setEditError(data.message || "Failed to update patient profile");
    } catch { setEditError("Error updating patient profile"); }
    finally { setEditLoading(false); }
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
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ durationHours }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Failed to approve request");
      toast({ title: "Access granted", description: "The doctor can now read the requested records." });
      await refreshRequests();
    } catch { setRequestsError("Failed to approve request"); }
    finally { setRequestActionId(null); }
  };

  const rejectRequest = async (requestId: string) => {
    try {
      setRequestActionId(requestId);
      const token = localStorage.getItem("accessToken");
      const res = await fetch(apiUrl(`/records/access/request/${encodeURIComponent(requestId)}/reject`), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Failed to reject request");
      toast({ title: "Access rejected", description: "The request was removed from the pending list." });
      await refreshRequests();
    } catch { setRequestsError("Failed to reject request"); }
    finally { setRequestActionId(null); }
  };

  return (
    <div className="min-h-screen relative" style={{ background: "linear-gradient(135deg, #030a18 0%, #060d22 50%, #030a18 100%)" }}>
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/3 w-[500px] h-[500px] rounded-full opacity-[0.035]"
          style={{ background: "radial-gradient(circle, #06b6d4, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] rounded-full opacity-[0.03]"
          style={{ background: "radial-gradient(circle, #6366f1, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">

        {/* ── Page Header ── */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mb-8">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-500 mb-1.5">Patient Portal</p>
          <h1 className="text-3xl font-bold text-white mb-1">
            My Profile
          </h1>
          <p className="text-sm text-gray-500">Manage your personal healthcare information.</p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
            <p className="text-sm text-gray-500">Loading your profile…</p>
          </div>
        ) : error ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl p-5 text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}>
            {error}
          </motion.div>
        ) : patient ? (
          <div className="space-y-5">

            {/* ── Profile Card ── */}
            <motion.div
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
              className="rounded-2xl overflow-hidden"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              {/* Accent stripe */}
              <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, #0891b2, #06b6d4, #6366f1)" }} />

              <div className="p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row gap-8">

                  {/* Avatar */}
                  <div className="flex flex-col items-center gap-3 lg:w-40 flex-shrink-0">
                    <div className="relative">
                      <div className="w-28 h-28 rounded-2xl overflow-hidden" style={{ background: "linear-gradient(135deg, #0891b2, #06b6d4, #6366f1)" }}>
                        {getProfileImageUrl(patient.profileImage) ? (
                          <img src={getProfileImageUrl(patient.profileImage)} alt={patient.fullname} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><User size={40} className="text-white/80" /></div>
                        )}
                      </div>
                      <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "#10b981", border: "2px solid #030a18" }}>
                        <CheckCircle size={12} className="text-white" />
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-wrap justify-center">
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium" style={{ background: "rgba(6,182,212,0.1)", color: "#67e8f9", border: "1px solid rgba(6,182,212,0.2)" }}>
                        {displayValue(patient.role)}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium" style={{ background: "rgba(16,185,129,0.1)", color: "#6ee7b7", border: "1px solid rgba(16,185,129,0.2)" }}>
                        Active
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-white">{patient.fullname}</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{displayValue(patient.email)}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => { setEditError(""); setEditOpen(true); }}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-cyan-300 transition-all hover:text-cyan-200"
                          style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)" }}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-red-300 transition-all hover:text-red-200"
                          style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}
                        >
                          <LogOut size={13} /> Logout
                        </button>
                      </div>
                    </div>

                    {/* Stat pills */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                      <StatPill label="Age" value={displayValue(patient.age)} accent="#06b6d4" />
                      <StatPill label="Blood" value={displayValue(patient.bloodgroup)} accent="#f87171" />
                      <StatPill label="Sex" value={displayValue(patient.sex)} accent="#a78bfa" />
                    </div>

                    {/* Contact rows */}
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <InfoRow icon={Mail} label="Email" value={displayValue(patient.email)} accent="#60a5fa" />
                      <InfoRow icon={Phone} label="Phone" value={displayValue(patient.phone)} accent="#34d399" />
                      <InfoRow icon={MapPin} label="Address" value={displayValue(patient.address)} accent="#f472b6" />
                      <InfoRow icon={Heart} label="National ID" value={displayValue(patient.national_id)} accent="#fbbf24" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* ── Access Requests ── */}
            <motion.div
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.12 }}
              className="rounded-2xl p-6 lg:p-7"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-500 mb-1">Pending Requests</p>
                  <h3 className="text-lg font-semibold text-white">Doctor Access Requests</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Approve or reject requests for your medical records.</p>
                </div>
                <button
                  onClick={refreshRequests}
                  disabled={!patient?._id || requestsLoading}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors disabled:opacity-40"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <RefreshCw size={13} className={requestsLoading ? "animate-spin" : ""} />
                  Refresh
                </button>
              </div>

              {requestsError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-red-300" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}>
                  <AlertCircle size={13} className="flex-shrink-0" /> {requestsError}
                </div>
              )}

              {requestsLoading ? (
                <div className="rounded-xl p-5 text-sm text-gray-500 text-center" style={{ background: "rgba(255,255,255,0.02)" }}>
                  Loading requests…
                </div>
              ) : accessRequests.length > 0 ? (
                <div className="space-y-3">
                  {accessRequests.map((request, index) => (
                    <motion.div
                      key={request.requestId}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.06 * index }}
                      className="rounded-xl p-5"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-5 justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className="text-sm font-semibold text-white">Record Access Request</h4>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: "rgba(251,191,36,0.1)", color: "#fcd34d", border: "1px solid rgba(251,191,36,0.2)" }}>
                              {request.status}
                            </span>
                          </div>
                          <div className="space-y-1 mb-3">
                            <p className="text-xs text-gray-400">
                              <span className="text-gray-600">Doctor ID:</span> {request.doctorId}
                            </p>
                            <p className="text-xs text-gray-400">
                              <span className="text-gray-600">Scope:</span> {getAccessRequestLabel(request)}
                            </p>
                            {request.reason && (
                              <p className="text-xs text-gray-400">
                                <span className="text-gray-600">Reason:</span> {request.reason}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Clock size={12} className="text-gray-500" />
                              <label htmlFor={`dur-${request.requestId}`} className="text-xs text-gray-500">Access duration (hours)</label>
                            </div>
                            <input
                              id={`dur-${request.requestId}`}
                              type="number" min="1"
                              value={requestDurations[request.requestId] ?? String(request.durationHours)}
                              onChange={(e) => setRequestDurations((prev) => ({ ...prev, [request.requestId]: e.target.value }))}
                              className="w-20 px-3 py-1.5 rounded-lg text-xs text-white outline-none focus:ring-1 focus:ring-cyan-500"
                              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                            />
                          </div>
                          {request.createdAt && (
                            <p className="text-[10px] text-gray-600 mt-2">
                              Requested {new Date(request.createdAt).toLocaleString()}
                            </p>
                          )}
                        </div>

                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => approveRequest(request.requestId, Number(requestDurations[request.requestId] || request.durationHours || 1))}
                            disabled={requestActionId === request.requestId}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50"
                            style={{ background: "linear-gradient(135deg, #059669, #10b981)" }}
                          >
                            <ShieldCheck size={13} />
                            {requestActionId === request.requestId ? "Granting…" : "Grant"}
                          </button>
                          <button
                            onClick={() => rejectRequest(request.requestId)}
                            disabled={requestActionId === request.requestId}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-red-300 transition-all hover:text-red-200 disabled:opacity-50"
                            style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}
                          >
                            <ShieldX size={13} />
                            Reject
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl p-6 text-sm text-gray-600 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.07)" }}>
                  No pending access requests at this time.
                </div>
              )}
            </motion.div>

            {/* ── Info tip ── */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}
              className="flex items-start gap-3 rounded-xl px-5 py-4 text-sm"
              style={{ background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.12)" }}
            >
              <ChevronRight size={14} className="text-cyan-600 flex-shrink-0 mt-0.5" />
              <p className="text-cyan-800/80 text-xs" style={{ color: "#a5f3fc99" }}>
                Keep your contact details up to date so doctors can identify you correctly and reach you when needed.
              </p>
            </motion.div>
          </div>
        ) : null}
      </div>

      <EditDetailsModal
        open={editOpen}
        onClose={() => { setEditOpen(false); setEditError(""); }}
        user={patient}
        loading={editLoading}
        error={editError}
        onSave={handleSave}
      />
    </div>
  );
};

export default PatientProfile;