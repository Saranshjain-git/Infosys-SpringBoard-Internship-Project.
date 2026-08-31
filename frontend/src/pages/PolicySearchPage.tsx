import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Users, Bookmark, FileText, Calendar, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { POLICIES as MOCK_POLICIES } from '../services/mockData';
import { INDIAN_STATES } from '../services/locationData';

export const PolicySearchPage = () => {
  const { navigate, user } = useAuth();
  const { policies, searchPolicies, setSelectedPolicyId, savePolicy, unsavePolicy, savedPolicies } = usePolicy();
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filters, setFilters] = useState({ ministry: "", category: "", status: "", state: "" });
  const [showFilters, setShowFilters] = useState(true);
  const [sortBy, setSortBy] = useState("relevant");

  useEffect(() => {
    // Populate baseline policies on load
    setResults(policies.length > 0 ? policies : MOCK_POLICIES);
  }, [policies]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const filteredResults = await searchPolicies(search, filters.category, filters.status, sortBy);
      setResults(filteredResults);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Run search when filters or sort change
  useEffect(() => {
    handleSearch();
  }, [filters, sortBy]);

  const handlePolicyClick = (policyId: string) => {
    const rawPolicy = results.find(r => r.id === policyId || r.policyId === policyId || r._id === policyId);
    // Set both the readable policyId and Mongo _id to ensure compatibility
    setSelectedPolicyId(rawPolicy?._id || policyId);
    localStorage.setItem('detailsSourcePage', 'policy-search');
    navigate("policy-details");
  };

  const handleSaveToggle = async (e: React.MouseEvent, policyId: string) => {
    e.stopPropagation();
    if (user?.role !== 'citizen') return;

    const rawPolicy = results.find(r => r.id === policyId || r.policyId === policyId || r._id === policyId);
    const targetId = rawPolicy?._id || policyId;

    const isAlreadySaved = savedPolicies.some(p => p.id === policyId || p._id === targetId);
    if (isAlreadySaved) {
      await unsavePolicy(targetId);
    } else {
      await savePolicy(targetId);
    }
  };

  const isPolicySaved = (policyId: string) => {
    const rawPolicy = results.find(r => r.id === policyId || r.policyId === policyId || r._id === policyId);
    const targetId = rawPolicy?._id || policyId;
    return savedPolicies.some(p => p.id === policyId || p._id === targetId);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 text-left">
      {/* Search Bar */}
      <Card className="p-5">
        <div className="flex gap-3 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search policies, ministries, departments..."
              className="w-full pl-10 pr-4 py-3 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 focus:border-[#2F6F5E]" />
          </div>
          <div className="flex gap-2">
            <Btn variant="secondary" size="md" icon={Filter} onClick={() => setShowFilters(!showFilters)}>Filters</Btn>
            <Btn variant="primary" size="md" icon={Search} onClick={handleSearch} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Btn>
          </div>
        </div>
        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-[rgba(47,111,94,0.08)]">
            <Select label="Ministry" value={filters.ministry} onChange={v => setFilters({...filters, ministry: v})}
              options={[{value:"", label:"All Ministries"}, {value:"agriculture", label:"Agriculture"}, {value:"health", label:"Health & Family Welfare"}, {value:"education", label:"Education"}, {value:"finance", label:"Finance"}]} />
            <Select label="Category" value={filters.category} onChange={v => setFilters({...filters, category: v})}
              options={[{value:"", label:"All Categories"}, {value:"Agriculture", label:"Agriculture"}, {value:"Healthcare", label:"Healthcare"}, {value:"Education", label:"Education"}, {value:"Housing", label:"Housing"}, {value:"Finance", label:"Finance"}]} />
            <Select label="Status" value={filters.status} onChange={v => setFilters({...filters, status: v})}
              options={[{value:"", label:"All Status"}, {value:"Published", label:"Active"}, {value:"Pending", label:"Pending"}, {value:"Draft", label:"Draft"}]} />
            <Select label="State" value={filters.state} onChange={v => setFilters({...filters, state: v})}
              options={[
                {value:"", label:"All States / UTs"},
                {value:"National", label:"National"},
                ...INDIAN_STATES.map(s => ({ value: s, label: s }))
              ]} 
            />
          </div>
        )}
      </Card>
      
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#6B8C82]"><span className="font-semibold text-[#1C3530]">{results.length}</span> policies found</p>
        <div className="flex items-center gap-2">
          <Select value={sortBy} onChange={setSortBy} options={[{value:"relevant", label:"Most Relevant"}, {value:"recent", label:"Most Recent"}, {value:"popular", label:"Most Popular"}]} />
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
      
      {/* Results */}
      {results.length === 0 ? (
        <Card className="p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mx-auto mb-4">
            <Search size={28} className="text-[#2F6F5E]" />
          </div>
          <h3 className="font-semibold text-[#1C3530] mb-2">No policies found</h3>
          <p className="text-sm text-[#6B8C82] mb-4">Try adjusting your search or filters</p>
          <Btn variant="secondary" onClick={() => { setSearch(""); setFilters({ministry:"", category:"", status:"", state:""}); }}>Clear Filters</Btn>
        </Card>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map(p => (
            <Card key={p.id || p._id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-all cursor-pointer" onClick={() => handlePolicyClick(p.id || p._id)}>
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
              <div className="flex items-center justify-between pt-3 border-t border-[rgba(47,111,94,0.08)]">
                <div className="flex gap-1.5">
                  <Badge variant="default">{p.category}</Badge>
                  <Badge variant="default">{p.state}</Badge>
                </div>
                {user?.role === 'citizen' && (
                  <button onClick={(e) => handleSaveToggle(e, p.id || p._id)} className="text-[#2F6F5E] hover:text-[#1d5246] transition-colors bg-transparent border-0 cursor-pointer">
                    {isPolicySaved(p.id || p._id) ? <BookmarkCheck size={16} className="fill-[#2F6F5E]" /> : <Bookmark size={16} />}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-[#A0B4AE]">
                <span className="flex items-center gap-1"><Eye size={10} /> {(p.views || 0).toLocaleString()}</span>
                <span className="flex items-center gap-1"><Users size={10} /> {(p.applications || p.applicationsCount || 0).toLocaleString()} applied</span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {results.map(p => (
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
                  {user?.role === 'citizen' && (
                    <Btn variant="ghost" size="sm" icon={isPolicySaved(p.id || p._id) ? BookmarkCheck : Bookmark} onClick={(e) => handleSaveToggle(e, p.id || p._id)}>
                      {isPolicySaved(p.id || p._id) ? "Saved" : "Save"}
                    </Btn>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
