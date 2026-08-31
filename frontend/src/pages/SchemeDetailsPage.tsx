import React, { useState, useEffect } from 'react';
import { Layers, Calendar, Users, Bookmark, FileText, CheckCircle, X, Loader, AlertCircle, ChevronLeft, Lock, Info, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { SCHEMES as MOCK_SCHEMES } from '../services/mockData';
import api from '../services/api';
import { toast } from 'sonner';

export const SchemeDetailsPage = () => {
  const { navigate, user } = useAuth();
  const { 
    schemes, 
    checkEligibility, 
    citizenApplications, 
    fetchCitizenApplications, 
    selectedSchemeId, 
    setSelectedSchemeId, 
    setSelectedPolicyId,
    savedSchemes,
    saveScheme,
    unsaveScheme
  } = usePolicy();

  const [filter, setFilter] = useState("All Schemes");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  // How to apply modal state
  const [activeApplyScheme, setActiveApplyScheme] = useState<any | null>(null);

  const [scheme, setScheme] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [eligibleSchemes, setEligibleSchemes] = useState<any[]>([]);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const schemeIdToView = selectedSchemeId || localStorage.getItem('selectedSchemeId');

  useEffect(() => {
    if (selectedSchemeId) {
      localStorage.setItem('selectedSchemeId', selectedSchemeId);
    }
  }, [selectedSchemeId]);

  useEffect(() => {
    const loadSchemeDetails = async () => {
      if (!schemeIdToView) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get(`/schemes/${schemeIdToView}`);
        if (res.data && res.data.success) {
          setScheme(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load scheme details:", err);
      } finally {
        setLoading(false);
      }
    };

    if (schemeIdToView) {
      loadSchemeDetails();
    } else {
      setLoading(false);
    }
  }, [schemeIdToView]);

  // Load eligible schemes for citizen list page
  useEffect(() => {
    const loadEligibleSchemes = async () => {
      if (user?.role === 'citizen' && !schemeIdToView) {
        setCheckingEligibility(true);
        try {
          let calculatedAge = "";
          if (user.dob) {
            const birthDate = new Date(user.dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
              age--;
            }
            calculatedAge = age.toString();
          }

          let employmentVal = "";
          if (user.occupation) {
            const occ = user.occupation.toLowerCase();
            if (occ.includes('farmer') || occ.includes('agriculture')) employmentVal = 'Farmer';
            else if (occ.includes('self') || occ.includes('business')) employmentVal = 'Self-Employed';
            else if (occ.includes('salaried') || occ.includes('private')) employmentVal = 'Salaried';
            else if (occ.includes('govt') || occ.includes('government')) employmentVal = 'Govt Service';
            else if (occ.includes('unemployed')) employmentVal = 'Unemployed';
            else if (occ.includes('student')) employmentVal = 'Student';
          }

          const profileForm = {
            age: calculatedAge || "25",
            gender: user.gender || "Male",
            state: user.state || "",
            city: user.city || "",
            income: "100000-300000", // default/fallback range
            employment: employmentVal || "Unemployed",
            land: "none",
            education: "secondary",
            category: user.category || "General",
            disability: user.disability || "no"
          };

          const matched = await checkEligibility(profileForm);
          setEligibleSchemes(matched);
        } catch (err) {
          console.error("Failed to load eligible schemes:", err);
          // Fallback to status Open schemes
          setEligibleSchemes(schemes.filter(s => s && ['Open', 'Published', 'Active'].includes(s.status)));
        } finally {
          setCheckingEligibility(false);
        }
      }
    };

    loadEligibleSchemes();
  }, [user, schemes, schemeIdToView]);

  useEffect(() => {
    if (user?.role === 'citizen') {
      fetchCitizenApplications();
    }
  }, []);

  if (loading || checkingEligibility) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center flex flex-col items-center justify-center gap-2">
        <Loader className="animate-spin text-[#2F6F5E]" size={28} />
        <span className="text-sm text-[#6B8C82]">{checkingEligibility ? "Matching eligible schemes..." : "Loading scheme details..."}</span>
      </div>
    );
  }

  // Helper to fetch eligibility criteria dynamically
  const getSchemeEligibility = (s: any) => {
    if (s.eligibility && s.eligibility.length > 0) return s.eligibility;
    if (s.policy && typeof s.policy === 'object' && s.policy.eligibility) {
      return s.policy.eligibility;
    }
    return ["General eligibility rules apply."];
  };

  // Helper to find existing application for a scheme (retained for backward compatibility only)
  const getAppForScheme = (schemeId: string) => {
    return citizenApplications.find(app =>
      app.schemeId === schemeId ||
      (app.schemeId && typeof app.schemeId === 'object' && (app.schemeId as any)._id === schemeId) ||
      (app.scheme && typeof app.scheme === 'object' && (app.scheme as any)._id === schemeId) ||
      app.scheme === schemeId
    );
  };

  // Officer / Admin View
  if (user?.role === 'government' || user?.role === 'admin') {
    const currentScheme = scheme || schemes.find(s => s.id === schemeIdToView || s._id === schemeIdToView) || MOCK_SCHEMES[0];
    const handleBack = () => {
      const source = localStorage.getItem('detailsSourcePage');
      if (source === 'government-dashboard') {
        navigate("government-dashboard");
      } else {
        navigate("scheme-management");
      }
    };

    return (
      <div className="max-w-4xl mx-auto space-y-5 text-left font-sans animate-fade-in">
        <button onClick={handleBack}
          className="flex items-center gap-1.5 text-sm text-[#6B8C82] hover:text-[#2F6F5E] transition-colors mb-2 bg-transparent border-0 cursor-pointer">
          <ChevronLeft size={14} /> Back
        </button>

        {/* Header Card */}
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4 flex-col sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                <Layers size={26} className="text-[#2F6F5E]" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-[#A0B4AE] font-medium">{currentScheme.schemeId || currentScheme.id || currentScheme._id}</span>
                  {statusBadge(currentScheme.status)}
                  <Badge variant="default">{currentScheme.category}</Badge>
                </div>
                <h1 className="text-xl font-bold text-[#1C3530] mb-1">{currentScheme.title}</h1>
                <p className="text-sm text-[#6B8C82]">{currentScheme.ministry} • {currentScheme.department}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#FAFAF7] rounded-xl">
            {[
              { label: "Department", value: currentScheme.department || "N/A" },
              { label: "Ministry", value: currentScheme.ministry || "N/A" },
              { label: "Category", value: currentScheme.category || "N/A" },
              { label: "Deadline", value: currentScheme.deadline || "N/A" },
            ].map(m => (
              <div key={m.label}>
                <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">{m.label}</p>
                <p className="text-sm font-medium text-[#1C3530]">{m.value}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Rejection Comments Alert */}
        {currentScheme.status === 'Rejected' && currentScheme.reviewComments && (
          <Card className="p-5 border-red-200 bg-red-50/50">
            <h3 className="font-semibold text-red-950 text-sm mb-2 flex items-center gap-1.5">
              <AlertCircle size={16} className="text-red-600" /> Admin Rejection Comments
            </h3>
            <p className="text-sm text-red-900 font-medium italic">&quot;{currentScheme.reviewComments}&quot;</p>
          </Card>
        )}

        {/* Complete Details Card */}
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Scheme Benefit</h3>
            <div className="bg-[#E7F3EF] rounded-xl p-4">
              <p className="text-sm text-[#2F6F5E] font-semibold">{currentScheme.benefit}</p>
            </div>
          </div>

          {currentScheme.policy && (
            <div className="pt-4 border-t border-[rgba(47,111,94,0.06)]">
              <h3 className="font-semibold text-sm text-[#1C3530] mb-3">Linked Policy</h3>
              <div className="p-3 bg-[#FAFAF7] rounded-xl border border-[rgba(47,111,94,0.08)] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#1C3530]">{typeof currentScheme.policy === 'object' ? currentScheme.policy.title : 'Linked Policy'}</p>
                  <p className="text-[11px] text-[#6B8C82] mt-0.5">Ministry: {typeof currentScheme.policy === 'object' ? currentScheme.policy.ministry : 'N/A'}</p>
                </div>
                <Btn variant="outline" size="sm" onClick={() => {
                  setSelectedPolicyId(typeof currentScheme.policy === 'object' ? currentScheme.policy._id : currentScheme.policy);
                  navigate("policy-details");
                }}>View Policy</Btn>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[rgba(47,111,94,0.06)] grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">Created Date</p>
              <p className="text-sm font-semibold text-[#1C3530]">
                {currentScheme.createdAt ? new Date(currentScheme.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">Last Updated</p>
              <p className="text-sm font-semibold text-[#1C3530]">
                {currentScheme.updatedAt ? new Date(currentScheme.updatedAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Citizen / Public Guest View for Single Scheme Details
  if (schemeIdToView) {
    const currentScheme = scheme || schemes.find(s => s.id === schemeIdToView || s._id === schemeIdToView);
    if (!currentScheme) {
      return (
        <div className="max-w-5xl mx-auto py-12 text-center flex flex-col items-center justify-center gap-2">
          <AlertCircle className="text-red-500" size={28} />
          <span className="text-sm text-[#6B8C82]">Scheme not found.</span>
          <Btn variant="outline" size="sm" onClick={() => {
            setSelectedSchemeId(null);
            localStorage.removeItem('selectedSchemeId');
            navigate(user ? "citizen-dashboard" : "public-schemes");
          }}>Go Back</Btn>
        </div>
      );
    }

    const isSaved = savedSchemes.some(s => s.id === currentScheme.id || s._id === currentScheme._id);

    const handleSaveToggle = async () => {
      if (!user) {
        setShowAuthPrompt(true);
        return;
      }
      const targetId = currentScheme._id || currentScheme.id;
      try {
        if (isSaved) {
          await unsaveScheme(targetId);
          toast.success("Scheme removed from saved bookmarks.");
        } else {
          await saveScheme(targetId);
          toast.success("Scheme saved successfully.");
        }
      } catch (err) {
        toast.error("Failed to update bookmark.");
      }
    };

    const handleBack = () => {
      setSelectedSchemeId(null);
      localStorage.removeItem('selectedSchemeId');
      if (!user) {
        navigate("public-schemes");
        return;
      }
      const source = localStorage.getItem('detailsSourcePage');
      if (source === 'eligibility-checker') {
        navigate("eligibility-checker");
      } else if (source === 'citizen-dashboard') {
        navigate("citizen-dashboard");
      } else if (source === 'saved-policies') {
        navigate("saved-policies");
      } else {
        setScheme(null);
      }
    };

    return (
      <div className="max-w-5xl mx-auto space-y-5 text-left font-sans animate-fade-in">
        <button onClick={handleBack} className="flex items-center gap-1.5 text-sm text-[#6B8C82] hover:text-[#2F6F5E] transition-colors mb-2 bg-transparent border-0 cursor-pointer">
          <ChevronLeft size={14} /> Back
        </button>

        {/* Header Card */}
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4 flex-col sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                <Layers size={26} className="text-[#2F6F5E]" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-[#A0B4AE] font-medium">{currentScheme.schemeId || currentScheme.id || currentScheme._id}</span>
                  {statusBadge(currentScheme.status)}
                  <Badge variant="default">{currentScheme.category}</Badge>
                </div>
                <h1 className="text-xl font-bold text-[#1C3530] mb-1">{currentScheme.title}</h1>
                <p className="text-sm text-[#6B8C82]">{currentScheme.ministry} • {currentScheme.department}</p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Btn variant={isSaved ? "secondary" : "ghost"} size="sm" icon={isSaved ? BookmarkCheck : Bookmark} onClick={handleSaveToggle}>
                {isSaved ? "Saved" : "Save"}
              </Btn>
              <Btn variant="primary" size="sm" onClick={() => {
                const el = document.getElementById('how-to-apply-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}>How to Apply</Btn>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#FAFAF7] rounded-xl">
            {[
              { label: "Department", value: currentScheme.department || "N/A" },
              { label: "Ministry", value: currentScheme.ministry || "N/A" },
              { label: "Category", value: currentScheme.category || "N/A" },
              { label: "Deadline", value: currentScheme.deadline || "N/A" },
            ].map(m => (
              <div key={m.label}>
                <p className="text-xs text-[#A0B4AE] font-medium mb-0.5">{m.label}</p>
                <p className="text-sm font-medium text-[#1C3530]">{m.value}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Scheme Details */}
        <Card className="p-6 space-y-6">
          {/* Scheme Description */}
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Description</h3>
            <p className="text-sm text-[#6B8C82] leading-relaxed">
              {currentScheme.policy?.description || currentScheme.description || `${currentScheme.title} is a welfare initiative designed by the ${currentScheme.ministry} to support eligible beneficiaries across India with structural benefits.`}
            </p>
          </div>

          {/* Scheme Benefit */}
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Scheme Benefit</h3>
            <div className="bg-[#E7F3EF] rounded-xl p-4">
              <p className="text-sm text-[#2F6F5E] font-semibold">{currentScheme.benefit}</p>
            </div>
          </div>

          {/* Eligibility Criteria */}
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Eligibility Criteria</h3>
            <div className="space-y-2">
              {getSchemeEligibility(currentScheme).map((e: string, i: number) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-[#FAFAF7] rounded-xl">
                  <div className="w-6 h-6 rounded-full bg-[#E7F3EF] flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-[#2F6F5E]">{i + 1}</div>
                  <p className="text-sm text-[#6B8C82]">{e}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents */}
          <div>
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">Required Documents</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "Aadhaar Card (Identity Proof)",
                "Address / State Domicile Proof",
                "Income Certificate (For financial verification)",
                "Bank Account Passbook & IFSC details",
                "Recent Passport Size Photograph",
                ...(currentScheme.category === "Education" ? ["School/College Marksheet & Identity Card"] : [])
              ].map((doc, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 bg-[#FAFAF7] rounded-xl border border-[rgba(47,111,94,0.06)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#D4A373]" />
                  <span className="text-xs text-[#6B8C82]">{doc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* How to Apply / Application Process */}
          <div id="how-to-apply-section" className="pt-4 border-t border-[rgba(47,111,94,0.06)]">
            <h3 className="font-semibold text-sm text-[#1C3530] mb-2">How to Apply / Application Process</h3>
            <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[rgba(47,111,94,0.08)] space-y-3">
              <p className="text-sm text-[#6B8C82] leading-relaxed">
                {currentScheme.policy?.applicationProcess || currentScheme.applicationProcess || "To apply for this scheme, beneficiaries must register on the official central or state portal (e.g., National Scholarship Portal or respective Ministry Portal)."}
              </p>
              <div className="text-xs text-[#D4A373] font-medium bg-[#FAFAF7] p-3 rounded-lg border border-dashed border-[#D4A373]/30">
                <strong>Please Note:</strong> Applications must be submitted through the official government portal. PolicyGPT does not collect or process direct application forms.
              </div>
            </div>
          </div>

          {currentScheme.policy && (
            <div className="pt-4 border-t border-[rgba(47,111,94,0.06)]">
              <h3 className="font-semibold text-sm text-[#1C3530] mb-3">Linked Policy</h3>
              <div className="p-3 bg-[#FAFAF7] rounded-xl border border-[rgba(47,111,94,0.08)] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#1C3530]">{typeof currentScheme.policy === 'object' ? currentScheme.policy.title : 'Linked Policy'}</p>
                  <p className="text-[11px] text-[#6B8C82] mt-0.5">Ministry: {typeof currentScheme.policy === 'object' ? currentScheme.policy.ministry : 'N/A'}</p>
                </div>
                <Btn variant="outline" size="sm" onClick={() => {
                  setSelectedPolicyId(typeof currentScheme.policy === 'object' ? currentScheme.policy._id : currentScheme.policy);
                  navigate("policy-details");
                }}>View Policy</Btn>
              </div>
            </div>
          )}
        </Card>

        {/* Auth prompt modal */}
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
  }

  // Citizen View (Displaying all published schemes)
  const displaySchemes = schemes.filter(s => s && ['Published', 'Open', 'Active'].includes(s.status));

  const handleSchemeClick = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    navigate("scheme-details");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Schemes</h2>
          <p className="text-sm text-[#6B8C82]">All available government schemes</p>
        </div>
        <Btn variant="primary" size="md" icon={CheckCircle} onClick={() => navigate("eligibility-checker")}>Check Eligibility</Btn>
      </div>

      {displaySchemes.length === 0 ? (
        <Card className="p-16 text-center">
          <Layers className="mx-auto text-[#6B8C82] mb-4" size={40} />
          <h3 className="font-semibold text-[#1C3530] mb-1">No schemes found</h3>
          <p className="text-sm text-[#6B8C82]">No schemes are currently available.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displaySchemes.map(s => {
            const app = getAppForScheme(s.id || s._id);
            const isSaved = savedSchemes.some(saved => saved.id === s.id || saved._id === s._id);
            const handleSaveToggleList = async (e: React.MouseEvent) => {
              e.stopPropagation();
              if (!user) {
                setShowAuthPrompt(true);
                return;
              }
              const targetId = s._id || s.id;
              try {
                if (isSaved) {
                  await unsaveScheme(targetId);
                  toast.success("Scheme removed from saved bookmarks.");
                } else {
                  await saveScheme(targetId);
                  toast.success("Scheme saved successfully.");
                }
              } catch (err) {
                toast.error("Failed to update bookmark.");
              }
            };

            return (
              <Card key={s.id || s._id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                      <Layers size={18} className="text-[#2F6F5E]" />
                    </div>
                    {app ? (
                      <Badge variant={app.status === 'Approved' ? 'success' : app.status === 'Rejected' ? 'danger' : 'warning'}>
                        {app.status}
                      </Badge>
                    ) : (
                      statusBadge(s.status)
                    )}
                  </div>
                  <h3 className="font-semibold text-[#1C3530] text-sm mb-1 line-clamp-1">{s.title}</h3>
                  <p className="text-xs text-[#6B8C82] mb-2">{s.ministry}</p>
                  <div className="bg-[#E7F3EF] rounded-lg px-3 py-2 mb-3">
                    <p className="text-[10px] text-[#6B8C82] mb-0.5">Benefit</p>
                    <p className="text-xs font-semibold text-[#2F6F5E] line-clamp-1">{s.benefit}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#A0B4AE] mb-4">
                    <span className="flex items-center gap-1"><Calendar size={11} /> Deadline: {s.deadline}</span>
                    <span className="flex items-center gap-1 text-[#6B8C82]">👁 {s.views || 0} views</span>
                  </div>
                </div>
                <div className="flex gap-2 border-t border-[rgba(47,111,94,0.06)] pt-3 mt-auto">
                  <Btn variant="primary" size="md" className="flex-1 justify-center py-2.5 px-5 text-sm font-semibold rounded-xl" onClick={() => handleSchemeClick(s.id || s._id)}>
                    View Details
                  </Btn>
                  <Btn variant="outline" size="md" className="flex-1 justify-center py-2.5 px-5 text-sm font-semibold rounded-xl" onClick={() => { setActiveApplyScheme(s); }}>
                    How to Apply
                  </Btn>
                  <Btn variant={isSaved ? "secondary" : "ghost"} size="sm" icon={isSaved ? BookmarkCheck : Bookmark} onClick={handleSaveToggleList}>
                    {isSaved ? "Saved" : "Save"}
                  </Btn>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* How to Apply modal */}
      {activeApplyScheme && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <Card className="w-full max-w-lg p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <button className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[#E7F3EF] bg-transparent border-0 cursor-pointer" onClick={() => setActiveApplyScheme(null)}>
              <X size={16} className="text-[#6B8C82]" />
            </button>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                <Info size={20} className="text-[#2F6F5E]" />
              </div>
              <div>
                <Badge variant="success">Official Channel Instructions</Badge>
                <h3 className="font-bold text-base text-[#1C3530] mt-1.5">{activeApplyScheme.title}</h3>
                <p className="text-xs text-[#6B8C82] mt-0.5">{activeApplyScheme.ministry} • {activeApplyScheme.department || "All Departments"}</p>
              </div>
            </div>
            <div className="space-y-4 pt-2 border-t border-[rgba(47,111,94,0.06)]">
              <div>
                <h4 className="text-sm font-semibold text-[#1C3530] mb-1.5">Application Process</h4>
                <p className="text-sm text-[#6B8C82] leading-relaxed">
                  {activeApplyScheme.policy?.applicationProcess || activeApplyScheme.applicationProcess || "Apply through the official department web portal or at the nearest Common Service Centre (CSC). Keep your Aadhaar number, mobile number, and demographic details ready."}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#1C3530] mb-1.5">Required Documents</h4>
                <ul className="list-disc pl-5 text-sm text-[#6B8C82] space-y-1">
                  <li>Aadhaar Card (Identity & Address Proof)</li>
                  <li>Income Certificate (for economic criteria verification)</li>
                  <li>Community / Caste Certificate (if applicable)</li>
                  <li>Bank Account details & Passbook</li>
                  <li>Educational Certificates (for student/scholarship schemes)</li>
                </ul>
              </div>
              <div className="text-xs text-[#D4A373] font-medium bg-[#FAFAF7] p-3 rounded-lg border border-dashed border-[#D4A373]/30">
                <strong>Please Note:</strong> Applications must be submitted through the official government portal. PolicyGPT does not collect or process direct application forms.
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-4 border-t border-[rgba(47,111,94,0.08)]">
              <Btn variant="primary" size="sm" onClick={() => setActiveApplyScheme(null)}>Close</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
