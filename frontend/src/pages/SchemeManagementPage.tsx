import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Layers, CheckCircle, Users, AlertCircle, Search, Filter, Download, Eye, Edit2, Trash2, Plus, Archive, Upload, Check, X, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { SCHEMES as MOCK_SCHEMES } from '../services/mockData';
import api from '../services/api';

export const SchemeManagementPage = () => {
  const { navigate, user } = useAuth();
  const { policies, schemes, createScheme, updateScheme, deleteScheme, fetchSchemes, fetchPolicies, setSelectedSchemeId } = usePolicy();

  const [showForm, setShowForm] = useState(false);
  const [editingSchemeId, setEditingSchemeId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [formData, setFormData] = useState({
    title: "",
    policy: "",
    ministry: "",
    department: "",
    category: "",
    status: "Draft",
    deadline: "",
    benefit: ""
  });

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingSchemeId, setRejectingSchemeId] = useState<string | null>(null);
  const [reviewComments, setReviewComments] = useState("");

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchSchemes(true);
    fetchPolicies(true);
  }, []);

  // Autofill department and ministry for officers
  useEffect(() => {
    if (user?.role === 'government' && user?.department && showForm) {
      const dept = user?.department;
      setFormData(prev => ({
        ...prev,
        ministry: (typeof dept === 'object' ? dept?.ministry : '') || prev.ministry,
        department: (typeof dept === 'object' ? dept?.name : dept) || prev.department
      }));
    }
  }, [user, showForm]);

  const baseSchemes = schemes.length > 0 ? schemes : MOCK_SCHEMES;
  const displaySchemes = user?.role === 'admin'
    ? baseSchemes.filter(s => s.status !== 'Draft')
    : baseSchemes;

  const totalSchemesCount = displaySchemes.length;
  const openSchemesCount = displaySchemes.filter(s => s.status === 'Published' || s.status === 'Open' || s.status === 'Active').length;
  const pendingSchemesCount = displaySchemes.filter(s => s.status === 'Pending').length;
  const closingSoonCount = displaySchemes.filter(s => (s.status === 'Published' || s.status === 'Open') && s.deadline?.toLowerCase().includes('soon')).length;

  const handleSave = async (statusVal: string) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    if (statusVal === 'Draft') {
      if (!formData.title.trim()) {
        const msg = "Title is required to save a draft.";
        toast.error(msg);
        setErrorMsg(msg);
        return;
      }
    } else {
      if (!formData.title || !formData.ministry || !formData.department || !formData.category || !formData.deadline || !formData.benefit) {
        const msg = "Please fill in all required fields.";
        toast.error(msg);
        setErrorMsg(msg);
        return;
      }
    }

    try {
      const payload = {
        ...formData,
        status: statusVal,
        policy: formData.policy || undefined
      };

      if (editingSchemeId) {
        await updateScheme(editingSchemeId, payload);
        toast.success("Scheme updated successfully.");
        setSuccessMsg("Scheme updated successfully.");
      } else {
        await createScheme(payload);
        toast.success("Scheme created successfully.");
        setSuccessMsg("Scheme created successfully.");
      }

      setShowForm(false);
      setEditingSchemeId(null);
      setFormData({
        title: "",
        policy: "",
        ministry: "",
        department: "",
        category: "",
        status: "Draft",
        deadline: "",
        benefit: ""
      });

      await fetchSchemes(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Operation failed.";
      toast.error(msg);
      setErrorMsg(msg);
    }
  };

  const handleEditClick = (s: any) => {
    setEditingSchemeId(s._id || s.id);
    setFormData({
      title: s.title || "",
      policy: s.policy?._id || s.policy || "",
      ministry: s.ministry || "",
      department: s.department || "",
      category: s.category || "",
      status: s.status || "Draft",
      deadline: s.deadline || "",
      benefit: s.benefit || ""
    });
    setSuccessMsg(null);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this scheme?")) return;
    try {
      await deleteScheme(id);
      toast.success("Scheme deleted successfully.");
      setSuccessMsg("Scheme deleted successfully.");
      setErrorMsg(null);
      await fetchSchemes(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to delete scheme.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

  const handleApproveScheme = async (id: string) => {
    try {
      await updateScheme(id, { status: 'Published' });
      toast.success("Scheme approved successfully.");
      setSuccessMsg("Scheme approved successfully.");
      setErrorMsg(null);
      await fetchSchemes(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to approve scheme.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

  const handleRejectSchemeClick = (id: string) => {
    setRejectingSchemeId(id);
    setReviewComments("");
    setShowRejectModal(true);
  };

  const submitRejection = async () => {
    if (!reviewComments.trim()) {
      toast.error("Review comments are required to reject a scheme.");
      return;
    }
    if (!rejectingSchemeId) return;
    try {
      await updateScheme(rejectingSchemeId, {
        status: 'Rejected',
        reviewComments: reviewComments.trim()
      });
      toast.success("Scheme rejected successfully.");
      setSuccessMsg("Scheme rejected successfully.");
      setErrorMsg(null);
      setShowRejectModal(false);
      setRejectingSchemeId(null);
      setReviewComments("");
      await fetchSchemes(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to reject scheme.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

  const filteredSchemes = displaySchemes.filter(s =>
    (!search || s.title.toLowerCase().includes(search.toLowerCase()) || (s.schemeId || '').toLowerCase().includes(search.toLowerCase())) &&
    (statusFilter === "All" || s.status === statusFilter)
  );

  const handleExport = async () => {
    if (!filteredSchemes || filteredSchemes.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = ["Scheme ID", "Title", "Ministry", "Category", "Status", "Deadline", "Date"];
    const rows = filteredSchemes.map(s => [
      s.schemeId || s._id || s.id,
      s.title,
      s.ministry,
      s.category,
      s.status,
      s.deadline || 'N/A',
      s.createdAt ? new Date(s.createdAt).toLocaleDateString() : (s.date || 'N/A')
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
    link.setAttribute("download", `schemes_list_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    try {
      await api.post('/notifications', {
        type: 'system',
        title: 'Export Completed',
        message: 'Schemes list exported successfully.',
        priority: 'low'
      });
    } catch (e) {
      console.warn("Failed to create export notification in DB", e);
    }

    toast.success("Schemes list exported successfully.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Scheme Management</h2>
          <p className="text-sm text-[#6B8C82]">Manage public schemes, eligibility rules and updates</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" size="md" icon={Download} onClick={handleExport}>Export</Btn>
          {user?.role !== 'admin' && (
            <Btn variant="primary" size="md" icon={Plus} onClick={() => {
              setEditingSchemeId(null);
              setFormData({
                title: "",
                policy: "",
                ministry: "",
                department: "",
                category: "",
                status: "Draft",
                deadline: "",
                benefit: ""
              });
              setSuccessMsg(null);
              setErrorMsg(null);
              setShowForm(!showForm);
            }}>
              {showForm ? "Cancel" : "New Scheme"}
            </Btn>
          )}
        </div>
      </div>

      {showForm && (
        <Card className="p-6 border-[#2F6F5E]/20">
          <h3 className="font-semibold text-[#1C3530] mb-4">
            {editingSchemeId ? "Edit Scheme" : "Create New Scheme"}
          </h3>
          {editingSchemeId && displaySchemes.find(s => (s._id || s.id) === editingSchemeId)?.status === 'Rejected' && displaySchemes.find(s => (s._id || s.id) === editingSchemeId)?.reviewComments && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex flex-col gap-1">
              <strong className="font-semibold">Previous Rejection Reason:</strong>
              <span>{displaySchemes.find(s => (s._id || s.id) === editingSchemeId)?.reviewComments}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input label="Scheme Title" placeholder="Enter scheme title" className="sm:col-span-2" value={formData.title} onChange={v => setFormData({ ...formData, title: v })} />
            <Select label="Linked Policy (Optional)" value={formData.policy} onChange={v => setFormData({ ...formData, policy: v })}
              options={[
                { value: "", label: "Select Linked Policy" },
                ...policies.map(p => ({ value: p._id || p.id, label: p.title }))
              ]}
            />
            <Select
              label="Ministry"
              value={formData.ministry}
              onChange={v => setFormData({ ...formData, ministry: v })}
              disabled={user?.role === 'government'}
              options={[
                { value: "", label: "Select Ministry" },
                { value: user?.department?.ministry || "Ministry of Agriculture", label: user?.department?.ministry || "Agriculture" },
                { value: "Ministry of Agriculture", label: "Agriculture" },
                { value: "Ministry of Health", label: "Health" },
                { value: "Ministry of Education", label: "Education" },
                { value: "Ministry of Finance", label: "Finance" }
              ]}
            />
            <Input
              label="Department"
              placeholder="Enter department name"
              value={formData.department}
              onChange={v => setFormData({ ...formData, department: v })}
              disabled={user?.role === 'government'}
            />
            <Select label="Category" value={formData.category} onChange={v => setFormData({ ...formData, category: v })} options={[
              { value: "", label: "Select Category" },
              { value: "Agriculture", label: "Agriculture" },
              { value: "Healthcare", label: "Healthcare" },
              { value: "Education", label: "Education" },
              { value: "Finance", label: "Finance" }
            ]} />
            <Input label="Deadline" placeholder="e.g. 2026-12-31 or Closing Soon" value={formData.deadline} onChange={v => setFormData({ ...formData, deadline: v })} />
            <Input label="Benefit" placeholder="e.g. ₹6,000 per year" value={formData.benefit} onChange={v => setFormData({ ...formData, benefit: v })} />
          </div>
          <div className="flex gap-3 border-t border-[rgba(47,111,94,0.08)] pt-4">
            <Btn variant="outline" size="md" icon={Archive} onClick={() => handleSave('Draft')}>Save Draft</Btn>
            <Btn variant="primary" size="md" icon={Upload} onClick={() => handleSave(user?.role === 'government' ? 'Pending' : 'Published')}>Submit for Review</Btn>
          </div>
        </Card>
      )}

      {successMsg && <div className="p-3 bg-green-50 text-green-700 rounded-xl text-xs font-semibold">{successMsg}</div>}
      {errorMsg && <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold">{errorMsg}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Schemes" value={totalSchemesCount.toString()} icon={Layers} color="green" />
        <StatCard label="Open/Published" value={openSchemesCount.toString()} icon={CheckCircle} color="gold" />
        <StatCard label="Pending Schemes" value={pendingSchemesCount.toString()} icon={Clock} color="blue" />
        <StatCard label="Closing Soon" value={closingSoonCount.toString()} icon={AlertCircle} color="purple" />
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[rgba(47,111,94,0.08)]">
          <div className="flex gap-3 items-center flex-wrap sm:flex-nowrap">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search schemes..." className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none" />
            </div>
            <div className="w-full sm:w-48">
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
                <option value="All">All Statuses</option>
                <option value="Published">Published/Open</option>
                <option value="Pending">Pending Review</option>
                {user?.role !== 'admin' && <option value="Draft">Draft</option>}
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <Btn variant="secondary" size="md" icon={Download} onClick={handleExport}>Export</Btn>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)]">
              <tr>
                {["Scheme ID", "Title", "Ministry", "Category", "Status", "Deadline", "Date", "Actions"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredSchemes.map(s => (
                <tr key={s._id || s.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                  <td className="py-3 px-4 text-xs text-[#A0B4AE] font-mono">{s.schemeId || s.id}</td>
                  <td className="py-3 px-4 font-medium text-[#1C3530] text-xs max-w-[200px] truncate">{s.title}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82] max-w-[150px] truncate">{s.ministry}</td>
                  <td className="py-3 px-4"><Badge variant="default">{s.category}</Badge></td>
                  <td className="py-3 px-4">{statusBadge(s.status)}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{s.deadline}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : (s.date || 'N/A')}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1 items-center">
                      <button className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => { setSelectedSchemeId(s._id || s.id); localStorage.setItem('detailsSourcePage', 'scheme-management'); navigate("scheme-details"); }}><Eye size={13} /></button>
                      {user?.role !== 'admin' && (
                        <>
                          <button title="Edit" className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleEditClick(s)}><Edit2 size={13} /></button>
                          <button title="Delete" className="p-1.5 rounded-lg hover:bg-red-50 text-[#6B8C82] hover:text-red-500 transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleDeleteClick(s._id || s.id)}><Trash2 size={13} /></button>
                        </>
                      )}
                      {user?.role === 'admin' && s.status === 'Pending' && (
                        <>
                          <button title="Approve" className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleApproveScheme(s._id || s.id)}>
                            <Check size={13} />
                          </button>
                          <button title="Reject" className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleRejectSchemeClick(s._id || s.id)}>
                            <X size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {showRejectModal && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-[rgba(47,111,94,0.15)] shadow-2xl max-w-md w-full p-6 space-y-4 text-left animate-in fade-in-50 zoom-in-95 duration-150">
            <div>
              <h3 className="text-lg font-bold text-[#1C3530]">Reject Scheme</h3>
              <p className="text-xs text-[#6B8C82] mt-1">Please provide the review comments explaining why this scheme is rejected.</p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1C3530]">Review Comments <span className="text-red-500">*</span></label>
              <textarea
                rows={4}
                required
                placeholder="Enter detailed reason for rejection..."
                value={reviewComments}
                onChange={e => setReviewComments(e.target.value)}
                className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="outline" size="sm" onClick={() => { setShowRejectModal(false); setRejectingSchemeId(null); setReviewComments(""); }}>Cancel</Btn>
              <Btn variant="primary" size="sm" onClick={submitRejection}>Confirm Reject</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
