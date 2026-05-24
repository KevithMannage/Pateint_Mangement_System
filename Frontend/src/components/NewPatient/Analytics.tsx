import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, Heart, Droplets, Weight, Ruler, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import DashboardNavbar from "../Patientnavbar";
import { apiUrl } from "../../lib/api";

type PatientParameters = {
  _id?: string;
  weight?: string;
  height?: string;
  blood_sugar?: string;
  cholesterol_level?: string;
  Pressure_level?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
};

type AnalyticsResponse = {
  parameters?: PatientParameters | null;
  parameterHistory?: PatientParameters[];
};

const Analytics = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [parameters, setParameters] = useState<PatientParameters | null>(null);
  const [parameterHistory, setParameterHistory] = useState<PatientParameters[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("accessToken");
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(apiUrl("/patient/getinformation"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          setLoading(false);
          return;
        }
        const data: AnalyticsResponse = await response.json();
        setParameters(data.parameters || null);
        setParameterHistory(data.parameterHistory || []);
      } catch (error) {
        console.error("Failed to fetch patient analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const displayValue = (value?: string, fallback = "N/A") =>
    value && value !== "undefined" ? value : fallback;

  const parseNumericValue = (value?: string) => {
    if (!value || value === "undefined") return null;
    const match = String(value).match(/-?\d+(\.\d+)?/);
    return match ? Number(match[0]) : null;
  };

  const parsePressureValue = (value?: string) => {
    if (!value || value === "undefined") {
      return { systolic: null as number | null, diastolic: null as number | null };
    }

    const matches = String(value).match(/\d+(\.\d+)?/g) || [];
    return {
      systolic: matches[0] ? Number(matches[0]) : null,
      diastolic: matches[1] ? Number(matches[1]) : null,
    };
  };

  const formatChartDate = (value?: string) => {
    if (!value) return "Unknown";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Unknown";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const timelineData = parameterHistory.map((entry) => {
    const pressure = parsePressureValue(entry.Pressure_level);
    return {
      date: formatChartDate(entry.createdAt || entry.updatedAt),
      weight: parseNumericValue(entry.weight),
      height: parseNumericValue(entry.height),
      bloodSugar: parseNumericValue(entry.blood_sugar),
      cholesterol: parseNumericValue(entry.cholesterol_level),
      systolic: pressure.systolic,
      diastolic: pressure.diastolic,
      notes: displayValue(entry.notes, ""),
    };
  });

  const bloodPressureData = timelineData.filter((item) => item.systolic !== null || item.diastolic !== null);
  const cholesterolData = timelineData.filter((item) => item.cholesterol !== null);
  const bloodSugarData = timelineData.filter((item) => item.bloodSugar !== null);
  const weightHeightData = timelineData.filter((item) => item.weight !== null || item.height !== null);

  const bmiData = weightHeightData
    .filter((item) => item.weight !== null && item.height !== null && item.height > 0)
    .map(item => ({
    ...item,
    bmi: Math.round((((item.weight as number) / Math.pow((item.height as number) / 100, 2)) * 10)) / 10
  }));

  const hasChartData = (data: Array<Record<string, unknown>>) => data.length > 0;

  const renderNoData = (label: string) => (
    <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
      No {label.toLowerCase()} history saved yet.
    </div>
  );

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
            <CardTitle className="mt-2 text-3xl font-bold flex items-center gap-3 text-white">
              <TrendingUp className="h-7 w-7 text-cyan-300" />
              Analytics
            </CardTitle>
            <p className="mt-1 text-sm text-slate-300">Track trends in blood pressure, glucose, cholesterol, and physical measurements.</p>
          </div>
        <div className="p-6 sm:p-8">
          {loading ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 text-gray-300">
              <Loader2 className="h-10 w-10 animate-spin text-teal-400" />
              <p className="text-sm tracking-wide">Loading analytics data...</p>
            </div>
          ) : (
          <Tabs defaultValue="pressure" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 bg-gray-800/50 rounded-xl p-1 gap-1 shadow-inner backdrop-blur-sm">
              <TabsTrigger value="pressure" className="py-2.5 px-4 text-sm font-semibold text-gray-300 rounded-lg transition-all duration-200 ease-in-out data-[state=active]:bg-gray-700/70 data-[state=active]:text-teal-300 data-[state=active]:shadow-md data-[state=active]:ring-1 data-[state=active]:ring-gray-600 hover:bg-gray-700/50">Blood Pressure</TabsTrigger>
              <TabsTrigger value="cholesterol" className="py-2.5 px-4 text-sm font-semibold text-gray-300 rounded-lg transition-all duration-200 ease-in-out data-[state=active]:bg-gray-700/70 data-[state=active]:text-teal-300 data-[state=active]:shadow-md data-[state=active]:ring-1 data-[state=active]:ring-gray-600 hover:bg-gray-700/50">Cholesterol</TabsTrigger>
              <TabsTrigger value="sugar" className="py-2.5 px-4 text-sm font-semibold text-gray-300 rounded-lg transition-all duration-200 ease-in-out data-[state=active]:bg-gray-700/70 data-[state=active]:text-teal-300 data-[state=active]:shadow-md data-[state=active]:ring-1 data-[state=active]:ring-gray-600 hover:bg-gray-700/50">Blood Sugar</TabsTrigger>
              <TabsTrigger value="physical" className="py-2.5 px-4 text-sm font-semibold text-gray-300 rounded-lg transition-all duration-200 ease-in-out data-[state=active]:bg-gray-700/70 data-[state=active]:text-teal-300 data-[state=active]:shadow-md data-[state=active]:ring-1 data-[state=active]:ring-gray-600 hover:bg-gray-700/50">Weight & Height</TabsTrigger>
            </TabsList>

            <TabsContent value="pressure" className="space-y-6">
              <div className="flex items-center gap-3">
                <Heart className="h-6 w-6 text-red-400" />
                <h3 className="text-xl font-bold text-gray-100">Blood Pressure Trends</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Current Systolic</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.Pressure_level)}</p>
                    <p className="text-sm text-gray-500">Current reading</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Blood Sugar</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.blood_sugar)}</p>
                    <p className="text-sm text-gray-500">Current reading</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Staff Notes</h4>
                    <p className="text-lg font-extrabold text-green-400">{displayValue(parameters?.notes)}</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg p-4 sm:p-6">
                <CardContent className="p-0">
                  {hasChartData(bloodPressureData) ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={bloodPressureData}>
                        <CartesianGrid strokeDasharray="4 4" stroke="#4b5563" />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <YAxis tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderRadius: '8px', border: '1px solid #4b5563', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                          labelStyle={{ fontWeight: 'bold', color: '#e5e7eb' }}
                          itemStyle={{ color: '#d1d5db' }}
                        />
                        <Line type="monotone" dataKey="systolic" stroke="#34d399" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Systolic" />
                        <Line type="monotone" dataKey="diastolic" stroke="#60a5fa" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Diastolic" />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : renderNoData("Blood Pressure")}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cholesterol" className="space-y-6">
              <div className="flex items-center gap-3">
                <Droplets className="h-6 w-6 text-blue-400" />
                <h3 className="text-xl font-bold text-gray-100">Cholesterol Levels</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Total Cholesterol</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.cholesterol_level)}</p>
                    <p className="text-sm text-gray-500">Current reading</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Pressure</h4>
                    <p className="text-4xl font-extrabold text-orange-400">{displayValue(parameters?.Pressure_level)}</p>
                    <p className="text-sm text-gray-500">Latest update</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Weight</h4>
                    <p className="text-4xl font-extrabold text-green-400">{displayValue(parameters?.weight)}</p>
                    <p className="text-sm text-gray-500">Latest update</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg p-4 sm:p-6">
                <CardContent className="p-0">
                  {hasChartData(cholesterolData) ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={cholesterolData}>
                        <CartesianGrid strokeDasharray="4 4" stroke="#4b5563" />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <YAxis tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderRadius: '8px', border: '1px solid #4b5563', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                          labelStyle={{ fontWeight: 'bold', color: '#e5e7eb' }}
                          itemStyle={{ color: '#d1d5db' }}
                        />
                        <Bar dataKey="cholesterol" fill="#3b82f6" name="Cholesterol" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : renderNoData("Cholesterol")}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sugar" className="space-y-6">
              <div className="flex items-center gap-3">
                <Droplets className="h-6 w-6 text-purple-400" />
                <h3 className="text-xl font-bold text-gray-100">Blood Sugar Levels</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Fasting Glucose</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.blood_sugar)}</p>
                    <p className="text-sm text-gray-500">Current reading</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <h4 className="font-medium text-base text-gray-400 mb-1">Cholesterol</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.cholesterol_level)}</p>
                    <p className="text-sm text-gray-500">Current reading</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg p-4 sm:p-6">
                <CardContent className="p-0">
                  {hasChartData(bloodSugarData) ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={bloodSugarData}>
                        <CartesianGrid strokeDasharray="4 4" stroke="#4b5563" />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <YAxis tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderRadius: '8px', border: '1px solid #4b5563', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                          labelStyle={{ fontWeight: 'bold', color: '#e5e7eb' }}
                          itemStyle={{ color: '#d1d5db' }}
                        />
                        <Line type="monotone" dataKey="bloodSugar" stroke="#9333ea" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Blood Sugar" />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : renderNoData("Blood Sugar")}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="physical" className="space-y-6">
              <div className="flex items-center gap-3">
                <Weight className="h-6 w-6 text-green-400" />
                <h3 className="text-xl font-bold text-gray-100">Physical Measurements</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <Weight className="h-7 w-7 text-green-400 mx-auto mb-2" />
                    <h4 className="font-medium text-base text-gray-400 mb-1">Current Weight</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.weight)}</p>
                    <p className="text-sm text-gray-500">Latest update</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <Ruler className="h-7 w-7 text-blue-400 mx-auto mb-2" />
                    <h4 className="font-medium text-base text-gray-400 mb-1">Height</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.height)}</p>
                    <p className="text-sm text-gray-500">Latest update</p>
                  </CardContent>
                </Card>
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5 text-center">
                    <TrendingUp className="h-7 w-7 text-purple-400 mx-auto mb-2" />
                    <h4 className="font-medium text-base text-gray-400 mb-1">Pressure</h4>
                    <p className="text-4xl font-extrabold text-teal-400">{displayValue(parameters?.Pressure_level)}</p>
                    <p className="text-sm text-green-400 font-semibold">Latest update</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg p-4 sm:p-6">
                  <CardHeader className="p-0 mb-4">
                    <CardTitle className="text-xl font-bold text-gray-100">Weight Trend</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {hasChartData(weightHeightData) ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={weightHeightData}>
                          <CartesianGrid strokeDasharray="4 4" stroke="#4b5563" />
                          <XAxis dataKey="date" tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                          <YAxis tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderRadius: '8px', border: '1px solid #4b5563', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                            labelStyle={{ fontWeight: 'bold', color: '#e5e7eb' }}
                            itemStyle={{ color: '#d1d5db' }}
                          />
                          <Line type="monotone" dataKey="weight" stroke="#34d399" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Weight (kg)" />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : renderNoData("Weight")}
                  </CardContent>
                </Card>

                <Card className="rounded-xl shadow-md border border-gray-700/50 bg-gray-800/30 backdrop-blur-lg p-4 sm:p-6">
                  <CardHeader className="p-0 mb-4">
                    <CardTitle className="text-xl font-bold text-gray-100">BMI Trend</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {hasChartData(bmiData) ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={bmiData}>
                          <CartesianGrid strokeDasharray="4 4" stroke="#4b5563" />
                          <XAxis dataKey="date" tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                          <YAxis tickLine={false} axisLine={false} className="text-sm text-gray-400" />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderRadius: '8px', border: '1px solid #4b5563', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                            labelStyle={{ fontWeight: 'bold', color: '#e5e7eb' }}
                            itemStyle={{ color: '#d1d5db' }}
                          />
                          <Line type="monotone" dataKey="bmi" stroke="#60a5fa" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} name="BMI" />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : renderNoData("BMI")}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default Analytics;


