import React, { useState, useEffect } from 'react';
import { Download, Eye, FileCheck, UserPlus, Clock, MapPin, Loader2 } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, LineChart, Line 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { Card, SectionTitle } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { toast } from 'sonner';
import api from '../services/api';

const shortenDepartmentLabel = (name: string) => {
  if (!name) return "";
  const n = name.toLowerCase();
  if (n.includes("agricult")) return "Agriculture";
  if (n.includes("financ")) return "Finance";
  if (n.includes("women")) return "Women";
  if (n.includes("hous")) return "Housing";
  if (n.includes("health")) return "Health";
  if (n.includes("educat")) return "Education";
  if (n.includes("industr")) return "Industry";
  
  let clean = name.replace(/^(Dept\.\s+of\s+|Department\s+of\s+)/i, "");
  if (clean.length > 12) {
    return clean.split(" ")[0];
  }
  return clean;
};

export const AnalyticsDashboardPage = () => {
  const { navigate } = useAuth();
  const [days, setDays] = useState("30");
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async (filterDays: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/analytics?days=${filterDays}`);
      if (res.data && res.data.success) {
        setAnalyticsData(res.data.data);
      }
    } catch (e) {
      console.warn("Failed to fetch system analytics data", e);
      toast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(days);
  }, [days]);

  const handleExport = async () => {
    if (!analyticsData) {
      toast.error("No analytics data to export");
      return;
    }
    const headers = ["Metric", "Value", "Trend"];
    const rows = [
      ["Total Policy Views", analyticsData.summary?.views?.toLocaleString() || "0", "Cumulative views"],
      ["New Registrations", analyticsData.summary?.registrations?.toLocaleString() || "0", `Last ${days} days`],
      ["Avg. Resolution Time", analyticsData.summary?.avgResolutionTime ? `${analyticsData.summary.avgResolutionTime} days` : "0 days", "Avg processing duration"]
    ];

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    const escapeCSV = (str: any) => {
      const val = str === null || str === undefined ? "" : String(str);
      const formatted = val.replace(/"/g, '""');
      return `"${formatted}"`;
    };

    csvContent += headers.map(escapeCSV).join(",") + "\n";
    rows.forEach(row => {
      csvContent += row.map(escapeCSV).join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `analytics_summary_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    try {
      await api.post('/notifications', {
        type: 'system',
        title: 'Export Completed',
        message: 'Analytics data summary exported successfully.',
        priority: 'low'
      });
    } catch (e) {
      console.warn("Failed to create export notification in DB", e);
    }

    toast.success("Analytics summary exported successfully.");
  };

  const getTrendText = () => {
    if (days === "30") return "Last 30 days";
    if (days === "90") return "Last 90 days";
    if (days === "180") return "Last 6 months";
    return "Last year";
  };

  const getViewsTrendsSubtitle = () => {
    if (days === "30") return "Daily views over the last 30 days";
    if (days === "90") return "Daily views over the last 90 days";
    if (days === "180") return "Monthly views over the last 6 months";
    return "Monthly views over the last 12 months";
  };

  const getMonthlyTrendsSubtitle = () => {
    if (days === "30") return "Weekly publication trends";
    return "Monthly publication trends";
  };

  const stats = [
    { label: "Total Policy Views", value: analyticsData?.summary?.views?.toLocaleString() || "0", icon: Eye, trend: "Cumulative views", trendUp: true, color: "green" as const },
    { label: "New Registrations", value: analyticsData?.summary?.registrations?.toLocaleString() || "0", icon: UserPlus, trend: getTrendText(), trendUp: true, color: "blue" as const },
    { label: "Avg. Resolution Time", value: analyticsData?.summary?.avgResolutionTime ? `${analyticsData.summary.avgResolutionTime} days` : "0 days", icon: Clock, trend: "Avg processing duration", trendUp: true, color: "purple" as const },
  ];

  const viewsTrendsData = analyticsData?.charts?.viewsTrends || [];

  const categoryData = (analyticsData?.charts?.categoryDistribution || []).map((c: any) => ({
    name: c.name,
    value: Number(c.pct || c.value || 0),
    color: c.color || "#2F6F5E"
  }));

  const deptPerformanceData = (analyticsData?.charts?.departmentPerformance || []).map((item: any) => ({
    ...item,
    dept: shortenDepartmentLabel(item.dept)
  }));

  const monthlyTrendsData = analyticsData?.charts?.monthlyTrends || [];

  const topStatesData = (analyticsData?.charts?.topStates || []).map((s: any) => ({
    state: s.state,
    usersCount: s.usersCount || 0,
    pct: s.pct || 0
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Analytics Dashboard</h2>
          <p className="text-sm text-[#6B8C82]">Comprehensive policy and scheme performance metrics</p>
        </div>
        <div className="flex gap-2">
          <Select 
            value={days}
            onChange={setDays}
            options={[
              {value:"30", label:"Last 30 Days"}, 
              {value:"90", label:"Last 90 Days"}, 
              {value:"180", label:"Last 6 Months"},
              {value:"365", label:"Last Year"}
            ]} 
          />
          <Btn variant="primary" size="md" icon={Download} onClick={handleExport} disabled={loading}>Export</Btn>
        </div>
      </div>

      {loading ? (
        <div className="p-20 text-center flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-[#2F6F5E]" size={28} />
          <span className="text-xs text-[#6B8C82]">Aggregating latest MongoDB records...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.map(s => <StatCard key={s.label} {...s} />)}
          </div>

          {/* Large Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="p-5 lg:col-span-2">
              <SectionTitle title="Policy & Scheme Views Trends" subtitle={getViewsTrendsSubtitle()} />
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={viewsTrendsData}>
                  <defs>
                    <linearGradient id="aGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2F6F5E" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2F6F5E" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="aGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4A373" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#D4A373" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.08)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid rgba(47,111,94,0.15)", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="policyViews" stroke="#2F6F5E" strokeWidth={2.5} fill="url(#aGreen)" name="Policy Views" />
                  <Area type="monotone" dataKey="schemeViews" stroke="#D4A373" strokeWidth={2.5} fill="url(#aGold)" name="Scheme Views" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <SectionTitle title="Policy by Category" />
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" outerRadius={80} innerRadius={45} dataKey="value" paddingAngle={2}>
                    {categoryData.map((c: any, i: number) => <Cell key={i} fill={c.color || "#2F6F5E"} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "10px", fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-1">
                {categoryData.map((c: any) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color || "#2F6F5E" }} />
                      <span className="text-[#6B8C82]">{c.name}</span>
                    </div>
                    <span className="font-bold text-[#1C3530]">{c.value}%</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <SectionTitle title="Department-wise Performance" subtitle="Policies published per department" />
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptPerformanceData} barSize={18} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.08)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="dept" type="category" width={70} tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", fontSize: 11 }} />
                  <Bar dataKey="policies" fill="#2F6F5E" radius={[0,4,4,0]} name="Policies" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <SectionTitle title="Monthly Trends" subtitle={getMonthlyTrendsSubtitle()} />
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.08)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="policies" stroke="#2F6F5E" strokeWidth={2.5} dot={{ fill: "#2F6F5E", r: 3 }} name="Policies" />
                  <Line type="monotone" dataKey="schemes" stroke="#D4A373" strokeWidth={2.5} dot={{ fill: "#D4A373", r: 3 }} name="Schemes" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Geographic */}
          {topStatesData.length > 0 && (
            <Card className="p-5">
              <SectionTitle title="Top States by Users" />
              <div className="space-y-3">
                {topStatesData.map((s: any) => (
                  <div key={s.state} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                      <MapPin size={14} className="text-[#2F6F5E]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-[#1C3530]">{s.state}</span>
                        <span className="text-xs text-[#6B8C82]">{s.usersCount} users</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-[#E7F3EF] rounded-full h-2 overflow-hidden">
                          <div className="h-full bg-[#2F6F5E] rounded-full transition-all" style={{ width: `${s.pct}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-[#2F6F5E] w-8">{s.pct}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};