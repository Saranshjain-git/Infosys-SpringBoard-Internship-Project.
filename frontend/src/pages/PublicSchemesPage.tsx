import React, { useState } from 'react';
import { Search, Layers, Building2, Users, CheckCircle, Zap, Eye } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';

export const PublicSchemesPage = () => {
  const { navigate } = useAuth();
  const { schemes, setSelectedSchemeId } = usePolicy();
  const publishedSchemes = schemes.filter(s => s && ['Published', 'Open', 'Active'].includes(s.status));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [eligTag, setEligTag] = useState("All");

  const getSchemeEligibility = (s: any) => {
    if (s.eligibility && s.eligibility.length > 0) return s.eligibility;
    if (s.policy && typeof s.policy === 'object' && s.policy.eligibility) {
      return s.policy.eligibility;
    }
    return ["General"];
  };

  const getCategoryIcon = (cat: string) => {
    const icons: Record<string, string> = {
      Education: "🎓",
      Energy: "🔥",
      Finance: "💰",
      Employment: "🛠️",
      Entrepreneurship: "🏭",
      Agriculture: "🌾",
      Healthcare: "🏥",
      Housing: "🏠",
      "Social Welfare": "👥",
      Technology: "💻",
    };
    return icons[cat] || "📋";
  };

  // Dynamic filters
  const categories = ["All", ...Array.from(new Set(publishedSchemes.map(s => s.category).filter(Boolean)))];
  const allEligibilities = Array.from(new Set(publishedSchemes.flatMap(s => getSchemeEligibility(s)).filter(Boolean)));
  const eligTags = ["All", ...allEligibilities.slice(0, 7)];

  // Stats calculation
  const totalSchemes = publishedSchemes.length;
  const openNow = publishedSchemes.filter(s => s.status === 'Published' || s.status === 'Open').length;
  const uniqueMinistries = new Set(publishedSchemes.map(s => s.ministry).filter(Boolean)).size;
  const totalViews = publishedSchemes.reduce((acc, s) => acc + (s.views || 0), 0);

  const filtered = publishedSchemes.filter((s: any) => {
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.ministry.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || s.category === category;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;

    const eligibilities = getSchemeEligibility(s);
    const matchElig = eligTag === "All" || eligibilities.some((e: string) => e.toLowerCase().includes(eligTag.toLowerCase()));

    return matchSearch && matchCat && matchStatus && matchElig;
  });

  const catColors: Record<string, string> = {
    Education: "bg-indigo-50 text-indigo-700",
    Energy: "bg-orange-50 text-orange-700",
    Finance: "bg-amber-50 text-amber-700",
    Employment: "bg-teal-50 text-teal-700",
    Entrepreneurship: "bg-rose-50 text-rose-700",
    Agriculture: "bg-green-50 text-green-700",
    Healthcare: "bg-blue-50 text-blue-700",
    Housing: "bg-orange-50 text-orange-700",
    "Social Welfare": "bg-purple-50 text-purple-700",
    Technology: "bg-cyan-50 text-cyan-700",
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#1a3a2f] to-[#2F6F5E] py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-4">
            <Layers size={12} className="text-[#D4A373]" />
            <span className="text-white/80 text-xs font-medium">{totalSchemes} Government Schemes Available</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">Government Scheme Explorer</h1>
          <p className="text-white/70 max-w-xl mx-auto mb-6 text-sm">Discover welfare schemes, subsidies, and benefits from central and state governments. Find what you are eligible for.</p>
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-2 flex gap-2">
            <div className="flex-1 relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search schemes by name or ministry..."
                className="w-full pl-9 pr-3 py-2.5 text-sm placeholder:text-[#A0B4AE] bg-transparent focus:outline-none border-0" />
            </div>
            <Btn variant="primary" size="md" icon={Search}>Search</Btn>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Schemes", value: totalSchemes.toString(), icon: Layers, color: "text-[#2F6F5E]" },
            { label: "Open Now", value: openNow.toString(), icon: CheckCircle, color: "text-green-600" },
            { label: "Ministries & Depts", value: uniqueMinistries.toString(), icon: Building2, color: "text-blue-600" },
            { label: "Total Views", value: totalViews.toLocaleString(), icon: Eye, color: "text-[#D4A373]" },
          ].map(s => (
            <Card key={s.label} className="p-4 text-center">
              <s.icon size={20} className={`${s.color} mx-auto mb-1.5`} />
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-[#6B8C82]">{s.label}</p>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 mb-6 text-left">
          <div className="flex gap-2 flex-wrap">
            <span className="text-xs font-medium text-[#6B8C82] self-center">Category:</span>
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${category === c ? "bg-[#2F6F5E] text-white" : "bg-white border border-[rgba(47,111,94,0.15)] text-[#6B8C82] hover:border-[#2F6F5E] hover:text-[#2F6F5E]"}`}>
                {c}
              </button>
            ))}
          </div>
          {eligTags.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs font-medium text-[#6B8C82] self-center">Eligibility:</span>
              {eligTags.map(t => (
                <button key={t} onClick={() => setEligTag(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${eligTag === t ? "bg-[#D4A373] text-white" : "bg-white border border-[rgba(212,163,115,0.3)] text-[#6B8C82] hover:border-[#D4A373] hover:text-[#C4863A]"}`}>
                  {t}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[rgba(47,111,94,0.15)] bg-white px-3 py-2 text-xs text-[#1C3530] focus:outline-none">
              <option value="All">All Statuses</option>
              <option value="Published">Open</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
            <p className="text-sm text-[#6B8C82] self-center ml-2">
              <span className="font-semibold text-[#1C3530]">{filtered.length}</span> schemes found
            </p>
          </div>
        </div>

        {/* Scheme cards */}
        {filtered.length === 0 ? (
          <Card className="p-16 text-center">
            <Layers className="mx-auto text-[#6B8C82] mb-4" size={40} />
            <h3 className="font-semibold text-[#1C3530] mb-1">No schemes available</h3>
            <p className="text-sm text-[#6B8C82]">Try adjusting your search query or filters.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {filtered.map((s: any) => (
              <Card key={s._id || s.id} className="p-5 flex flex-col hover:shadow-[0_6px_24px_rgba(47,111,94,0.12)] transition-all group cursor-pointer" onClick={() => {
                setSelectedSchemeId(s._id || s.id);
                navigate("scheme-details");
              }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getCategoryIcon(s.category)}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${catColors[s.category] || "bg-gray-100 text-gray-600"}`}>{s.category}</span>
                  </div>
                  <Badge variant={s.status === "Open" || s.status === "Published" ? "success" : "default"}>{s.status === "Published" ? "Open" : s.status}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[#1C3530] mb-1.5 group-hover:text-[#2F6F5E] transition-colors leading-snug text-left">{s.title}</h3>
                <p className="text-xs text-[#6B8C82] mb-3 flex items-center gap-1.5 text-left"><Building2 size={11} className="flex-shrink-0" />{s.ministry}</p>

                <div className="bg-[#E7F3EF] rounded-xl px-3 py-2 mb-3 text-left">
                  <p className="text-[10px] text-[#6B8C82] mb-0.5">Benefit</p>
                  <p className="text-xs font-semibold text-[#2F6F5E] line-clamp-2">{s.benefit}</p>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {getSchemeEligibility(s).map((e: string) => (
                    <span key={e} className="text-[10px] bg-[#FDF3E7] text-[#C4863A] px-2 py-0.5 rounded-md font-medium">{e}</span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[rgba(47,111,94,0.06)] pt-3">
                  <div className="text-left">
                    <p className="text-[10px] text-[#A0B4AE]">Deadline</p>
                    <p className="text-xs font-medium text-[#1C3530]">{s.deadline || "Ongoing"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#A0B4AE]">Views</p>
                    <p className="text-xs font-medium text-[#1C3530]">👁 {s.views || 0} views</p>
                  </div>
                </div>
                <button onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSchemeId(s._id || s.id);
                  navigate("scheme-details");
                }} className="mt-3 w-full py-2.5 px-5 rounded-xl bg-[#E7F3EF] text-[#2F6F5E] text-sm font-semibold hover:bg-[#2F6F5E] hover:text-white transition-all cursor-pointer border-0">
                  Check Eligibility & Apply
                </button>
              </Card>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="bg-gradient-to-br from-[#FDF3E7] to-[#fdf8f2] border border-[rgba(212,163,115,0.25)] rounded-2xl p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#D4A373] mx-auto mb-4 flex items-center justify-center">
            <Layers size={26} className="text-white" />
          </div>
          <h3 className="text-xl font-bold text-[#1C3530] mb-2">Let AI Find Your Schemes</h3>
          <p className="text-[#6B8C82] text-sm mb-5 max-w-lg mx-auto">Our AI analyzes your profile and instantly shows all government schemes you qualify for — no manual searching needed.</p>
          <div className="flex gap-3 justify-center">
            <Btn variant="gold" size="lg" onClick={() => navigate("public-eligibility")} icon={Zap}>Check My Eligibility</Btn>
            <Btn variant="outline" size="lg" onClick={() => navigate("register")}>Create Account</Btn>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
