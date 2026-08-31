import React, { useState } from 'react';
import { Search, FileText, Building2, Eye, Users, ChevronRight, Zap } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';

export const PublicPoliciesPage = () => {
  const { navigate } = useAuth();
  const { policies, setSelectedPolicyId } = usePolicy();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("popular");

  // Dynamic categories list from the active database policies
  const categories = ["All", ...Array.from(new Set(policies.map(p => p.category).filter(Boolean)))];

  // Stats calculation using real database values
  const totalPolicies = policies.length;
  const uniqueMinistries = new Set(policies.map(p => p.ministry).filter(Boolean)).size;
  const totalViews = policies.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalApplications = policies.reduce((acc, p) => acc + (p.applicationsCount || p.applications || 0), 0);

  const filtered = policies.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.ministry.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || p.category === category;
    return matchSearch && matchCat;
  }).sort((a, b) => {
    if (sort === "popular") return (b.views || 0) - (a.views || 0);
    if (sort === "applications") return (b.applicationsCount || b.applications || 0) - (a.applicationsCount || a.applications || 0);
    return a.title.localeCompare(b.title);
  });

  const catColors: Record<string, string> = {
    Agriculture: "bg-green-50 text-green-700",
    Healthcare: "bg-blue-50 text-blue-700",
    Housing: "bg-orange-50 text-orange-700",
    "Social Welfare": "bg-purple-50 text-purple-700",
    Entrepreneurship: "bg-rose-50 text-rose-700",
    Finance: "bg-amber-50 text-amber-700",
    Technology: "bg-cyan-50 text-cyan-700",
    Education: "bg-indigo-50 text-indigo-700",
  };

  return (
    <PublicLayout>
      {/* Hero banner */}
      <section className="bg-gradient-to-r from-[#1a3d35] to-[#2F6F5E] py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-4">
            <FileText size={12} className="text-[#D4A373]" />
            <span className="text-white/80 text-xs font-medium">{totalPolicies} Active Government Policies</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">Government Policy Directory</h1>
          <p className="text-white/70 max-w-xl mx-auto mb-6 text-sm">Browse, search, and explore all active government policies across ministries and departments.</p>
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-2 flex gap-2">
            <div className="flex-1 relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search policies by name, ministry, or keyword..."
                className="w-full pl-9 pr-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] bg-transparent focus:outline-none border-0" />
            </div>
            <Btn variant="primary" size="md" icon={Search}>Search</Btn>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Real Statistics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Policies", value: totalPolicies.toString(), icon: FileText, color: "text-[#2F6F5E]" },
            { label: "Ministries & Depts", value: uniqueMinistries.toString(), icon: Building2, color: "text-blue-600" },
            { label: "Total Views", value: totalViews.toLocaleString(), icon: Eye, color: "text-[#D4A373]" },
            { label: "Applications Logged", value: totalApplications > 0 ? totalApplications.toLocaleString() : "N/A", icon: Users, color: "text-green-600" },
          ].map(s => (
            <Card key={s.label} className="p-4 text-center">
              <s.icon size={20} className={`${s.color} mx-auto mb-1.5`} />
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-[#6B8C82]">{s.label}</p>
            </Card>
          ))}
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex gap-2 flex-wrap flex-1">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${category === c ? "bg-[#2F6F5E] text-white" : "bg-white border border-[rgba(47,111,94,0.15)] text-[#6B8C82] hover:border-[#2F6F5E] hover:text-[#2F6F5E]"}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="rounded-xl border border-[rgba(47,111,94,0.15)] bg-white px-3 py-2 text-xs text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20">
              <option value="popular">Most Viewed</option>
              <option value="applications">Most Applied</option>
              <option value="name">A–Z</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#6B8C82] text-left">Showing <span className="font-semibold text-[#1C3530]">{filtered.length}</span> policies</p>
        </div>

        {/* Policy cards grid */}
        {filtered.length === 0 ? (
          <Card className="p-16 text-center">
            <FileText className="mx-auto text-[#6B8C82] mb-4" size={40} />
            <h3 className="font-semibold text-[#1C3530] mb-1">No policies available</h3>
            <p className="text-sm text-[#6B8C82]">Try adjusting your search query or check back later.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {filtered.map(p => (
              <Card key={p._id || p.id} className="p-5 flex flex-col hover:shadow-[0_6px_24px_rgba(47,111,94,0.12)] transition-all group cursor-pointer" onClick={() => {
                setSelectedPolicyId(p._id || p.id);
                navigate("policy-details");
              }}>
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${catColors[p.category] || "bg-gray-100 text-gray-600"}`}>{p.category}</span>
                </div>
                <h3 className="text-sm font-semibold text-[#1C3530] mb-1.5 group-hover:text-[#2F6F5E] transition-colors leading-snug text-left">{p.title}</h3>
                <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed line-clamp-2 text-left">{p.description}</p>
                <div className="mt-auto space-y-2.5">
                  <div className="flex items-center gap-1.5">
                    <Building2 size={12} className="text-[#A0B4AE] flex-shrink-0" />
                    <span className="text-[11px] text-[#6B8C82] truncate">{p.ministry}</span>
                  </div>
                  <div className="bg-[#E7F3EF] rounded-xl px-3 py-2 text-left">
                    <p className="text-[10px] text-[#6B8C82] mb-0.5">Key Benefit</p>
                    <p className="text-xs font-medium text-[#2F6F5E] line-clamp-2">{p.benefits}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-3">
                      <span className="text-[11px] text-[#A0B4AE] flex items-center gap-1"><Eye size={11} />{(p.views || 0).toLocaleString()} views</span>
                      <span className="text-[11px] text-[#A0B4AE] flex items-center gap-1"><Users size={11} />{(p.applicationsCount || p.applications || 0).toLocaleString()} applied</span>
                    </div>
                    <button onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPolicyId(p._id || p.id);
                      navigate("policy-details");
                    }} className="text-xs font-medium text-[#2F6F5E] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer">
                      View <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#2F6F5E] to-[#3a8a74] rounded-2xl p-6 sm:p-8 text-center text-white">
          <h3 className="text-xl font-bold mb-2">Find Policies You Are Eligible For</h3>
          <p className="text-white/70 text-sm mb-5">Sign in to get personalized policy recommendations based on your profile.</p>
          <div className="flex gap-3 justify-center">
            <Btn variant="gold" size="lg" onClick={() => navigate("register")} icon={Zap}>Get Started Free</Btn>
            <Btn variant="outline" size="lg" onClick={() => navigate("public-eligibility")} className="border-white text-white hover:bg-white/10">Check Eligibility</Btn>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
