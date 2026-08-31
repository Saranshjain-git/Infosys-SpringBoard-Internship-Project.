import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, Loader, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { adminService } from '../services/adminService';
import { toast } from 'sonner';
import api from '../services/api';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await adminService.getAuditLogs();
      if (res.success && res.data) {
        setLogs(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const totalEvents = logs.length;
  const warningEvents = logs.filter(l => l.severity?.toLowerCase() === 'warning').length;
  const errorEvents = logs.filter(l => l.severity?.toLowerCase() === 'error' || l.severity?.toLowerCase() === 'danger').length;
  const successEvents = logs.filter(l => l.severity?.toLowerCase() === 'success').length;

  const filtered = logs.filter(log => {
    const matchesSearch = !search || 
      (log.user && log.user.toLowerCase().includes(search.toLowerCase())) || 
      (log.action && log.action.toLowerCase().includes(search.toLowerCase())) ||
      (log.resource && log.resource.toLowerCase().includes(search.toLowerCase()));
    const matchesSeverity = severityFilter === 'all' || log.severity?.toLowerCase() === severityFilter.toLowerCase();
    return matchesSearch && matchesSeverity;
  });

  const handleExport = async () => {
    if (!filtered || filtered.length === 0) {
      toast.error("No audit logs available to export.");
      return;
    }

    const headers = ["Timestamp", "User", "Action", "Resource", "Severity", "IP Address"];
    const rows = filtered.map(log => [
      log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A',
      log.user || 'System',
      log.action,
      log.resource || 'N/A',
      log.severity || 'info',
      log.ipAddress || 'N/A'
    ]);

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
    link.setAttribute("download", `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    try {
      await api.post('/notifications', {
        type: 'system',
        title: 'Export Completed',
        message: 'Audit logs exported successfully.',
        priority: 'low'
      });
    } catch (e) {
      console.warn("Failed to create export notification in DB", e);
    }

    toast.success("Audit logs exported successfully.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Audit Logs</h2>
          <p className="text-sm text-[#6B8C82]">System activity and security event trail</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="primary" size="md" icon={Download} onClick={handleExport}>Export Logs</Btn>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: totalEvents, color: "text-[#2F6F5E]" },
          { label: "Success Events", value: successEvents, color: "text-green-600" },
          { label: "Warnings", value: warningEvents, color: "text-amber-600" },
          { label: "Critical / Errors", value: errorEvents, color: "text-red-600" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#6B8C82] mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="flex gap-3 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search audit logs..." className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]" />
          </div>
          <Select value={severityFilter} onChange={setSeverityFilter}
            options={[{value:"all", label:"All Severities"}, {value:"info", label:"Info"}, {value:"warning", label:"Warning"}, {value:"error", label:"Error"}, {value:"success", label:"Success"}]} />
        </div>
      </Card>

      {errorMsg && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center flex items-center justify-center gap-2">
            <Loader className="animate-spin text-[#2F6F5E]" size={20} />
            <span className="text-xs text-[#6B8C82]">Fetching audit logs from database...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#6B8C82]">No audit log events found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)]">
                <tr>
                  {["Event ID", "User", "Role", "Action", "Resource", "Timestamp", "IP Address", "Severity"].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <tr key={log._id || log.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                    <td className="py-3 px-4 text-[10px] text-[#A0B4AE] font-mono">{log._id || log.id}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-[#1C3530]">{log.user || "System"}</td>
                    <td className="py-3 px-4">
                      <Badge variant={log.role?.toLowerCase() === "admin" ? "gold" : log.role?.toLowerCase() === "government" ? "info" : log.role?.toLowerCase() === "system" ? "purple" : "default"}>
                        {log.role || "System"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6B8C82] font-medium">{log.action}</td>
                    <td className="py-3 px-4 text-xs text-[#6B8C82] max-w-[180px] truncate" title={log.resource}>{log.resource}</td>
                    <td className="py-3 px-4 text-xs text-[#6B8C82] font-mono">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : new Date(log.timestamp || Date.now()).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#A0B4AE] font-mono">{log.ip || "127.0.0.1"}</td>
                    <td className="py-3 px-4">
                      <Badge variant={log.severity?.toLowerCase() === "error" || log.severity?.toLowerCase() === "danger" ? "danger" : log.severity?.toLowerCase() === "warning" ? "warning" : log.severity?.toLowerCase() === "success" ? "success" : "info"}>
                        {log.severity ? log.severity.charAt(0).toUpperCase() + log.severity.slice(1) : "Info"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
