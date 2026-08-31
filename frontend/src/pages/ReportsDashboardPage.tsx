import React, { useState, useEffect } from 'react';
import { FileText, Layers, Building2, Users, BarChart2, Activity, Calendar, Download, RefreshCw, Eye, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card, SectionTitle } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { reportService } from '../services/reportService';
import { toast } from 'sonner';
import api from '../services/api';

const BACKEND_URL = 'http://localhost:5000';

export const ReportsDashboardPage = () => {
  const { user } = useAuth();

  if (user?.role === 'government') {
    return <OfficerReportsView />;
  }

  return <AdminReportsView />;
};

const OfficerReportsView = () => {
  const { user } = useAuth();
  const { policies, schemes, fetchPolicies, fetchSchemes } = usePolicy();
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [dateRange, setDateRange] = useState("All Time");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedPolicyFilter, setSelectedPolicyFilter] = useState("All");
  const [selectedSchemeFilter, setSelectedSchemeFilter] = useState("All");

  const fetchReports = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await reportService.getReportsList();
      if (res.success && res.data) {
        setReports(res.data);
      }
    } catch (err: any) {
      console.warn("Failed to fetch reports from backend", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies(true);
    fetchSchemes(true);
    fetchReports();
  }, []);

  const displayPolicies = policies || [];
  const displaySchemes = schemes || [];

  // Filter lists in the frontend for live visualization
  const filteredPolicies = displayPolicies.filter(p => {
    if (dateRange !== 'All Time') {
      const pDate = new Date(p.createdAt || p.date);
      const now = new Date();
      let limitDate = new Date();
      if (dateRange === 'Last 7 Days') limitDate.setDate(now.getDate() - 7);
      else if (dateRange === 'Last 30 Days') limitDate.setDate(now.getDate() - 30);
      else if (dateRange === 'Last 3 Months') limitDate.setMonth(now.getMonth() - 3);
      else if (dateRange === 'Last 6 Months') limitDate.setMonth(now.getMonth() - 6);
      else if (dateRange === 'Last 1 Year') limitDate.setFullYear(now.getFullYear() - 1);
      if (pDate < limitDate) return false;
    }
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    if (selectedPolicyFilter !== 'All' && (p._id || p.id) !== selectedPolicyFilter) return false;
    return true;
  });

  const filteredSchemes = displaySchemes.filter(s => {
    if (dateRange !== 'All Time') {
      const sDate = new Date(s.createdAt || s.date);
      const now = new Date();
      let limitDate = new Date();
      if (dateRange === 'Last 7 Days') limitDate.setDate(now.getDate() - 7);
      else if (dateRange === 'Last 30 Days') limitDate.setDate(now.getDate() - 30);
      else if (dateRange === 'Last 3 Months') limitDate.setMonth(now.getMonth() - 3);
      else if (dateRange === 'Last 6 Months') limitDate.setMonth(now.getMonth() - 6);
      else if (dateRange === 'Last 1 Year') limitDate.setFullYear(now.getFullYear() - 1);
      if (sDate < limitDate) return false;
    }
    if (statusFilter !== 'All' && s.status !== statusFilter) return false;
    if (selectedSchemeFilter !== 'All' && (s._id || s.id) !== selectedSchemeFilter) return false;
    if (selectedPolicyFilter !== 'All' && s.policy?._id !== selectedPolicyFilter && s.policy !== selectedPolicyFilter) return false;
    return true;
  });

  const handleDownload = (reportUrl: string, name: string) => {
    toast.success(`Downloading report: ${name}`);
    const link = document.createElement('a');
    link.href = reportUrl.startsWith('http') ? reportUrl : `${BACKEND_URL}${reportUrl}`;
    link.setAttribute('download', name);
    link.setAttribute('target', '_blank');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = async (formatVal: string) => {
    setGenerating(true);
    setErrorMsg(null);
    try {
      const payload = {
        reportType: typeFilter === 'policies' ? 'policy-summary' : typeFilter === 'schemes' ? 'scheme-performance' : 'custom',
        dateRange,
        ministry: user?.department?.ministry || 'All Ministries',
        extraFilters: {
          type: typeFilter,
          status: statusFilter,
          policy: selectedPolicyFilter,
          scheme: selectedSchemeFilter
        }
      };

      let res;
      if (formatVal === 'pdf') {
        res = await reportService.exportApplicationsPDF(payload);
      } else {
        res = await reportService.exportApplicationsExcel(payload);
      }

      if (res.success && res.data) {
        handleDownload(res.data.url, res.data.name);
        toast.success("Report generated and downloaded successfully!");
        await fetchReports();
      } else {
        toast.error("Failed to generate report.");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to generate report.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  // Summaries calculations
  const totalPoliciesCount = filteredPolicies.length;
  const totalSchemesCount = filteredSchemes.length;
  const activeCount = filteredPolicies.filter(p => p.status === 'Published').length + filteredSchemes.filter(s => s.status === 'Published').length;
  const pendingCount = filteredPolicies.filter(p => p.status === 'Pending').length + filteredSchemes.filter(s => s.status === 'Pending').length;

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">My Reports</h2>
          <p className="text-sm text-[#6B8C82]">Analyze and export scoped summaries for your own policies and schemes.</p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Useful Summaries */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "My Policies", value: totalPoliciesCount.toString(), color: "text-[#2F6F5E]" },
          { label: "My Schemes", value: totalSchemesCount.toString(), color: "text-[#D4A373]" },
          { label: "Published / Active", value: activeCount.toString(), color: "text-green-600" },
          { label: "Pending Review", value: pendingCount.toString(), color: "text-amber-600" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#6B8C82] mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Config & Filters Card */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Report Filter Configuration</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Date Created</label>
            <select value={dateRange} onChange={e => setDateRange(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
              <option value="All Time">All Time</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 3 Months">Last 3 Months</option>
              <option value="Last 6 Months">Last 6 Months</option>
              <option value="Last 1 Year">Last 1 Year</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Status</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending Review</option>
              <option value="Published">Published/Open</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Data Type</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
              <option value="All">Policies & Schemes</option>
              <option value="policies">Policies Only</option>
              <option value="schemes">Schemes Only</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Specific Policy</label>
            <select value={selectedPolicyFilter} onChange={e => setSelectedPolicyFilter(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
              <option value="All">All Policies</option>
              {displayPolicies.map(p => (
                <option key={p._id || p.id} value={p._id || p.id}>{p.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Specific Scheme</label>
            <select value={selectedSchemeFilter} onChange={e => setSelectedSchemeFilter(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer"
              disabled={typeFilter === 'policies'}>
              <option value="All">All Schemes</option>
              {displaySchemes.map(s => (
                <option key={s._id || s.id} value={s._id || s.id}>{s.title}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-4 pt-4 border-t border-[rgba(47,111,94,0.08)] justify-end">
          <Btn variant="outline" size="md" icon={Download} onClick={() => handleExport('pdf')} disabled={generating}>
            {generating ? "Generating PDF..." : "Export PDF Report"}
          </Btn>
          <Btn variant="primary" size="md" icon={FileSpreadsheet} onClick={() => handleExport('excel')} disabled={generating}>
            {generating ? "Generating Excel..." : "Export Excel Report"}
          </Btn>
        </div>
      </Card>

      {/* Scoped Records list preview */}
      <Card className="overflow-hidden">
        <div className="p-4 bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)] flex justify-between items-center">
          <h3 className="font-semibold text-xs text-[#1C3530] uppercase tracking-wide">Filtered Records Preview</h3>
          <span className="text-[10px] text-[#6B8C82] font-semibold">
            {totalPoliciesCount} policies, {totalSchemesCount} schemes matched
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)]">
              <tr>
                {["Type", "Identifier", "Title", "Category", "Status", "Date"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {typeFilter !== 'schemes' && filteredPolicies.map(p => (
                <tr key={p._id || p.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                  <td className="py-3 px-4 text-xs"><Badge variant="default">Policy</Badge></td>
                  <td className="py-3 px-4 text-xs text-[#A0B4AE] font-mono">{p.policyId || 'N/A'}</td>
                  <td className="py-3 px-4 font-medium text-[#1C3530] text-xs max-w-[240px] truncate">{p.title}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{p.category}</td>
                  <td className="py-3 px-4">{statusBadge(p.status)}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
              {typeFilter !== 'policies' && filteredSchemes.map(s => (
                <tr key={s._id || s.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                  <td className="py-3 px-4 text-xs"><Badge variant="info">Scheme</Badge></td>
                  <td className="py-3 px-4 text-xs text-[#A0B4AE] font-mono">{s.schemeId || 'N/A'}</td>
                  <td className="py-3 px-4 font-medium text-[#1C3530] text-xs max-w-[240px] truncate">{s.title}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{s.category}</td>
                  <td className="py-3 px-4">{statusBadge(s.status)}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
              {((typeFilter === 'policies' && filteredPolicies.length === 0) ||
                (typeFilter === 'schemes' && filteredSchemes.length === 0) ||
                (typeFilter === 'All' && filteredPolicies.length === 0 && filteredSchemes.length === 0)) && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[#6B8C82] italic">
                      No matching records found.
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Generated Reports History */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Report Export History</h3>
        <div className="space-y-3 font-sans">
          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.08)] text-center">
              <FileText size={36} className="text-[#2F6F5E] mb-3 opacity-60" />
              <p className="text-sm font-semibold text-[#1C3530]">No exports generated yet</p>
              <p className="text-xs text-[#6B8C82] mt-1">Configure and export files to keep track of your history.</p>
            </div>
          ) : (
            reports.map(r => (
              <div key={r.name} className="flex items-center gap-3 p-3 rounded-xl border border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] hover:bg-[#F0F5F3] transition-colors flex-wrap sm:flex-nowrap">
                <div className="w-9 h-9 rounded-xl bg-[#FDF3E7] flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-[#D4A373]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#1C3530] truncate">{r.name}</p>
                  <p className="text-[10px] text-[#6B8C82]">
                    {r.createdAt ? new Date(r.createdAt).toLocaleString() : 'N/A'} • {r.fileSize || 'N/A'} • {r.type?.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-auto mt-2 sm:mt-0">
                  {statusBadge("Ready")}
                  {r.url !== "#" ? (
                    <Btn variant="secondary" size="sm" icon={Download} onClick={() => handleDownload(r.url, r.name)}>Download</Btn>
                  ) : (
                    <Btn variant="secondary" size="sm" icon={Download} disabled>Download</Btn>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};

const AdminReportsView = () => {
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form configurations
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [ministry, setMinistry] = useState("All Ministries");
  const [format, setFormat] = useState("pdf");

  const reportTypes = [
    { reportType: "policy-summary", format: "pdf", icon: FileText, title: "Policy Summary Report", desc: "Comprehensive overview of all policies with status and analytics", tag: "PDF" },
    { reportType: "scheme-performance", format: "excel", icon: Layers, title: "Scheme Performance Report", desc: "Applicant data, benefit disbursement and scheme effectiveness", tag: "Excel" },
    { reportType: "department-analytics", format: "pdf", icon: Building2, title: "Department Analytics Report", desc: "Ministry-wise policy count, status and citizen engagement metrics", tag: "PDF" },
    { reportType: "citizen-engagement", format: "excel", icon: Users, title: "Citizen Engagement Report", desc: "Citizen access patterns, search trends and application statistics", tag: "Excel" },
  ];

  const fetchReports = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await reportService.getReportsList();
      if (res.success && res.data) {
        setReports(res.data);
      }
    } catch (err: any) {
      console.warn("Failed to fetch reports from backend", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDownload = (reportUrl: string, name: string) => {
    toast.success(`Downloading report: ${name}`);
    const link = document.createElement('a');
    link.href = reportUrl.startsWith('http') ? reportUrl : `${BACKEND_URL}${reportUrl}`;
    link.setAttribute('download', name);
    link.setAttribute('target', '_blank');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateCustom = async () => {
    setGenerating(true);
    setErrorMsg(null);
    try {
      let res;
      const payload = { reportType: 'custom', dateRange, ministry };
      if (format === 'pdf') {
        res = await reportService.exportApplicationsPDF(payload);
      } else {
        res = await reportService.exportApplicationsExcel(payload);
      }

      if (res.success && res.data) {
        handleDownload(res.data.url, res.data.name);
        toast.success("Custom report generated successfully!");
        await fetchReports();
      } else {
        toast.error("Failed to generate report.");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to generate report.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateType = async (reportType: string, formatVal: string) => {
    setGenerating(true);
    setErrorMsg(null);
    try {
      let res;
      const payload = { reportType, dateRange, ministry };
      if (formatVal === 'pdf') {
        res = await reportService.exportApplicationsPDF(payload);
      } else {
        res = await reportService.exportApplicationsExcel(payload);
      }
      if (res.success && res.data) {
        handleDownload(res.data.url, res.data.name);
        toast.success("Report generated successfully!");
        await fetchReports();
      } else {
        toast.error("Failed to generate report.");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to generate report.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Reports Dashboard</h2>
          <p className="text-sm text-[#6B8C82]">Generate, schedule and download reports</p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Generate Report */}
      <Card className="p-6 bg-gradient-to-br from-[#2F6F5E] to-[#1d5246] text-white">
        <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
          <div>
            <h3 className="font-semibold text-white mb-1">Generate Custom Report</h3>
            <p className="text-white/70 text-sm mb-4">Configure date range, ministries and format for a tailored report</p>
            <div className="flex gap-3 flex-wrap">
              <div className="bg-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                <Calendar size={14} className="text-[#D4A373]" />
                <select value={dateRange} onChange={e => setDateRange(e.target.value)} className="bg-transparent text-white text-xs focus:outline-none border-0 cursor-pointer">
                  <option className="text-[#1C3530]" value="Last 7 Days">Last 7 Days</option>
                  <option className="text-[#1C3530]" value="Last 30 Days">Last 30 Days</option>
                  <option className="text-[#1C3530]" value="Last 3 Months">Last 3 Months</option>
                  <option className="text-[#1C3530]" value="Last 6 Months">Last 6 Months</option>
                  <option className="text-[#1C3530]" value="Last 1 Year">Last 1 Year</option>
                  <option className="text-[#1C3530]" value="Current Financial Year (2025–26)">Current Financial Year (2025–26)</option>
                  <option className="text-[#1C3530]" value="Previous Financial Year (2024–25)">Previous Financial Year (2024–25)</option>
                </select>
              </div>
              <div className="bg-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                <Building2 size={14} className="text-[#D4A373]" />
                <select value={ministry} onChange={e => setMinistry(e.target.value)} className="bg-transparent text-white text-xs focus:outline-none border-0 cursor-pointer">
                  <option className="text-[#1C3530]" value="All Ministries">All Ministries</option>
                  <option className="text-[#1C3530]" value="Ministry of Agriculture">Ministry of Agriculture</option>
                  <option className="text-[#1C3530]" value="Ministry of Health & Family Welfare">Ministry of Health & Family Welfare</option>
                  <option className="text-[#1C3530]" value="Ministry of Education">Ministry of Education</option>
                  <option className="text-[#1C3530]" value="Ministry of Finance">Ministry of Finance</option>
                  <option className="text-[#1C3530]" value="Ministry of Housing & Urban Affairs">Ministry of Housing & Urban Affairs</option>
                  <option className="text-[#1C3530]" value="Ministry of Women & Child Development">Ministry of Women & Child Development</option>
                  <option className="text-[#1C3530]" value="Ministry of Rural Development">Ministry of Rural Development</option>
                  <option className="text-[#1C3530]" value="Ministry of Social Justice">Ministry of Social Justice</option>
                  <option className="text-[#1C3530]" value="Ministry of Skill Development">Ministry of Skill Development</option>
                  <option className="text-[#1C3530]" value="Ministry of Labour & Employment">Ministry of Labour & Employment</option>
                </select>
              </div>
              <div className="bg-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                <FileText size={14} className="text-[#D4A373]" />
                <select value={format} onChange={e => setFormat(e.target.value)} className="bg-transparent text-white text-xs focus:outline-none border-0 cursor-pointer">
                  <option className="text-[#1C3530]" value="pdf">PDF Format</option>
                  <option className="text-[#1C3530]" value="excel">Excel Format</option>
                </select>
              </div>
            </div>
          </div>
          <Btn variant="gold" size="lg" onClick={handleGenerateCustom} disabled={generating} className="w-full md:w-auto justify-center">
            {generating ? <span className="flex items-center gap-2"><RefreshCw size={14} className="animate-spin" />Generating…</span> : <><Download size={15} />Generate Report</>}
          </Btn>
        </div>
      </Card>

      {/* Report Types */}
      <SectionTitle title="Available Report Types" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportTypes.map((r, i) => (
          <Card key={i} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-3 justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                  <r.icon size={18} className="text-[#2F6F5E]" />
                </div>
                <Badge variant="default">{r.tag}</Badge>
              </div>
              <h3 className="font-semibold text-[#1C3530] text-sm mb-1 leading-snug">{r.title}</h3>
              <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed">{r.desc}</p>
            </div>
            <div className="flex gap-2 mt-2">
              <Btn variant="primary" size="sm" className="flex-1 justify-center" onClick={() => handleGenerateType(r.reportType, r.format)} disabled={generating}>Download</Btn>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Reports */}
      <Card className="p-5">
        <SectionTitle title="Recent Reports" />
        <div className="space-y-3 font-sans">
          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.08)] text-center">
              <FileText size={36} className="text-[#2F6F5E] mb-3 opacity-60" />
              <p className="text-sm font-semibold text-[#1C3530]">No reports generated yet</p>
              <p className="text-xs text-[#6B8C82] mt-1">Configure and generate custom reports using the form above.</p>
            </div>
          ) : (
            reports.map(r => (
              <div key={r.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F0F5F3] transition-colors flex-wrap sm:flex-nowrap">
                <div className="w-10 h-10 rounded-xl bg-[#FDF3E7] flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-[#D4A373]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1C3530] truncate">{r.name}</p>
                  <p className="text-xs text-[#6B8C82]">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'} • {r.fileSize || 'N/A'} • {r.type?.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-auto mt-2 sm:mt-0">
                  {statusBadge("Ready")}
                  {r.url !== "#" ? (
                    <Btn variant="secondary" size="sm" icon={Download} onClick={() => handleDownload(r.url, r.name)}>Download</Btn>
                  ) : (
                    <Btn variant="secondary" size="sm" icon={Download} disabled>Download</Btn>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
