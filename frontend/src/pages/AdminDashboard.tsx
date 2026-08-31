import React, { useState, useEffect } from 'react';
import { Users, FileText, Layers, AlertTriangle, RefreshCw, UserPlus, Eye, Edit2, Trash2, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card, SectionTitle } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { adminService } from '../services/adminService';
import { CHART_USER_GROWTH } from '../services/mockData';

export const AdminDashboard = () => {
  const { navigate } = useAuth();
  const { policies, schemes, fetchPolicies, fetchSchemes } = usePolicy();
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [usersRes, logsRes] = await Promise.all([
        adminService.getUsers(),
        adminService.getAuditLogs()
      ]);
      if (usersRes.success && usersRes.data) {
        setUsers(usersRes.data);
      }
      if (logsRes.success && logsRes.data) {
        setAuditLogs(logsRes.data);
      }
      await Promise.all([
        fetchPolicies(true),
        fetchSchemes(true)
      ]);
    } catch (err) {
      console.warn("Failed to load admin stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenDetails = (u: any) => {
    setSelectedUser(u);
    setShowDetailsModal(true);
  };

  const getGrowthData = () => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const today = new Date();
    
    // Generate the last 6 months ending with the current month
    const last6Months: { year: number; monthIndex: number; label: string; key: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      last6Months.push({
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
        label,
        key: `${d.getFullYear()}-${d.getMonth()}`
      });
    }

    // Initialize counts for each of the last 6 months
    const growthMap = last6Months.map((m, idx) => ({
      month: m.label,
      citizens: 0,
      government: 0,
      key: m.key,
      orderIndex: idx
    }));

    // Populate with actual user registrations
    users.forEach(u => {
      const rawDate = u.createdAt || u.joined;
      if (!rawDate) return;
      const date = new Date(rawDate);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const bucket = growthMap.find(b => b.key === key);
      if (bucket) {
        const role = (u.role || '').toLowerCase();
        if (role === 'citizen') {
          bucket.citizens++;
        } else if (role === 'government' || role === 'admin') {
          bucket.government++;
        }
      }
    });

    return growthMap;
  };

  const totalUsers = users.length;
  const activePolicies = policies.length;
  const publicSchemes = schemes.length;
  const criticalAlerts = auditLogs.filter(l => l.severity?.toLowerCase() === 'error' || l.severity?.toLowerCase() === 'danger').length;

  const stats = [
    { label: "Total Users", value: totalUsers.toString(), icon: Users, trend: "Registered accounts", trendUp: true, color: "green" as const },
    { label: "Active Policies", value: activePolicies.toString(), icon: FileText, trend: "Published policies", trendUp: true, color: "gold" as const },
    { label: "Public Schemes", value: publicSchemes.toString(), icon: Layers, trend: "Live matched schemes", trendUp: true, color: "blue" as const },
    { label: "System Alerts", value: criticalAlerts.toString(), icon: AlertTriangle, trend: "Requires attention", trendUp: false, color: "purple" as const },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1C3530]">Admin Dashboard</h2>
          <p className="text-sm text-[#6B8C82]">System Overview</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" size="md" icon={RefreshCw} onClick={fetchDashboardData} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </Btn>
        </div>
      </div>

      {/* System Alerts */}
      {criticalAlerts > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle size={18} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-700 flex-1">{criticalAlerts} system alert(s) require your attention: Check critical log events immediately.</p>
          <Btn variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100" onClick={() => navigate("audit-logs")}>View Logs</Btn>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {loading ? (
        <div className="p-12 text-center flex items-center justify-center gap-2">
          <Loader className="animate-spin text-[#2F6F5E]" size={20} />
          <span className="text-xs text-[#6B8C82]">Loading analytics charts and event logs...</span>
        </div>
      ) : (
        <>
          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <SectionTitle title="User Growth" subtitle="Citizens & Government officials" />
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={getGrowthData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,111,94,0.08)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B8C82" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="citizens" stroke="#2F6F5E" strokeWidth={2} dot={false} name="Citizens" />
                  <Line type="monotone" dataKey="government" stroke="#D4A373" strokeWidth={2} dot={false} name="Government" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <SectionTitle title="Recent Audit Logs" action={<Btn variant="ghost" size="sm" onClick={() => navigate("audit-logs")}>View all</Btn>} />
              <div className="space-y-2.5">
                {auditLogs.slice(0, 4).map(log => (
                  <div key={log._id || log.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F0F5F3] transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${log.severity === "error" || log.severity === "danger" ? "bg-red-50" : log.severity === "warning" ? "bg-amber-50" : log.severity === "success" ? "bg-[#E7F3EF]" : "bg-blue-50"}`}>
                      {log.severity === "error" || log.severity === "danger" ? <AlertCircle size={14} className="text-red-500" /> : log.severity === "warning" ? <AlertTriangle size={14} className="text-amber-500" /> : <CheckCircle size={14} className="text-[#2F6F5E]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1C3530] truncate">{log.action}</p>
                      <p className="text-[10px] text-[#6B8C82] truncate">{log.resource}</p>
                      <p className="text-[10px] text-[#A0B4AE] mt-0.5">{log.user || "System"} • {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* User Overview */}
          <Card className="p-5">
            <SectionTitle title="Recent Users" subtitle="Latest registrations across all roles"
              action={<Btn variant="primary" size="sm" onClick={() => navigate("user-management")} icon={ArrowRight}>Manage Users</Btn>} />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[rgba(47,111,94,0.08)]">
                    {["User", "Role", "Status", "Joined", "Actions"].map(h => (
                      <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide first:pl-0 last:pr-0">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 5).map(u => (
                    <tr key={u._id || u.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                      <td className="py-3 px-3 pl-0">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#2F6F5E] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-[#1C3530] text-xs">{u.name}</p>
                            <p className="text-[#6B8C82] text-[10px]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant={u.role === "admin" || u.role === "Admin" ? "gold" : u.role === "government" || u.role === "Government" ? "info" : "default"}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">{statusBadge(u.status || "Active")}</td>
                      <td className="py-3 px-3 text-xs text-[#6B8C82]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3 px-3 pr-0">
                        <div className="flex gap-1">
                          <button className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleOpenDetails(u)}>
                            <Eye size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-[rgba(47,111,94,0.15)] flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] flex justify-between items-center">
              <div>
                <h3 className="font-bold text-[#1C3530] text-base">User Details</h3>
                <p className="text-xs text-[#6B8C82]">View administrative profile information</p>
              </div>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="text-[#6B8C82] hover:text-[#1C3530] transition-colors border-0 bg-transparent cursor-pointer font-semibold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[rgba(47,111,94,0.04)]">
                <div className="w-12 h-12 rounded-2xl bg-[#2F6F5E] text-white text-lg font-bold flex items-center justify-center flex-shrink-0">
                  {(selectedUser.name || "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-[#1C3530] text-sm">{selectedUser.name}</p>
                  <p className="text-[#6B8C82] text-xs">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 text-xs">
                <div>
                  <span className="text-[#6B8C82] block font-medium">Role</span>
                  <span className="font-bold text-[#1C3530] capitalize">{selectedUser.role}</span>
                </div>
                <div>
                  <span className="text-[#6B8C82] block font-medium">Department</span>
                  <span className="font-bold text-[#1C3530]">{selectedUser.department || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[#6B8C82] block font-medium">Mobile Number</span>
                  <span className="font-bold text-[#1C3530]">{selectedUser.phone || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[#6B8C82] block font-medium">Account Status</span>
                  <span className="font-bold text-[#1C3530]">{selectedUser.status || "Active"}</span>
                </div>
                <div>
                  <span className="text-[#6B8C82] block font-medium">Verification Status</span>
                  <span className="font-bold text-[#1C3530]">{selectedUser.isVerified ? "Verified" : "Unverified"}</span>
                </div>
                <div>
                  <span className="text-[#6B8C82] block font-medium">Joined Date</span>
                  <span className="font-bold text-[#1C3530]">
                    {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : (selectedUser.joined || 'N/A')}
                  </span>
                </div>
                {selectedUser.dob && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">Date of Birth</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.dob}</span>
                  </div>
                )}
                {selectedUser.gender && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">Gender</span>
                    <span className="font-bold text-[#1C3530] capitalize">{selectedUser.gender}</span>
                  </div>
                )}
                {selectedUser.state && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">State</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.state}</span>
                  </div>
                )}
                {selectedUser.city && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">City</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.city}</span>
                  </div>
                )}
                {selectedUser.occupation && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">Occupation</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.occupation}</span>
                  </div>
                )}
                {selectedUser.category && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">Category</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.category}</span>
                  </div>
                )}
                {selectedUser.income && (
                  <div>
                    <span className="text-[#6B8C82] block font-medium">Annual Income</span>
                    <span className="font-bold text-[#1C3530]">{selectedUser.income}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] flex justify-end gap-2.5">
              <Btn variant="primary" size="sm" onClick={() => setShowDetailsModal(false)}>Close</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ArrowRight = ({ size }: { size?: number }) => (
  <svg width={size || 16} height={size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
);
