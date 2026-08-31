import React, { useEffect, useState } from 'react';
import { Bookmark, CheckCircle, FileCheck, Search, Brain, ArrowRight, Layers, FileText, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card, SectionTitle } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { POLICIES as MOCK_POLICIES } from '../services/mockData';

export const CitizenDashboard = () => {
  const { navigate, user } = useAuth();
  const {
    policies,
    schemes,
    checkEligibility,
    savedPolicies,
    savedSchemes,
    citizenApplications,
    fetchCitizenApplications,
    fetchSavedPolicies,
    fetchSavedSchemes,
    totalSearches,
    fetchSearchHistoryCount,
    setSelectedSchemeId,
    setSelectedPolicyId
  } = usePolicy();
  const [eligibleSchemes, setEligibleSchemes] = useState<any[]>([]);
  const [loadingEligibility, setLoadingEligibility] = useState(false);

  useEffect(() => {
    if (user?.role === 'citizen') {
      fetchCitizenApplications();
      fetchSavedPolicies();
      fetchSavedSchemes();
      fetchSearchHistoryCount();
    }
  }, []);

  // Load matched schemes from persistent user eligibilityResults
  useEffect(() => {
    if (user?.role === 'citizen') {
      setEligibleSchemes(user.eligibilityResults || []);
    }
  }, [user]);

  const userName = user?.name || "Citizen";
  const displaySchemes = eligibleSchemes.filter(s => s && ['Published', 'Open', 'Active'].includes(s.status));
  const displayPolicies = policies.length > 0 ? policies : MOCK_POLICIES;

  const stats = [
    { label: "Saved Policies", value: savedPolicies.length.toString(), icon: Bookmark, trend: "Saved by you", trendUp: true, color: "green" as const },
    { label: "Eligible Schemes", value: displaySchemes.length.toString(), icon: CheckCircle, trend: "Matched to profile", trendUp: true, color: "gold" as const },
    { label: "Active Applications", value: citizenApplications.length.toString(), icon: FileCheck, trend: `${citizenApplications.filter(a => a.status === 'Pending').length} pending`, trendUp: true, color: "blue" as const },
    { label: "Total Searches", value: totalSearches.toString(), icon: Search, trend: "Recent activity", trendUp: true, color: "purple" as const },
  ];

  const recentPolicies = displayPolicies.slice(0, 4);

  const handleSchemeClick = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    localStorage.setItem('detailsSourcePage', 'citizen-dashboard');
    navigate("scheme-details");
  };

  const handlePolicyClick = (policyId: string) => {
    setSelectedPolicyId(policyId);
    localStorage.setItem('detailsSourcePage', 'citizen-dashboard');
    navigate("policy-details");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-left font-sans">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#2F6F5E] to-[#1d5246] rounded-2xl p-6 flex items-center justify-between">
        <div>
          <p className="text-white/70 text-sm mb-1">Good morning 👋</p>
          <h2 className="text-2xl font-bold text-white mb-1">Welcome back, {userName}</h2>
          <p className="text-white/60 text-sm">
            {user?.hasCheckedEligibility
              ? `${displaySchemes.length} scheme matches found based on your profile`
              : "Please complete the eligibility check to find matched schemes."}
          </p>
        </div>
        <div className="hidden sm:flex flex-col gap-2">
          <Btn variant="gold" size="md" onClick={() => navigate("eligibility-checker")} icon={CheckCircle}>
            {user?.hasCheckedEligibility ? "Re-check Eligibility" : "Check Eligibility"}
          </Btn>
          <Btn size="sm" className="bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-xl px-4 py-2 text-xs font-medium" onClick={() => navigate("policy-search")}>
            Browse Policies
          </Btn>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* AI Assistant Card */}
      <Card className="p-6 bg-gradient-to-br from-[#FAFAF7] to-[#E7F3EF] border-[#2F6F5E]/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#2F6F5E] flex items-center justify-center flex-shrink-0 shadow-[0_4px_12px_rgba(47,111,94,0.3)]">
            <Brain size={22} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-[#1C3530]">AI Policy Assistant</h3>
              <Badge variant="success">Live</Badge>
            </div>
            <p className="text-sm text-[#6B8C82] mb-3 leading-relaxed">
              {user?.hasCheckedEligibility ? (
                <>Based on your profile (State: <strong className="text-[#1C3530]">{user?.state || 'Maharashtra'}</strong>, Role: <strong className="text-[#1C3530]">{user?.role}</strong>), you qualify for <strong className="text-[#2F6F5E]">{displaySchemes.length} schemes</strong>. Navigate to the checker or Schemes page to review detailed matches and benefits.</>
              ) : (
                <>Complete the Eligibility Checker to get personalized recommendations and check which government schemes match your profile.</>
              )}
            </p>
            <Btn variant="primary" size="sm" onClick={() => navigate("eligibility-checker")} icon={ArrowRight}>
              {user?.hasCheckedEligibility ? "View All Matches" : "Start Checker"}
            </Btn>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Eligible Schemes */}
        <Card className="p-5">
          <SectionTitle title="Eligible Schemes" subtitle="Matched to your profile"
            action={<Btn variant="ghost" size="sm" onClick={() => navigate("eligibility-checker")}>View all</Btn>} />
          <div className="space-y-3">
            {loadingEligibility ? (
              <div className="flex items-center gap-2 justify-center py-6 text-sm text-[#6B8C82]">
                <Loader className="animate-spin text-[#2F6F5E]" size={16} />
                <span>Finding matched schemes...</span>
              </div>
            ) : displaySchemes.length === 0 ? (
              <p className="text-sm text-[#6B8C82] py-6 text-center">No eligible schemes found based on your current profile.</p>
            ) : (
              displaySchemes.slice(0, 4).map(s => (
                <div key={s.id || s._id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F0F5F3] transition-colors cursor-pointer" onClick={() => handleSchemeClick(s.id || s._id)}>
                  <div className="w-9 h-9 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                    <Layers size={16} className="text-[#2F6F5E]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1C3530] truncate">{s.title}</p>
                    <p className="text-xs text-[#6B8C82]">{s.ministry}</p>
                    <p className="text-xs text-[#D4A373] font-semibold mt-0.5">{s.benefit}</p>
                  </div>
                  {statusBadge(s.status || 'Open')}
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Policies */}
        <Card className="p-5">
          <SectionTitle title="Recent Policies" subtitle="Based on your interests" />
          <div className="space-y-3">
            {recentPolicies.map(p => (
              <div key={p.id || p._id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F0F5F3] transition-colors cursor-pointer" onClick={() => handlePolicyClick(p.id || p._id)}>
                <div className="w-9 h-9 rounded-xl bg-[#FDF3E7] flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-[#D4A373]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1C3530] truncate">{p.title}</p>
                  <p className="text-xs text-[#6B8C82]">{p.ministry}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="default">{p.category}</Badge>
                    {statusBadge(p.status || 'Published')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Search History */}
      <Card className="p-5">
        <SectionTitle title="Recent Searches" action={<Btn variant="ghost" size="sm" onClick={() => navigate("policy-search")}>Search Policies</Btn>} />
        <div className="flex flex-wrap gap-2">
          {["PM Kisan", "Ayushman Bharat", "Mudra Loan", "PM Awas Yojana", "Startup Fund", "Education Scholarship", "Women Empowerment"].map(q => (
            <button key={q} onClick={() => navigate("policy-search")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F5F3] text-sm text-[#6B8C82] hover:bg-[#E7F3EF] hover:text-[#2F6F5E] transition-colors border-0 cursor-pointer">
              <Search size={12} /> {q}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
};
