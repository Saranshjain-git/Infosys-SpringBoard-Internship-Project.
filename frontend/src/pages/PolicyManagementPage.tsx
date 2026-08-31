import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Archive, Upload, Search, Filter, Download, Eye, Edit2, Trash2, Check, X, GitCompare, History, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { POLICIES as MOCK_POLICIES } from '../services/mockData';
import { INDIAN_STATES } from '../services/locationData';
import api from '../services/api';

export const PolicyManagementPage = () => {
  const { navigate, user } = useAuth();
  const { policies, createPolicy, updatePolicy, deletePolicy, fetchPolicies, setSelectedPolicyId } = usePolicy();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingPolicyId, setRejectingPolicyId] = useState<string | null>(null);
  const [reviewComments, setReviewComments] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    ministry: "",
    category: "",
    state: "National",
    status: "Draft",
    description: "",
    department: "",
    benefits: "",
    eligibility: "",
    applicationProcess: ""
  });

  const [versions, setVersions] = useState<any[]>([]);
  const [comparingVersion, setComparingVersion] = useState<any | null>(null);

  // Advanced Comparison Modal states
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareVer1, setCompareVer1] = useState<string>("current");
  const [compareVer2, setCompareVer2] = useState<string>("");

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchPolicies(true);
    const filter = localStorage.getItem('policyManagementFilter');
    if (filter) {
      setStatusFilter(filter);
      localStorage.removeItem('policyManagementFilter');
    }
  }, []);

  // Autofill department and ministry for officers when starting new or editing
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

  // Load versions when editing policy
  useEffect(() => {
    if (editingPolicyId) {
      api.get(`/policies/manage/${editingPolicyId}/versions`)
        .then(res => {
          if (res.data && res.data.success) {
            setVersions(res.data.data);
            if (res.data.data.length > 0) {
              setCompareVer2(res.data.data[0]._id);
            }
          }
        })
        .catch(err => console.error("Failed to load versions:", err));
    } else {
      setVersions([]);
      setComparingVersion(null);
    }
  }, [editingPolicyId]);

  const basePolicies = policies.length > 0 ? policies : MOCK_POLICIES;
  const displayPolicies = user?.role === 'admin'
    ? basePolicies.filter(p => p.status !== 'Draft')
    : basePolicies;

  const totalPol = displayPolicies.length;
  const activePol = displayPolicies.filter(p => p.status === 'Published' || p.status === 'Active').length;
  const pendingPol = displayPolicies.filter(p => p.status === 'Pending').length;
  const draftPol = displayPolicies.filter(p => p.status === 'Draft' || p.status === 'Rejected').length;
  const rejectedPol = displayPolicies.filter(p => p.status === 'Rejected').length;

  const handleEditClick = (p: any) => {
    setEditingPolicyId(p._id || p.id);
    setFormData({
      title: p.title || "",
      ministry: p.ministry || "",
      category: p.category || "",
      state: p.state || "National",
      status: p.status || "Draft",
      description: p.description || "",
      department: p.department || "",
      benefits: p.benefits || "",
      eligibility: Array.isArray(p.eligibility) ? p.eligibility.join(", ") : (p.eligibility || ""),
      applicationProcess: p.applicationProcess || ""
    });
    setSuccessMsg(null);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleRestoreVersion = async (versionId: string, verNumber: number) => {
    if (!window.confirm(`Are you sure you want to restore the policy to Version ${verNumber}?`)) return;
    try {
      const res = await api.post(`/policies/manage/${editingPolicyId}/versions/${versionId}/restore`);
      if (res.data && res.data.success) {
        const p = res.data.data;
        setFormData({
          title: p.title || "",
          ministry: p.ministry || "",
          category: p.category || "",
          state: p.state || "National",
          status: p.status || "Draft",
          description: p.description || "",
          department: p.department || "",
          benefits: p.benefits || "",
          eligibility: Array.isArray(p.eligibility) ? p.eligibility.join(", ") : (p.eligibility || ""),
          applicationProcess: p.applicationProcess || ""
        });
        toast.success(`Successfully restored to Version ${verNumber}!`);
        setShowCompareModal(false);
        // Refresh versions list
        const resVers = await api.get(`/policies/manage/${editingPolicyId}/versions`);
        if (resVers.data && resVers.data.success) {
          setVersions(resVers.data.data);
        }
        setComparingVersion(null);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to restore version.");
    }
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this policy?")) return;
    try {
      await deletePolicy(id);
      toast.success("Policy deleted successfully.");
      setSuccessMsg("Policy deleted successfully.");
      setErrorMsg(null);
      await fetchPolicies(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to delete policy.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

  const handleApprovePolicy = async (id: string) => {
    try {
      await updatePolicy(id, { status: 'Published' });
      toast.success("Policy approved successfully.");
      setSuccessMsg("Policy approved successfully.");
      setErrorMsg(null);
      await fetchPolicies(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to approve policy.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

  const handleRejectPolicyClick = (id: string) => {
    setRejectingPolicyId(id);
    setReviewComments("");
    setShowRejectModal(true);
  };

  const submitRejection = async () => {
    if (!reviewComments.trim()) {
      toast.error("Review comments are required to reject a policy.");
      return;
    }
    if (!rejectingPolicyId) return;
    try {
      await updatePolicy(rejectingPolicyId, {
        status: 'Rejected',
        reviewComments: reviewComments.trim()
      });
      toast.success("Policy rejected successfully.");
      setSuccessMsg("Policy rejected successfully.");
      setErrorMsg(null);
      setShowRejectModal(false);
      setRejectingPolicyId(null);
      setReviewComments("");
      await fetchPolicies(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to reject policy.";
      toast.error(msg);
      setErrorMsg(msg);
      setSuccessMsg(null);
    }
  };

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
      if (!formData.title || !formData.description || !formData.ministry || !formData.category || !formData.department || !formData.benefits || !formData.applicationProcess) {
        const msg = "Please fill in all required fields.";
        toast.error(msg);
        setErrorMsg(msg);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        status: statusVal,
        eligibility: formData.eligibility ? formData.eligibility.split(",").map(item => item.trim()).filter(Boolean) : []
      };

      if (editingPolicyId) {
        await updatePolicy(editingPolicyId, payload);
        if (statusVal === 'Pending') {
          toast.success("Policy submitted for review.");
        } else if (statusVal === 'Draft') {
          toast.success("Policy saved as Draft successfully.");
        } else {
          toast.success("Policy updated successfully.");
        }
        setSuccessMsg("Policy updated successfully.");
      } else {
        await createPolicy(payload);
        if (statusVal === 'Pending') {
          toast.success("Policy submitted for review.");
        } else if (statusVal === 'Draft') {
          toast.success("Policy saved as Draft successfully.");
        } else {
          toast.success("Policy created successfully.");
        }
        setSuccessMsg("Policy created successfully.");
      }

      setShowForm(false);
      setEditingPolicyId(null);
      setFormData({
        title: "",
        ministry: "",
        category: "",
        state: "National",
        status: "Draft",
        description: "",
        department: "",
        benefits: "",
        eligibility: "",
        applicationProcess: ""
      });

      await fetchPolicies(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Operation failed.";
      toast.error(msg);
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  const filteredPolicies = displayPolicies.filter(p =>
    (!search || p.title.toLowerCase().includes(search.toLowerCase()) || p.policyId?.toLowerCase().includes(search.toLowerCase())) &&
    (statusFilter === "All" || p.status === statusFilter)
  );

  const handleExport = async () => {
    if (!filteredPolicies || filteredPolicies.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = ["Policy ID", "Title", "Ministry", "Category", "Status", "Date", "Views"];
    const rows = filteredPolicies.map(p => [
      p.policyId || p._id || p.id,
      p.title,
      p.ministry,
      p.category,
      p.status,
      p.createdAt ? new Date(p.createdAt).toLocaleDateString() : (p.date || 'N/A'),
      p.views || 0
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
    link.setAttribute("download", `policy_list_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    try {
      await api.post('/notifications', {
        type: 'system',
        title: 'Export Completed',
        message: 'Policies list exported successfully.',
        priority: 'low'
      });
    } catch (e) {
      console.warn("Failed to create export notification in DB", e);
    }

    toast.success("Policies list exported successfully.");
  };

  // Helper to extract clean content representation of a version for diff analysis
  const getVersionContent = (verIdOrCurrent: string) => {
    if (verIdOrCurrent === 'current') {
      return {
        label: 'Current Draft (Editing)',
        versionNumber: 'Current',
        title: formData.title,
        description: formData.description,
        category: formData.category,
        ministry: formData.ministry,
        department: formData.department,
        state: formData.state,
        eligibility: formData.eligibility,
        benefits: formData.benefits,
        applicationProcess: formData.applicationProcess,
        status: formData.status
      };
    }

    const found = versions.find(v => v._id === verIdOrCurrent);
    if (!found) return null;

    return {
      label: `Version ${found.version} (${new Date(found.createdAt).toLocaleDateString()})`,
      versionNumber: found.version,
      versionId: found._id,
      title: found.title,
      description: found.description,
      category: found.category,
      ministry: found.ministry,
      department: found.department,
      state: found.state,
      eligibility: Array.isArray(found.eligibility) ? found.eligibility.join(", ") : found.eligibility,
      benefits: found.benefits,
      applicationProcess: found.applicationProcess,
      status: found.status
    };
  };

  const v1Data = getVersionContent(compareVer1);
  const v2Data = getVersionContent(compareVer2);

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Policy Management</h2>
          <p className="text-sm text-[#6B8C82]">Create, manage and publish government policies</p>
        </div>
        {user?.role !== 'admin' && (
          <Btn variant="primary" size="md" icon={Plus} onClick={() => {
            setEditingPolicyId(null);
            setFormData({
              title: "",
              ministry: "",
              category: "",
              state: "National",
              status: "Draft",
              description: "",
              department: "",
              benefits: "",
              eligibility: "",
              applicationProcess: ""
            });
            setSuccessMsg(null);
            setErrorMsg(null);
            setShowForm(!showForm);
          }}>
            {showForm ? "Cancel" : "New Policy"}
          </Btn>
        )}
      </div>

      {showForm && (
        <Card className="p-6 border-[#2F6F5E]/20">
          <h3 className="font-semibold text-[#1C3530] mb-4">
            {editingPolicyId ? "Edit Policy" : "Create New Policy"}
          </h3>
          {editingPolicyId && displayPolicies.find(p => (p._id || p.id) === editingPolicyId)?.status === 'Rejected' && displayPolicies.find(p => (p._id || p.id) === editingPolicyId)?.reviewComments && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex flex-col gap-1">
              <strong className="font-semibold">Previous Rejection Reason:</strong>
              <span>{displayPolicies.find(p => (p._id || p.id) === editingPolicyId)?.reviewComments}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input label="Policy Title" placeholder="Enter policy title" className="sm:col-span-2" value={formData.title} onChange={v => setFormData({ ...formData, title: v })} />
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
            <Select label="State / Scope" value={formData.state} onChange={v => setFormData({ ...formData, state: v })} options={[
              { value: "National", label: "National (All India)" },
              ...INDIAN_STATES.map(s => ({ value: s, label: s }))
            ]} />
            <Input label="Benefits" placeholder="Enter benefits" value={formData.benefits} onChange={v => setFormData({ ...formData, benefits: v })} />
            <Input label="Eligibility Criteria (Comma separated)" placeholder="e.g. Age 18+, Income below 1.2L" value={formData.eligibility} onChange={v => setFormData({ ...formData, eligibility: v })} />
            <Input label="Application Process" placeholder="e.g. Apply online through portal" value={formData.applicationProcess} onChange={v => setFormData({ ...formData, applicationProcess: v })} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Policy Description</label>
            <textarea rows={4} placeholder="Describe the policy objectives, scope and key provisions..."
              value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 resize-none" />
          </div>

          {editingPolicyId && versions.length > 0 && (
            <div className="mb-4 pt-4 border-t border-[rgba(47,111,94,0.1)]">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-xs text-[#1C3530] flex items-center gap-1.5">
                  <History size={14} className="text-[#2F6F5E]" />
                  Policy Version History
                </h4>
                <button type="button" onClick={() => setShowCompareModal(true)} className="text-[#2F6F5E] hover:text-[#1d5246] text-xs font-bold flex items-center gap-1 bg-transparent border-0 cursor-pointer">
                  <GitCompare size={13} />
                  Advanced Comparison Mode
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2">
                  {versions.map(v => (
                    <div key={v._id} className="p-2.5 rounded-xl border border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[#1C3530]">Version {v.version}</p>
                        <p className="text-[#6B8C82] text-[10px]">{new Date(v.createdAt).toLocaleString()}</p>
                        <p className="text-[#6B8C82] text-[10px] font-semibold">By: {v.updatedBy?.name || 'Unknown'}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <Btn variant="ghost" size="sm" onClick={() => setComparingVersion(v)}>Compare</Btn>
                        <Btn variant="outline" size="sm" onClick={() => handleRestoreVersion(v._id, v.version)}>Restore</Btn>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.1)] text-xs min-h-[120px] max-h-[160px] overflow-y-auto">
                  {comparingVersion ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center pb-1.5 border-b border-[rgba(47,111,94,0.08)]">
                        <span className="font-bold text-[#2F6F5E]">Comparing with Version {comparingVersion.version}</span>
                        <button onClick={() => setComparingVersion(null)} className="text-red-500 font-semibold cursor-pointer border-0 bg-transparent text-[10px]">Clear</button>
                      </div>
                      <div>
                        <span className="block font-semibold text-[#1C3530]">Title</span>
                        <div className="grid grid-cols-2 gap-2 mt-1 text-[10px]">
                          <div className={`p-1.5 rounded ${comparingVersion.title !== formData.title ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'}`}>v{comparingVersion.version}: {comparingVersion.title}</div>
                          <div className={`p-1.5 rounded ${comparingVersion.title !== formData.title ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'}`}>Current: {formData.title}</div>
                        </div>
                      </div>
                      <div>
                        <span className="block font-semibold text-[#1C3530]">Description</span>
                        <div className="grid grid-cols-2 gap-2 mt-1 text-[10px]">
                          <div className={`p-1.5 rounded ${comparingVersion.description !== formData.description ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'}`}>v{comparingVersion.version}: {comparingVersion.description}</div>
                          <div className={`p-1.5 rounded ${comparingVersion.description !== formData.description ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'}`}>Current: {formData.description}</div>
                        </div>
                      </div>
                      <div>
                        <span className="block font-semibold text-[#1C3530]">Benefits</span>
                        <div className="grid grid-cols-2 gap-2 mt-1 text-[10px]">
                          <div className={`p-1.5 rounded ${comparingVersion.benefits !== formData.benefits ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'}`}>v{comparingVersion.version}: {comparingVersion.benefits}</div>
                          <div className={`p-1.5 rounded ${comparingVersion.benefits !== formData.benefits ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'}`}>Current: {formData.benefits}</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-[#6B8C82] text-center italic py-4">
                      Select a version from the left list to run a quick compare.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 border-t border-[rgba(47,111,94,0.08)] pt-4">
            <Btn variant="outline" size="md" icon={Archive} onClick={() => handleSave('Draft')} disabled={saving}>
              {saving ? "Saving..." : "Save Draft"}
            </Btn>
            <Btn variant="primary" size="md" icon={Upload} onClick={() => handleSave(user?.role === 'government' ? 'Pending' : 'Published')} disabled={saving}>
              {saving ? "Submitting..." : "Submit for Review"}
            </Btn>
          </div>
        </Card>
      )}

      {successMsg && <div className="p-3 bg-green-50 text-green-700 rounded-xl text-xs font-semibold">{successMsg}</div>}
      {errorMsg && <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold">{errorMsg}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {(user?.role === 'admin'
          ? [
              { label: "Total Policies", value: totalPol.toString(), color: "bg-[#E7F3EF] text-[#2F6F5E]" },
              { label: "Active", value: activePol.toString(), color: "bg-green-50 text-green-600" },
              { label: "Pending Review", value: pendingPol.toString(), color: "bg-amber-50 text-amber-600" },
              { label: "Rejected Policies", value: rejectedPol.toString(), color: "bg-red-50 text-red-600" },
            ]
          : [
              { label: "Total Policies", value: totalPol.toString(), color: "bg-[#E7F3EF] text-[#2F6F5E]" },
              { label: "Active", value: activePol.toString(), color: "bg-green-50 text-green-600" },
              { label: "Pending Review", value: pendingPol.toString(), color: "bg-amber-50 text-amber-600" },
              { label: "Archived/Draft", value: draftPol.toString(), color: "bg-gray-50 text-gray-500" },
            ]
        ).map(s => (
          <Card key={s.label} className="p-4">
            <p className={`text-xl font-bold ${s.color.split(" ")[1]}`}>{s.value}</p>
            <p className="text-xs text-[#6B8C82] mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <Card className="p-4">
        <div className="flex gap-3 items-center flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search policies..."
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20" />
          </div>
          <div className="w-full sm:w-48">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530] font-medium cursor-pointer">
              <option value="All">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Pending">Pending Review</option>
              {user?.role !== 'admin' && <option value="Draft">Draft</option>}
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <Btn variant="secondary" size="md" icon={Download} onClick={handleExport}>Export</Btn>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)]">
              <tr>
                {["Policy ID", "Title", "Ministry", "Category", "Status", "Date", "Views", "Actions"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredPolicies.map(p => (
                <tr key={p._id || p.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                  <td className="py-3 px-4 text-xs text-[#A0B4AE] font-mono">{p.policyId || p.id}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#1C3530] text-xs max-w-[200px] truncate">{p.title}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82] max-w-[150px] truncate">{p.ministry}</td>
                  <td className="py-3 px-4"><Badge variant="default">{p.category}</Badge></td>
                  <td className="py-3 px-4">{statusBadge(p.status)}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : (p.date || 'N/A')}</td>
                  <td className="py-3 px-4 text-xs text-[#6B8C82]">{p.views?.toLocaleString() || 0}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1 items-center">
                      <button className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => { setSelectedPolicyId(p._id || p.id); localStorage.setItem('detailsSourcePage', 'policy-management'); navigate("policy-details"); }}><Eye size={13} /></button>
                      {user?.role !== 'admin' && (
                        <>
                          <button title="Edit" className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleEditClick(p)}><Edit2 size={13} /></button>
                          <button title="Delete" className="p-1.5 rounded-lg hover:bg-red-50 text-[#6B8C82] hover:text-red-500 transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleDeleteClick(p._id || p.id)}><Trash2 size={13} /></button>
                        </>
                      )}
                      {user?.role === 'admin' && p.status === 'Pending' && (
                        <>
                          <button title="Approve" className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleApprovePolicy(p._id || p.id)}>
                            <Check size={13} />
                          </button>
                          <button title="Reject" className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors cursor-pointer border-0 bg-transparent" onClick={() => handleRejectPolicyClick(p._id || p.id)}>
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
        <div className="flex items-center justify-between px-4 py-3 bg-[#FAFAF7] border-t border-[rgba(47,111,94,0.08)]">
          <p className="text-xs text-[#6B8C82]">Showing 1-{displayPolicies.length} of {displayPolicies.length} policies</p>
        </div>
      </Card>

      {showRejectModal && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-[rgba(47,111,94,0.15)] shadow-2xl max-w-md w-full p-6 space-y-4 text-left animate-in fade-in-50 zoom-in-95 duration-150">
            <div>
              <h3 className="text-lg font-bold text-[#1C3530]">Reject Policy</h3>
              <p className="text-xs text-[#6B8C82] mt-1">Please provide the review comments explaining why this policy is rejected.</p>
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
              <Btn variant="outline" size="sm" onClick={() => { setShowRejectModal(false); setRejectingPolicyId(null); setReviewComments(""); }}>Cancel</Btn>
              <Btn variant="primary" size="sm" onClick={submitRejection}>Confirm Reject</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Version Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 bg-[#1C3530]/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[rgba(47,111,94,0.15)] shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col text-left overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-4 bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <GitCompare size={18} className="text-[#2F6F5E]" />
                <h3 className="text-sm font-bold text-[#1C3530]">Advanced Policy Version Comparison</h3>
              </div>
              <button onClick={() => setShowCompareModal(false)} className="text-[#6B8C82] hover:text-[#1C3530] cursor-pointer bg-transparent border-0"><X size={18} /></button>
            </div>

            {/* Version Selectors Bar */}
            <div className="p-4 bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)] flex gap-4 items-center flex-wrap sm:flex-nowrap">
              <div className="flex-1 flex gap-2 items-center">
                <span className="text-xs font-semibold text-[#6B8C82] uppercase tracking-wider">Side A</span>
                <select value={compareVer1} onChange={e => setCompareVer1(e.target.value)}
                  className="flex-1 h-9 px-3 text-xs bg-white rounded-lg border border-[rgba(47,111,94,0.15)] text-[#1C3530] font-semibold cursor-pointer">
                  <option value="current">Current Draft (Editing)</option>
                  {versions.map(v => (
                    <option key={`v1_${v._id}`} value={v._id}>Version {v.version} (v{v.version})</option>
                  ))}
                </select>
              </div>

              <div className="w-10 h-10 flex items-center justify-center text-[#6B8C82] flex-shrink-0">
                <ArrowLeftRight size={16} />
              </div>

              <div className="flex-1 flex gap-2 items-center">
                <span className="text-xs font-semibold text-[#6B8C82] uppercase tracking-wider">Side B</span>
                <select value={compareVer2} onChange={e => setCompareVer2(e.target.value)}
                  className="flex-1 h-9 px-3 text-xs bg-white rounded-lg border border-[rgba(47,111,94,0.15)] text-[#1C3530] font-semibold cursor-pointer">
                  <option value="current">Current Draft (Editing)</option>
                  {versions.map(v => (
                    <option key={`v2_${v._id}`} value={v._id}>Version {v.version} (v{v.version})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comparative Content Panel */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAFAF7]">
              {v1Data && v2Data ? (
                <div className="space-y-4">
                  {[
                    { field: "Title", val1: v1Data.title, val2: v2Data.title },
                    { field: "Category", val1: v1Data.category, val2: v2Data.category },
                    { field: "Ministry", val1: v1Data.ministry, val2: v2Data.ministry },
                    { field: "Department", val1: v1Data.department, val2: v2Data.department },
                    { field: "Scope / State", val1: v1Data.state, val2: v2Data.state },
                    { field: "Description", val1: v1Data.description, val2: v2Data.description },
                    { field: "Eligibility Criteria", val1: v1Data.eligibility, val2: v2Data.eligibility },
                    { field: "Benefits", val1: v1Data.benefits, val2: v2Data.benefits },
                    { field: "Application Process", val1: v1Data.applicationProcess, val2: v2Data.applicationProcess },
                    { field: "Status", val1: v1Data.status, val2: v2Data.status }
                  ].map(row => {
                    const isDiff = row.val1 !== row.val2;
                    return (
                      <div key={row.field} className="grid grid-cols-1 md:grid-cols-12 gap-3 pb-3 border-b border-[rgba(47,111,94,0.05)] last:border-0 last:pb-0">
                        <div className="md:col-span-2">
                          <span className="text-[10px] font-bold text-[#6B8C82] uppercase tracking-wider block mt-1">{row.field}</span>
                          {isDiff && <Badge variant="default" className="mt-1 bg-amber-50 text-amber-700 border-amber-200">Changed</Badge>}
                        </div>

                        {/* Side A */}
                        <div className={`md:col-span-5 p-3 rounded-xl border text-xs leading-relaxed ${isDiff ? 'bg-red-50/50 border-red-100/70 text-red-950 font-medium' : 'bg-white border-[rgba(47,111,94,0.06)] text-[#1C3530]'}`}>
                          {row.field === "Status" ? statusBadge(row.val1) : (row.val1 || <span className="italic text-gray-400">Empty</span>)}
                        </div>

                        {/* Side B */}
                        <div className={`md:col-span-5 p-3 rounded-xl border text-xs leading-relaxed ${isDiff ? 'bg-green-50/50 border-green-100/70 text-green-950 font-medium' : 'bg-white border-[rgba(47,111,94,0.06)] text-[#1C3530]'}`}>
                          {row.field === "Status" ? statusBadge(row.val2) : (row.val2 || <span className="italic text-gray-400">Empty</span>)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-[#6B8C82] italic">
                  Select two valid versions to display the comparison matrix.
                </div>
              )}
            </div>

            {/* Footer Control Actions */}
            <div className="p-4 bg-[#FAFAF7] border-t border-[rgba(47,111,94,0.08)] flex justify-between items-center gap-3">
              <div className="flex gap-2">
                {compareVer1 !== 'current' && v1Data && (
                  <Btn variant="outline" size="sm" onClick={() => handleRestoreVersion(v1Data.versionId!, v1Data.versionNumber as number)}>
                    Rollback to {v1Data.versionNumber === 'Current' ? 'Current' : `Version ${v1Data.versionNumber}`}
                  </Btn>
                )}
                {compareVer2 !== 'current' && v2Data && (
                  <Btn variant="primary" size="sm" onClick={() => handleRestoreVersion(v2Data.versionId!, v2Data.versionNumber as number)}>
                    Rollback to {v2Data.versionNumber === 'Current' ? 'Current' : `Version ${v2Data.versionNumber}`}
                  </Btn>
                )}
              </div>
              <Btn variant="secondary" size="sm" onClick={() => setShowCompareModal(false)}>Close Comparison</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
