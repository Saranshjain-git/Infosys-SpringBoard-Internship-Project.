import React, { useEffect, useState } from 'react';
import { Eye, Users, Bookmark, FileText, Calendar, Trash2, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { toast } from 'sonner';

export const SavedPoliciesPage = () => {
  const { navigate } = useAuth();
  const { 
    savedPolicies, 
    fetchSavedPolicies, 
    setSelectedPolicyId, 
    unsavePolicy,
    savedSchemes,
    fetchSavedSchemes,
    setSelectedSchemeId,
    unsaveScheme
  } = usePolicy();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"policies" | "schemes">("policies");

  useEffect(() => {
    const loadSaved = async () => {
      setLoading(true);
      await Promise.all([fetchSavedPolicies(), fetchSavedSchemes()]);
      setLoading(false);
    };
    loadSaved();
  }, []);

  const handlePolicyClick = (policyId: string) => {
    setSelectedPolicyId(policyId);
    localStorage.setItem('detailsSourcePage', 'saved-policies');
    navigate("policy-details");
  };

  const handleSchemeClick = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    localStorage.setItem('detailsSourcePage', 'saved-policies');
    navigate("scheme-details");
  };

  const handleRemove = async (e: React.MouseEvent, policyId: string) => {
    e.stopPropagation();
    try {
      await unsavePolicy(policyId);
      toast.success("Policy removed from saved bookmarks.");
    } catch (err) {
      console.warn("Failed to remove saved policy", err);
      toast.error("Failed to remove policy.");
    }
  };

  const handleRemoveScheme = async (e: React.MouseEvent, schemeId: string) => {
    e.stopPropagation();
    try {
      await unsaveScheme(schemeId);
      toast.success("Scheme removed from saved bookmarks.");
    } catch (err) {
      console.warn("Failed to remove saved scheme", err);
      toast.error("Failed to remove scheme.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 text-left font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Saved Policies</h2>
          <p className="text-sm text-[#6B8C82]">Manage and quickly access your bookmarked government policies and schemes</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-[#F0F5F3] rounded-xl p-1 gap-1">
            <button onClick={() => setView("grid")} className={`p-1.5 rounded-lg transition-colors cursor-pointer ${view === "grid" ? "bg-white shadow-sm text-[#2F6F5E]" : "text-[#6B8C82]"}`}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><rect x="0" y="0" width="7" height="7" rx="1.5"/><rect x="9" y="0" width="7" height="7" rx="1.5"/><rect x="0" y="9" width="7" height="7" rx="1.5"/><rect x="9" y="9" width="7" height="7" rx="1.5"/></svg>
            </button>
            <button onClick={() => setView("list")} className={`p-1.5 rounded-lg transition-colors cursor-pointer ${view === "list" ? "bg-white shadow-sm text-[#2F6F5E]" : "text-[#6B8C82]"}`}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><rect x="0" y="1" width="16" height="2.5" rx="1.25"/><rect x="0" y="6.75" width="16" height="2.5" rx="1.25"/><rect x="0" y="12.5" width="16" height="2.5" rx="1.25"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[rgba(47,111,94,0.12)] gap-4">
        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-2.5 text-sm font-semibold transition-all border-0 bg-transparent cursor-pointer ${
            activeTab === "policies"
              ? "text-[#2F6F5E] border-b-2 border-[#2F6F5E]"
              : "text-[#6B8C82] hover:text-[#2F6F5E]"
          }`}
        >
          Policies ({savedPolicies.length})
        </button>
        <button
          onClick={() => setActiveTab("schemes")}
          className={`pb-2.5 text-sm font-semibold transition-all border-0 bg-transparent cursor-pointer ${
            activeTab === "schemes"
              ? "text-[#2F6F5E] border-b-2 border-[#2F6F5E]"
              : "text-[#6B8C82] hover:text-[#2F6F5E]"
          }`}
        >
          Schemes ({savedSchemes.length})
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-[#6B8C82]">Loading your saved bookmarks...</div>
      ) : activeTab === "policies" ? (
        savedPolicies.length === 0 ? (
          <Card className="p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mx-auto mb-4">
              <Bookmark size={28} className="text-[#2F6F5E]" />
            </div>
            <h3 className="font-semibold text-[#1C3530] mb-2">No saved policies</h3>
            <p className="text-sm text-[#6B8C82] mb-4">You have not bookmarked any policies yet.</p>
            <Btn variant="primary" onClick={() => navigate("policy-search")}>Browse Policies</Btn>
          </Card>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPolicies.map(p => (
              <Card key={p.id || p._id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-all cursor-pointer flex flex-col justify-between" onClick={() => handlePolicyClick(p.id || p._id)}>
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">
                      <FileText size={18} className="text-[#2F6F5E]" />
                    </div>
                    <div className="flex gap-1.5">{statusBadge(p.status)}</div>
                  </div>
                  <p className="text-[10px] text-[#A0B4AE] font-medium mb-1">{p.policyId || p.id}</p>
                  <h3 className="font-semibold text-[#1C3530] text-sm mb-1 line-clamp-2">{p.title}</h3>
                  <p className="text-xs text-[#6B8C82] mb-3">{p.ministry}</p>
                  <p className="text-xs text-[#6B8C82] line-clamp-2 mb-3">{p.description}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between pt-3 border-t border-[rgba(47,111,94,0.08)]">
                    <div className="flex gap-1.5">
                      <Badge variant="default">{p.category}</Badge>
                      <Badge variant="default">{p.state}</Badge>
                    </div>
                    <button onClick={(e) => handleRemove(e, p.id || p._id)} className="text-red-500 hover:text-red-700 transition-colors bg-transparent border-0 cursor-pointer" title="Remove bookmark">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-[10px] text-[#A0B4AE]">
                    <span className="flex items-center gap-1"><Eye size={10} /> {(p.views || 0).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Users size={10} /> {(p.applications || p.applicationsCount || 0).toLocaleString()} applied</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {savedPolicies.map(p => (
              <Card key={p.id || p._id} className="p-4 hover:shadow-[0_4px_20px_rgba(47,111,94,0.1)] transition-all cursor-pointer" onClick={() => handlePolicyClick(p.id || p._id)}>
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                    <FileText size={20} className="text-[#2F6F5E]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <span className="text-[10px] text-[#A0B4AE] font-medium">{p.policyId || p.id}</span>
                        <h3 className="font-semibold text-[#1C3530] text-sm">{p.title}</h3>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">{statusBadge(p.status)}</div>
                    </div>
                    <p className="text-xs text-[#6B8C82] mb-2">{p.ministry} • {p.department}</p>
                    <p className="text-xs text-[#6B8C82] line-clamp-1">{p.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <Badge variant="default">{p.category}</Badge>
                      <span className="text-[10px] text-[#A0B4AE] flex items-center gap-1"><Eye size={10} />{(p.views || 0).toLocaleString()}</span>
                      <span className="text-[10px] text-[#A0B4AE] flex items-center gap-1"><Calendar size={10} />{p.date || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Btn variant="primary" size="sm" onClick={(e) => { e?.stopPropagation(); handlePolicyClick(p.id || p._id); }}>View Details</Btn>
                    <Btn variant="danger" size="sm" icon={Trash2} onClick={(e) => handleRemove(e, p.id || p._id)}>
                      Remove
                    </Btn>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        savedSchemes.length === 0 ? (
          <Card className="p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mx-auto mb-4">
              <Bookmark size={28} className="text-[#2F6F5E]" />
            </div>
            <h3 className="font-semibold text-[#1C3530] mb-2">No saved schemes</h3>
            <p className="text-sm text-[#6B8C82] mb-4">You have not bookmarked any schemes yet.</p>
            <Btn variant="primary" onClick={() => navigate("scheme-details")}>Browse Schemes</Btn>
          </Card>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedSchemes.map(s => (
              <Card key={s.id || s._id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-all cursor-pointer flex flex-col justify-between" onClick={() => handleSchemeClick(s.id || s._id)}>
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">
                      <Layers size={18} className="text-[#2F6F5E]" />
                    </div>
                    <div className="flex gap-1.5">{statusBadge(s.status || 'Open')}</div>
                  </div>
                  <p className="text-[10px] text-[#A0B4AE] font-medium mb-1">{s.schemeId || s.id || s._id}</p>
                  <h3 className="font-semibold text-[#1C3530] text-sm mb-1 line-clamp-2">{s.title}</h3>
                  <p className="text-xs text-[#6B8C82] mb-3">{s.ministry}</p>
                  <div className="bg-[#E7F3EF] rounded-lg px-3 py-2 mb-3">
                    <p className="text-[10px] text-[#6B8C82] mb-0.5">Benefit</p>
                    <p className="text-xs font-semibold text-[#2F6F5E] line-clamp-1">{s.benefit}</p>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between pt-3 border-t border-[rgba(47,111,94,0.08)]">
                    <span className="text-[10px] text-[#A0B4AE] flex items-center gap-1"><Calendar size={10} /> Deadline: {s.deadline}</span>
                    <button onClick={(e) => handleRemoveScheme(e, s.id || s._id)} className="text-red-500 hover:text-red-700 transition-colors bg-transparent border-0 cursor-pointer" title="Remove bookmark">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {savedSchemes.map(s => (
              <Card key={s.id || s._id} className="p-4 hover:shadow-[0_4px_20px_rgba(47,111,94,0.1)] transition-all cursor-pointer" onClick={() => handleSchemeClick(s.id || s._id)}>
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                    <Layers size={20} className="text-[#2F6F5E]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <span className="text-[10px] text-[#A0B4AE] font-medium">{s.schemeId || s.id || s._id}</span>
                        <h3 className="font-semibold text-[#1C3530] text-sm">{s.title}</h3>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">{statusBadge(s.status || 'Open')}</div>
                    </div>
                    <p className="text-xs text-[#6B8C82] mb-2">{s.ministry} • {s.department || "All Departments"}</p>
                    <p className="text-xs text-[#2F6F5E] font-medium line-clamp-1">Benefit: {s.benefit}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] text-[#A0B4AE] flex items-center gap-1"><Calendar size={10} /> Deadline: {s.deadline}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Btn variant="primary" size="sm" onClick={(e) => { e?.stopPropagation(); handleSchemeClick(s.id || s._id); }}>View Details</Btn>
                    <Btn variant="danger" size="sm" icon={Trash2} onClick={(e) => handleRemoveScheme(e, s.id || s._id)}>
                      Remove
                    </Btn>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
};
