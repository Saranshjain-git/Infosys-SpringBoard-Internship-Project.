import React, { useEffect, useState } from 'react';
import { Download, Plus, AlertCircle, Eye, Check, FileText, CheckCircle, Clock, Bell, Activity, Layers, ArrowRight } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card, SectionTitle } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { toast } from 'sonner';
import api from '../services/api';

export const GovernmentDashboard = () => {
  const { navigate, user } = useAuth();
  const { policies, schemes, fetchPolicies, fetchSchemes, setSelectedPolicyId, setSelectedSchemeId } = usePolicy();
  
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [reviewTab, setReviewTab] = useState<"policies" | "schemes">("policies");

  useEffect(() => {
    fetchPolicies(true);
    fetchSchemes(true);
  }, []);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoadingActivities(true);
      try {
        const res = await api.get('/auth/activity');
        if (res.data && res.data.success) {
          setActivities(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch activities:", err);
      } finally {
        setLoadingActivities(false);
      }
    };
    
    const fetchNotifications = async () => {
      setLoadingNotifications(true);
      try {
        const res = await api.get('/notifications');
        if (res.data && res.data.success) {
          setNotifications(res.data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      } finally {
        setLoadingNotifications(false);
      }
    };

    fetchActivities();
    fetchNotifications();
  }, []);

  const myPoliciesCount = policies.length;
  const mySchemesCount = schemes.length;

  const pendingCount =
    policies.filter(p => p.status === 'Pending').length +
    schemes.filter(s => s.status === 'Pending').length;

  const approvedCount =
    policies.filter(p => p.status === 'Published' || p.status === 'Approved').length +
    schemes.filter(s => s.status === 'Published' || s.status === 'Open' || s.status === 'Approved').length;

  const rejectedCount =
    policies.filter(p => p.status === 'Rejected').length +
    schemes.filter(s => s.status === 'Rejected').length;

  const draftsCount =
    policies.filter(p => p.status === 'Draft').length +
    schemes.filter(s => s.status === 'Draft').length;

  const stats = [
    { label: "My Policies", value: myPoliciesCount.toString(), icon: FileText, trend: "Created by you", trendUp: true, color: "green" as const, onClick: () => navigate("policy-management") },
    { label: "My Schemes", value: mySchemesCount.toString(), icon: Layers, trend: "Created by you", trendUp: true, color: "gold" as const, onClick: () => navigate("scheme-management") },
    { label: "Pending Approval", value: pendingCount.toString(), icon: AlertCircle, trend: "Awaiting review", trendUp: false, color: "blue" as const },
    { label: "Approved", value: approvedCount.toString(), icon: CheckCircle, trend: "Live & Active", trendUp: true, color: "green" as const },
    { label: "Rejected", value: rejectedCount.toString(), icon: AlertCircle, trend: "Needs revision", trendUp: false, color: "danger" as const },
    { label: "Drafts", value: draftsCount.toString(), icon: Clock, trend: "In progress", trendUp: true, color: "purple" as const }
  ];

  // Helper to get monthly creation trend
  const getMonthlyTrend = (items: any[]) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const trend = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mLabel = `${months[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      
      const count = items.filter(item => {
        if (!item.createdAt) return false;
        const itemDate = new Date(item.createdAt);
        return itemDate.getMonth() === d.getMonth() && itemDate.getFullYear() === d.getFullYear();
      }).length;

      trend.push({ month: mLabel, count });
    }
    return trend;
  };

  const policyTrend = getMonthlyTrend(policies);
  const schemeTrend = getMonthlyTrend(schemes);

  // Policy Approval Status (Pie Chart)
  const getPolicyStatusData = () => {
    const approved = policies.filter(p => p.status === 'Published' || p.status === 'Approved').length;
    const pending = policies.filter(p => p.status === 'Pending').length;
    const rejected = policies.filter(p => p.status === 'Rejected').length;
    const total = approved + pending + rejected || 1;

    return [
      { name: "Approved", value: approved, percentage: Math.round((approved / total) * 100), color: "#2F6F5E" },
      { name: "Pending Review", value: pending, percentage: Math.round((pending / total) * 100), color: "#C4863A" },
      { name: "Rejected", value: rejected, percentage: Math.round((rejected / total) * 100), color: "#E07A5F" }
    ].filter(item => item.value > 0);
  };
  const policyStatusData = getPolicyStatusData();

  // Awaiting review lists
  const policiesAwaiting = policies.filter(p => p.status === "Pending");
  const schemesAwaiting = schemes.filter(s => s.status === "Pending");

  // Recently updated feeds
  const recentlyUpdatedPolicies = [...policies]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())
    .slice(0, 4);

  const recentlyUpdatedSchemes = [...schemes]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())
    .slice(0, 4);

  const handleViewPolicy = (id: string) => {
    setSelectedPolicyId(id);
    localStorage.setItem('detailsSourcePage', 'government-dashboard');
    navigate("policy-details");
  };

  const handleViewScheme = (id: string) => {
    setSelectedSchemeId(id);
    localStorage.setItem('detailsSourcePage', 'government-dashboard');
    navigate("scheme-details");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-left font-sans animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#2F6F5E] via-[#245549] to-[#1C4238] rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white shadow-[0_4px_20px_rgba(47,111,94,0.12)]">
        <div>
          <span className="bg-white/15 text-white/90 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full backdrop-blur-md">
            {user?.department?.ministry || "Ministry of Agriculture"}
          </span>
          <h2 className="text-2xl font-bold mt-2.5">Welcome back, {user?.name}</h2>
          <p className="text-white/70 text-sm mt-1">
            Department of {user?.department?.name || user?.department || "Agriculture"}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Btn variant="gold" size="md" className="flex-1 sm:flex-initial justify-center shadow-md" onClick={() => navigate("policy-management")} icon={Plus}>Create Policy</Btn>
          <Btn size="md" className="flex-1 sm:flex-initial justify-center bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-xl" onClick={() => navigate("scheme-management")} icon={Plus}>Create Scheme</Btn>
        </div>
      </div>

      {/* Structured Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Core Assets */}
        <div className="md:col-span-1 grid grid-cols-1 gap-4">
          <StatCard {...stats[0]} />
          <StatCard {...stats[1]} />
        </div>
        {/* State Breakdown */}
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <StatCard {...stats[2]} />
          <StatCard {...stats[3]} />
          <StatCard {...stats[4]} />
          <StatCard {...stats[5]} />
        </div>
      </div>

      {/* Creation Trends Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <SectionTitle title="Monthly Policy Creation Trend" subtitle="Policies created by you in the last 6 months" />
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={policyTrend}>
              <defs>
                <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2F6F5E" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2F6F5E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.06)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid rgba(47,111,94,0.15)", fontSize: 11 }} />
              <Area type="monotone" dataKey="count" stroke="#2F6F5E" strokeWidth={2} fill="url(#gGreen)" name="Policies" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <SectionTitle title="Monthly Scheme Creation Trend" subtitle="Schemes created by you in the last 6 months" />
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={schemeTrend}>
              <defs>
                <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4A373" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#D4A373" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.06)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid rgba(47,111,94,0.15)", fontSize: 11 }} />
              <Area type="monotone" dataKey="count" stroke="#D4A373" strokeWidth={2} fill="url(#gGold)" name="Schemes" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Status & Notifications Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-5 lg:col-span-1 flex flex-col justify-between">
          <div>
            <SectionTitle title="Policy Approval Status" subtitle="State distribution of your policies" />
            {policyStatusData.length === 0 ? (
              <div className="h-[140px] flex items-center justify-center text-xs text-[#6B8C82] italic">
                No policies available
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={130}>
                  <PieChart>
                    <Pie data={policyStatusData} cx="50%" cy="50%" outerRadius={50} innerRadius={32} dataKey="value" paddingAngle={4}>
                      {policyStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} Policies`, 'Count']} contentStyle={{ borderRadius: "10px", fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-full space-y-1.5 mt-2">
                  {policyStatusData.map(item => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[#6B8C82]">{item.name}</span>
                      </div>
                      <span className="font-semibold text-[#1C3530]">{item.value} ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Recent Notifications */}
        <Card className="p-5 lg:col-span-2">
          <SectionTitle title="Recent Notifications" subtitle="Inbox feed related to your operations" 
            action={<Btn variant="ghost" size="sm" onClick={() => navigate("notifications")}>View All</Btn>} />
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {loadingNotifications ? (
              <p className="text-xs text-[#6B8C82] text-center py-4">Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p className="text-xs text-[#6B8C82] text-center py-4 italic">No alerts in your inbox.</p>
            ) : (
              notifications.slice(0, 4).map(n => (
                <div key={n._id || n.id} className={`flex items-start gap-3 p-2.5 rounded-xl border ${!n.read ? "bg-[#E7F3EF]/30 border-[#2F6F5E]/15" : "bg-white border-[rgba(47,111,94,0.06)]"}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#E7F3EF] text-[#2F6F5E]`}>
                    <Bell size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs truncate ${!n.read ? "font-bold text-[#1C3530]" : "text-[#6B8C82]"}`}>{n.title}</p>
                    <p className="text-[11px] text-[#6B8C82] mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-[9px] text-[#A0B4AE] whitespace-nowrap">{new Date(n.createdAt).toLocaleDateString()}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Review & Operations Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Awaiting Admin Review */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4 border-b border-[rgba(47,111,94,0.06)] pb-2.5">
            <div>
              <h3 className="font-semibold text-sm text-[#1C3530]">Awaiting Admin Review</h3>
              <p className="text-xs text-[#6B8C82]">Submitted items currently in queue</p>
            </div>
            <div className="flex bg-[#F0F5F3] p-0.5 rounded-lg">
              <button onClick={() => setReviewTab("policies")} 
                className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all border-0 cursor-pointer ${reviewTab === "policies" ? "bg-white text-[#2F6F5E] shadow-sm" : "text-[#6B8C82] bg-transparent"}`}>
                Policies ({policiesAwaiting.length})
              </button>
              <button onClick={() => setReviewTab("schemes")} 
                className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all border-0 cursor-pointer ${reviewTab === "schemes" ? "bg-white text-[#2F6F5E] shadow-sm" : "text-[#6B8C82] bg-transparent"}`}>
                Schemes ({schemesAwaiting.length})
              </button>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {reviewTab === "policies" ? (
              policiesAwaiting.length === 0 ? (
                <p className="text-xs text-[#6B8C82] py-8 text-center italic">No policies awaiting review.</p>
              ) : (
                policiesAwaiting.map(p => (
                  <div key={p._id || p.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.06)]">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C3530] truncate">{p.title}</p>
                      <p className="text-[10px] text-[#6B8C82] mt-0.5">Category: {p.category}</p>
                    </div>
                    <Btn variant="outline" size="sm" icon={Eye} onClick={() => handleViewPolicy(p._id || p.id)}>View</Btn>
                  </div>
                ))
              )
            ) : (
              schemesAwaiting.length === 0 ? (
                <p className="text-xs text-[#6B8C82] py-8 text-center italic">No schemes awaiting review.</p>
              ) : (
                schemesAwaiting.map(s => (
                  <div key={s._id || s.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.06)]">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C3530] truncate">{s.title}</p>
                      <p className="text-[10px] text-[#6B8C82] mt-0.5">Benefit: {s.benefit}</p>
                    </div>
                    <Btn variant="outline" size="sm" icon={Eye} onClick={() => handleViewScheme(s._id || s.id)}>View</Btn>
                  </div>
                ))
              )
            )}
          </div>
        </Card>

        {/* Recent Audit Timeline */}
        <Card className="p-5">
          <SectionTitle title="Recent Activities" subtitle="Log of operations performed by you" />
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {loadingActivities ? (
              <p className="text-xs text-[#6B8C82] text-center py-4">Loading log...</p>
            ) : activities.length === 0 ? (
              <p className="text-xs text-[#6B8C82] text-center py-4 italic">No logged activity logs.</p>
            ) : (
              activities.slice(0, 4).map(act => (
                <div key={act._id} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[rgba(47,111,94,0.05)] flex items-center justify-center text-[#2F6F5E] flex-shrink-0 mt-0.5">
                    <Activity size={13} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1C3530] leading-snug">{act.action}</p>
                    <p className="text-[10px] text-[#6B8C82] truncate mt-0.5">{act.resource}</p>
                  </div>
                  <span className="text-[9px] text-[#A0B4AE] whitespace-nowrap">{new Date(act.createdAt).toLocaleDateString()}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Recently Updated Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <SectionTitle title="Recently Updated Policies" 
            action={<Btn variant="ghost" size="sm" onClick={() => navigate("policy-management")} icon={ArrowRight}>Manage Policies</Btn>} />
          <div className="space-y-2.5">
            {recentlyUpdatedPolicies.length === 0 ? (
              <p className="text-xs text-[#6B8C82] py-4 text-center italic">No policies created yet.</p>
            ) : (
              recentlyUpdatedPolicies.map(p => (
                <div key={p._id || p.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F0F5F3] transition-colors border border-[rgba(47,111,94,0.04)]">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#1C3530] truncate">{p.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {statusBadge(p.status)}
                      <span className="text-[10px] text-[#6B8C82]">Updated {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : new Date(p.createdAt || 0).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Btn variant="ghost" size="sm" icon={Eye} onClick={() => handleViewPolicy(p._id || p.id)}>Details</Btn>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle title="Recently Updated Schemes" 
            action={<Btn variant="ghost" size="sm" onClick={() => navigate("scheme-management")} icon={ArrowRight}>Manage Schemes</Btn>} />
          <div className="space-y-2.5">
            {recentlyUpdatedSchemes.length === 0 ? (
              <p className="text-xs text-[#6B8C82] py-4 text-center italic">No schemes created yet.</p>
            ) : (
              recentlyUpdatedSchemes.map(s => (
                <div key={s._id || s.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F0F5F3] transition-colors border border-[rgba(47,111,94,0.04)]">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#1C3530] truncate">{s.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {statusBadge(s.status)}
                      <span className="text-[10px] text-[#6B8C82]">Updated {s.updatedAt ? new Date(s.updatedAt).toLocaleDateString() : new Date(s.createdAt || 0).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Btn variant="ghost" size="sm" icon={Eye} onClick={() => handleViewScheme(s._id || s.id)}>Details</Btn>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
