import React, { useState, useEffect } from 'react';
import { ChevronLeft, FileText, Bookmark, Download, CheckCircle, AlertCircle, FileCheck, ChevronRight, BookmarkCheck, Loader, Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { POLICIES as MOCK_POLICIES } from '../services/mockData';
import api from '../services/api';
import { toast } from 'sonner';

export const PolicyDetailsPage = () => {
  const { navigate, user } = useAuth();
  const { policies, selectedPolicyId, savePolicy, unsavePolicy, savedPolicies } = usePolicy();
  const [activeTab, setActiveTab] = useState("overview");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const [policy, setPolicy] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const policyIdToView = selectedPolicyId || localStorage.getItem('selectedPolicyId');

  useEffect(() => {
    if (selectedPolicyId) {
      localStorage.setItem('selectedPolicyId', selectedPolicyId);
    }
  }, [selectedPolicyId]);

  useEffect(() => {
    const loadPolicyDetails = async () => {
      if (!policyIdToView) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get(`/policies/${policyIdToView}`);
        if (res.data && res.data.success) {
          setPolicy(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load policy details:", err);
      } finally {
        setLoading(false);
      }
    };
    loadPolicyDetails();
  }, [policyIdToView]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center flex flex-col items-center justify-center gap-2">
        <Loader className="animate-spin text-[#2F6F5E]" size={28} />
        <span className="text-sm text-[#6B8C82]">Loading policy details...</span>
      </div>
    );
  }

  const localPolicy = policies.find(p => p.id === policyIdToView || p._id === policyIdToView) || policies[0] || MOCK_POLICIES[0];
  const activePolicy = policy || localPolicy;

  // Officer / Admin View
  if (user?.role === 'government' || user?.role === 'admin') {
    const handleBack = () => {
      const source = localStorage.getItem('detailsSourcePage');
      if (source === 'government-dashboard') {
        navigate("government-dashboard");
      } else {
        navigate("policy-management");
      }
    };

    return (
      <div className="max-w-4xl mx-auto space-y-5 text-left font-sans animate-fade-in">
        <button onClick={handleBack} className="flex items-center gap-1.5 text-sm text-[#6B8C82] hover:text-[#2F6F5E] transition-colors mb-2 bg-transparent border-0 cursor-pointer">
          <ChevronLeft size={14} /> Back
        </button>

        {/* Header Card */}
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4 flex-col sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                <FileText size={26} className="text-[#2F6F5E]" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-[#A0B4AE] font-medium">{activePolicy.policyId || activePolicy.id || activePolicy._id}</span>
                  {statusBadge(activePolicy.status)}
                  <Badge variant="default">{activePolicy.category}</Badge>
                </div>
                <h1 className="text-xl font-bold text-[#1C3530] mb-1">{activePolicy.title}</h1>
                <p className="text-sm text-[#6B8C82]">{activePolicy.ministry}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#FAFAF7] rounded-xl">
            {[
              { label: "Department", value: activePolicy.department || "N/A" },
              { label: "State / Scope", value: activePolicy.state || "National" },
              { label: "Created Date", value: activePolicy.createdAt ? new Date(activePolicy.createdAt).toLocaleDateString() : 'N/A' },
              { label: "Last Updated", value: activePolicy.updatedAt ? new Date(activePolicy.updatedAt).toLocaleDateString() : 'N/A' },
            ].map(m => (
              <div key={m.label}>
                <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">{m.label}</p>
                <p className="text-sm font-medium text-[#1C3530]">{m.value}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-[#2F6F5E]">{activePolicy.views?.toLocaleString() || '0'}</p>
            <p className="text-xs text-[#6B8C82] mt-1">Total Views</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-[#D4A373]">{(activePolicy.applicationsCount || activePolicy.applications || 0).toLocaleString()}</p>
            <p className="text-xs text-[#6B8C82] mt-1">Total Applications</p>
          </Card>
        </div>

        {/* Admin Comments */}
        {activePolicy.status === 'Rejected' && activePolicy.reviewComments && (
          <Card className="p-5 border-red-200 bg-red-50/50">
            <h3 className="font-semibold text-red-950 text-sm mb-2 flex items-center gap-1.5">
              <AlertCircle size={16} className="text-red-600" /> Admin Rejection Comments
            </h3>
            <p className="text-sm text-red-900 font-medium italic">&quot;{activePolicy.reviewComments}&quot;</p>
          </Card>
        )}

        {/* Policy Details */}
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Policy Overview</h3>
            <p className="text-sm text-[#6B8C82] leading-relaxed">{activePolicy.description}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Key Benefits</h3>
            <div className="bg-[#E7F3EF] rounded-xl p-4">
              <p className="text-sm text-[#2F6F5E] font-medium">{activePolicy.benefits}</p>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Eligibility Criteria</h3>
            <div className="space-y-2">
              {activePolicy.eligibility && activePolicy.eligibility.length > 0 ? (
                activePolicy.eligibility.map((e: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-[#FAFAF7] rounded-xl">
                    <div className="w-6 h-6 rounded-full bg-[#E7F3EF] flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-[#2F6F5E]">{i + 1}</div>
                    <p className="text-sm text-[#6B8C82]">{e}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#6B8C82]">No specific eligibility requirements listed.</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Application Process</h3>
            <p className="text-sm text-[#6B8C82] leading-relaxed">{activePolicy.applicationProcess}</p>
          </div>
        </Card>
      </div>
    );
  }

  // Citizen / Public View
  const tabs = ["overview", "eligibility", "application", "documents", "related"];
  const isSaved = savedPolicies.some(sp => sp.id === activePolicy.id || sp._id === activePolicy._id || sp.id === activePolicy._id);

  const handleSaveToggle = async () => {
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }
    if (user?.role !== 'citizen') return;
    const targetId = activePolicy._id || activePolicy.id;
    if (isSaved) {
      await unsavePolicy(targetId);
    } else {
      await savePolicy(targetId);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const targetId = activePolicy._id || activePolicy.id;
      const response = await api.get(`/policies/${targetId}/pdf`, { responseType: 'blob' });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `policy-${activePolicy.policyId || 'detail'}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Policy details PDF downloaded successfully.");
    } catch (error) {
      console.error("Failed to download PDF:", error);
      toast.error("Failed to download policy details PDF.");
    }
  };

  const handleBack = () => {
    if (!user) {
      navigate("public-policies");
      return;
    }
    const source = localStorage.getItem('detailsSourcePage');
    if (source === 'citizen-dashboard') {
      navigate("citizen-dashboard");
    } else if (source === 'saved-policies') {
      navigate("saved-policies");
    } else if (source === 'schemes' || source === 'scheme-details') {
      navigate("scheme-details");
    } else {
      navigate("policy-search");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 text-left font-sans">
      <button onClick={handleBack} className="flex items-center gap-1.5 text-sm text-[#6B8C82] hover:text-[#2F6F5E] transition-colors mb-2 bg-transparent border-0 cursor-pointer">
        <ChevronLeft size={14} /> Back
      </button>

      {/* Header Card */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4 flex-col sm:flex-row">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
              <FileText size={26} className="text-[#2F6F5E]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-[#A0B4AE] font-medium">{activePolicy.policyId || activePolicy.id}</span>
                {statusBadge(activePolicy.status)}
                <Badge variant="default">{activePolicy.category}</Badge>
              </div>
              <h1 className="text-xl font-bold text-[#1C3530] mb-1">{activePolicy.title}</h1>
              <p className="text-sm text-[#6B8C82]">{activePolicy.ministry}</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {(!user || user?.role === 'citizen') && (
              <Btn variant={isSaved ? "secondary" : "ghost"} size="sm" icon={isSaved ? BookmarkCheck : Bookmark} onClick={handleSaveToggle}>
                {isSaved ? "Saved" : "Save"}
              </Btn>
            )}
            <Btn variant="secondary" size="sm" icon={Download} onClick={handleDownloadPDF}>
              Download PDF
            </Btn>
            <Btn variant="primary" size="sm" onClick={() => {
              if (!user) {
                setShowAuthPrompt(true);
              } else {
                navigate("eligibility-checker");
              }
            }} icon={CheckCircle}>Check Eligibility</Btn>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#FAFAF7] rounded-xl">
          {[
            { label: "Department", value: activePolicy.department || "N/A" },
            { label: "State / Scope", value: activePolicy.state || "National" },
            { label: "Published Date", value: activePolicy.date || "N/A" },
            { label: "Last Updated", value: activePolicy.updatedAt ? new Date(activePolicy.updatedAt).toLocaleDateString() : "N/A" },
          ].map(m => (
            <div key={m.label}>
              <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">{m.label}</p>
              <p className="text-sm font-medium text-[#1C3530]">{m.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-[#2F6F5E]">{activePolicy.views?.toLocaleString() || '0'}</p>
          <p className="text-xs text-[#6B8C82] mt-1">Total Views</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-[#D4A373]">{(activePolicy.applications || activePolicy.applicationsCount || 0).toLocaleString()}</p>
          <p className="text-xs text-[#6B8C82] mt-1">Applications</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-[#1C3530]">4.8/5</p>
          <p className="text-xs text-[#6B8C82] mt-1">Citizen Rating</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#F0F5F3] p-1 rounded-xl w-full overflow-x-auto">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`flex-1 min-w-0 py-2 px-3 rounded-lg text-xs font-semibold capitalize transition-all whitespace-nowrap cursor-pointer border-0 ${activeTab === t ? "bg-white text-[#2F6F5E] shadow-sm" : "text-[#6B8C82] bg-transparent"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {activePolicy.reviewHistory && activePolicy.reviewHistory.length > 0 && (
            <Card className="p-5 border-amber-200 bg-amber-50/50">
              <h3 className="font-semibold text-amber-900 text-sm mb-3 flex items-center gap-1.5">
                <AlertCircle size={16} className="text-amber-500" /> Review History & Comments
              </h3>
              <div className="space-y-3">
                {activePolicy.reviewHistory.map((h: any, idx: number) => (
                  <div key={idx} className="text-xs border-l-2 border-amber-200 pl-3 py-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-amber-800">{h.status}</span>
                      <span className="text-amber-600/70">{h.updatedAt ? new Date(h.updatedAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    {h.comments && <p className="text-amber-700 font-medium italic mt-0.5">&quot;{h.comments}&quot;</p>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <div>
              <h3 className="font-semibold text-[#1C3530] mb-2">Policy Overview</h3>
              <p className="text-sm text-[#6B8C82] leading-relaxed">{activePolicy.description}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#1C3530] mb-2">Key Benefits</h3>
              <div className="bg-[#E7F3EF] rounded-xl p-4">
                <p className="text-sm text-[#2F6F5E] font-medium">{activePolicy.benefits || "Direct financial support and guidance."}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-[#1C3530] mb-2">Objectives</h3>
              <ul className="space-y-2">
                {[
                  "Ensure safety and secure development standards across sectors",
                  "Promote accessibility of resources to eligible populations",
                  "Support the growth of standard practices and public compliance"
                ].map(obj => (
                  <li key={obj} className="flex items-start gap-2 text-sm text-[#6B8C82]">
                    <CheckCircle size={15} className="text-[#2F6F5E] mt-0.5 flex-shrink-0" />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "eligibility" && (
        <Card className="p-6">
          <h3 className="font-semibold text-[#1C3530] mb-4">Eligibility Criteria</h3>
          <div className="space-y-3">
            {activePolicy.eligibility && activePolicy.eligibility.length > 0 ? (
              activePolicy.eligibility.map((e: string, i: number) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-[#FAFAF7] rounded-xl">
                  <div className="w-6 h-6 rounded-full bg-[#E7F3EF] flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-[#2F6F5E]">{i + 1}</div>
                  <p className="text-sm text-[#6B8C82]">{e}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#6B8C82]">No specific eligibility requirements listed.</p>
            )}
          </div>
          <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
            <div className="flex gap-2">
              <AlertCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700"><strong>Note:</strong> Government servants, income taxpayers, and institutional land holders are not eligible for this scheme.</p>
            </div>
          </div>
          <Btn variant="primary" size="md" className="mt-4" onClick={() => {
            if (!user) {
              setShowAuthPrompt(true);
            } else {
              navigate("eligibility-checker");
            }
          }} icon={CheckCircle}>Check My Eligibility</Btn>
        </Card>
      )}

      {activeTab === "application" && (
        <Card className="p-6">
          <h3 className="font-semibold text-[#1C3530] mb-4">Application Process</h3>
          <div className="space-y-4 font-sans">
            {[
              { step: "1", title: "Visit Portal or CSC", desc: "Go to the official government dashboard or your nearest Common Service Centre (CSC)" },
              { step: "2", title: "Complete Registration", desc: "Fill in personal, bank, and demographic profile details linked with Aadhaar" },
              { step: "3", title: "Document Submission", desc: "Submit required verified files, certificates, and ID cards" },
              { step: "4", title: "Verification", desc: "Concerned department officer reviews and approves your eligibility" }
            ].map(s => (
              <div key={s.step} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-[#2F6F5E] text-white text-sm font-bold flex items-center justify-center flex-shrink-0">{s.step}</div>
                <div>
                  <p className="font-medium text-[#1C3530] text-sm">{s.title}</p>
                  <p className="text-xs text-[#6B8C82] mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "documents" || activeTab === "related") && (
        <Card className="p-6">
          {activeTab === "documents" ? (
            <>
              <h3 className="font-semibold text-[#1C3530] mb-4">Required Documents</h3>
              <div className="space-y-3">
                {["Aadhaar Card (mandatory)", "Income certificate", "Bank passbook", "Mobile number linked to Aadhaar"].map(doc => (
                  <div key={doc} className="flex items-center gap-3 p-3 bg-[#FAFAF7] rounded-xl">
                    <FileCheck size={16} className="text-[#2F6F5E]" />
                    <span className="text-sm text-[#6B8C82]">{doc}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3 className="font-semibold text-[#1C3530] mb-4">Related Policies & Schemes</h3>
              <div className="space-y-3">
                {policies.slice(0, 3).map(p => (
                  <div key={p.id || p._id} className="flex items-center gap-3 p-3 bg-[#FAFAF7] rounded-xl cursor-pointer hover:bg-[#E7F3EF] transition-colors" onClick={() => { setSelectedPolicyId(p._id || p.id); navigate("policy-details"); }}>
                    <div className="w-9 h-9 rounded-lg bg-[#E7F3EF] flex items-center justify-center"><FileText size={16} className="text-[#2F6F5E]" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1C3530] truncate">{p.title}</p>
                      <p className="text-xs text-[#6B8C82]">{p.ministry}</p>
                    </div>
                    <ChevronRight size={14} className="text-[#A0B4AE]" />
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      )}

      {/* Auth Prompt Modal */}
      {showAuthPrompt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative flex flex-col gap-4 text-center shadow-2xl border border-[#2F6F5E]/10">
            <button className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[#E7F3EF] bg-transparent border-0 cursor-pointer" onClick={() => setShowAuthPrompt(false)}>
              <X size={16} className="text-[#6B8C82]" />
            </button>
            <div className="w-12 h-12 rounded-full bg-[#E7F3EF] flex items-center justify-center mx-auto text-[#2F6F5E] mb-2">
              <Lock size={20} />
            </div>
            <h3 className="text-lg font-bold text-[#1C3530]">Sign in to continue</h3>
            <p className="text-sm text-[#6B8C82]">Please sign in or create an account to use this feature.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Btn variant="outline" className="flex-1 justify-center py-2 text-sm font-semibold rounded-xl" onClick={() => navigate("login")}>Sign In</Btn>
              <Btn variant="primary" className="flex-1 justify-center py-2 text-sm font-semibold rounded-xl" onClick={() => navigate("register")}>Get Started</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
