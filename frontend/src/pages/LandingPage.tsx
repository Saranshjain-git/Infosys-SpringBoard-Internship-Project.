import React, { useState } from 'react';
import { 
  Zap, Search, FileText, Layers, Building2, Users, Brain, 
  CheckCircle, BarChart2, Bell, Activity, ShieldCheck, UserPlus, 
  Star, ArrowRight 
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { Btn } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LogoBrand } from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { navigate } = useAuth();
  const [search, setSearch] = useState("");
  
  const features = [
    { icon: Brain, title: "AI-Powered Search", desc: "Find relevant policies using natural language. Our AI understands context and intent for precise results." },
    { icon: CheckCircle, title: "Eligibility Checker", desc: "Get instant eligibility assessment for 800+ schemes based on your personal profile and demographics." },
    { icon: BarChart2, title: "Policy Comparison", desc: "Compare multiple policies side-by-side across benefits, eligibility criteria and application processes." },
    { icon: Bell, title: "Smart Alerts", desc: "Receive personalized notifications for new policies, scheme deadlines and status updates in real time." },
    { icon: Activity, title: "Analytics Dashboard", desc: "Government officials get comprehensive analytics on policy reach, adoption rates and citizen engagement." },
    { icon: ShieldCheck, title: "Secure & Compliant", desc: "Built on Government of India security standards with end-to-end encryption and data sovereignty." },
  ];
  
  const stats = [
    { label: "Active Policies", value: "1,240+", icon: FileText },
    { label: "Public Schemes", value: "340+", icon: Layers },
    { label: "Ministries", value: "52", icon: Building2 },
    { label: "Citizens Served", value: "8.4 Cr+", icon: Users },
  ];
  
  const testimonials = [
    { name: "Dr. Anjali Menon", role: "Policy Analyst, NITI Aayog", quote: "PolicyGPT AI transformed how we research and compare schemes. What took days now takes minutes. Exceptional platform." },
    { name: "Ramesh Patel", role: "Farmer, Gujarat", quote: "Found three schemes I was eligible for within minutes. Got ₹6,000 PM Kisan benefit directly in my account. Very helpful." },
    { name: "Priya Iyer", role: "Startup Founder, Bengaluru", quote: "The DPIIT policy search and eligibility checker helped me identify the right funding schemes for my startup instantly." },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans">
      <PublicNavbar navigate={navigate} currentPage="landing" />
      {/* Hero */}
      <section className="pt-28 pb-16 bg-gradient-to-br from-[#1a3d35] via-[#2F6F5E] to-[#1d5246] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 25% 50%, #D4A373 0%, transparent 60%), radial-gradient(circle at 75% 20%, #90BFB5 0%, transparent 50%)" }} />
        <div className="absolute top-20 right-10 w-64 h-64 rounded-full border border-white/10 opacity-30" />
        <div className="absolute bottom-10 left-10 w-40 h-40 rounded-full border border-white/10 opacity-20" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <Zap size={13} className="text-[#D4A373]" />
            <span className="text-white/90 text-xs font-medium">AI-Powered Government Intelligence Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5">
            Every Policy. Every Scheme.<br />
            <span className="text-[#D4A373]">For Every Citizen.</span>
          </h1>
          <p className="text-lg text-white/75 max-w-2xl mx-auto mb-8 leading-relaxed">
            PolicyGPT AI uses artificial intelligence to help citizens discover eligible government schemes, and officials manage policies — all in one unified platform.
          </p>
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-2 flex gap-2 mb-5">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search policies, schemes, ministries..."
                className="w-full pl-9 pr-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] bg-transparent focus:outline-none border-0" />
            </div>
            <Btn variant="primary" size="md" onClick={() => navigate("public-policies")} icon={Search}>Search</Btn>
          </div>
          <div className="flex flex-wrap justify-center gap-2 text-xs">
            {["Agriculture", "Healthcare", "Education", "Housing", "Finance", "Women & Child"].map(tag => (
              <button key={tag} onClick={() => navigate("public-policies")}
                className="bg-white/10 hover:bg-white/20 text-white/80 px-3 py-1 rounded-full transition-colors border border-white/15 cursor-pointer">
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>
      
      {/* Stats bar */}
      <section className="py-8 bg-white border-b border-[rgba(47,111,94,0.1)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <s.icon size={18} className="text-[#2F6F5E]" />
                <span className="text-2xl font-bold text-[#1C3530]">{s.value}</span>
              </div>
              <p className="text-sm text-[#6B8C82] font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Features */}
      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <Badge variant="success">Platform Features</Badge>
          <h2 className="text-3xl font-bold text-[#1C3530] mt-3 mb-3">Intelligence-First Government Platform</h2>
          <p className="text-[#6B8C82] max-w-xl mx-auto">A unified AI-powered platform that brings together policy management, citizen access and government analytics.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(f => (
            <Card key={f.title} className="p-6 hover:shadow-[0_4px_20px_rgba(47,111,94,0.12)] transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-4">
                <f.icon size={20} className="text-[#2F6F5E]" />
              </div>
              <h3 className="font-semibold text-[#1C3530] mb-2 text-left">{f.title}</h3>
              <p className="text-sm text-[#6B8C82] leading-relaxed text-left">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>
      
      {/* How it works */}
      <section className="py-16 bg-[#E7F3EF]/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="success">Simple Process</Badge>
            <h2 className="text-3xl font-bold text-[#1C3530] mt-3 mb-3">How PolicyGPT AI Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              { step: "01", icon: UserPlus, title: "Create Your Profile", desc: "Register and complete your profile with personal, economic and social details for accurate matching." },
              { step: "02", icon: Brain, title: "AI Matches Schemes", desc: "Our AI analyses 340+ schemes against your profile and recommends the most relevant opportunities." },
              { step: "03", icon: CheckCircle, title: "Apply & Track", desc: "Apply directly through the platform and track your application status and benefit disbursement." },
            ].map((s, i) => (
              <div key={s.step} className="relative text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#2F6F5E] text-white flex items-center justify-center mx-auto mb-4 shadow-[0_4px_16px_rgba(47,111,94,0.3)]">
                  <s.icon size={24} />
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-12 w-7 h-7 rounded-full bg-[#D4A373] text-white text-xs font-bold flex items-center justify-center">
                  {s.step}
                </div>
                <h3 className="font-semibold text-[#1C3530] mb-2">{s.title}</h3>
                <p className="text-sm text-[#6B8C82] leading-relaxed">{s.desc}</p>
                {i < 2 && <div className="hidden md:block absolute top-7 left-full w-full h-px border-t-2 border-dashed border-[#2F6F5E]/20 -translate-x-4" />}
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#1C3530] mb-3">Trusted Across India</h2>
          <p className="text-[#6B8C82]">From farmers to analysts, PolicyGPT AI serves every citizen and official.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map(t => (
            <Card key={t.name} className="p-6">
              <div className="flex mb-3 text-left">
                {[1,2,3,4,5].map(s => <Star key={s} size={14} className="text-[#D4A373] fill-[#D4A373]" />)}
              </div>
              <p className="text-sm text-[#6B8C82] leading-relaxed mb-4 italic text-left">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#2F6F5E] text-white text-sm font-bold flex items-center justify-center">{t.name.charAt(0)}</div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-[#1C3530]">{t.name}</p>
                  <p className="text-xs text-[#6B8C82]">{t.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
      
      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-[#2F6F5E] to-[#1d5246]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Start Discovering Your Benefits Today</h2>
          <p className="text-white/70 mb-8">Join 8.4 crore citizens already using PolicyGPT AI to access government schemes.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Btn variant="gold" size="lg" onClick={() => navigate("register")} icon={ArrowRight}>Register as Citizen</Btn>
            <Btn size="lg" className="bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-xl px-6 py-3 text-sm font-medium inline-flex items-center gap-2" onClick={() => navigate("login")}>
              <Building2 size={16} /> Government Login
            </Btn>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-[#1a3d35] text-white/70 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-left">
            <div>
              <LogoBrand dark size="sm" />
              <p className="text-xs mt-3 leading-relaxed text-white/50">Official AI-powered platform for Government of India policy intelligence and public scheme management.</p>
            </div>
            {[
              { title: "Platform", items: ["Policy Search", "Scheme Finder", "Eligibility Checker", "Compare Policies"] },
              { title: "Government", items: ["Ministry Portal", "Policy Management", "Analytics", "Reports"] },
              { title: "Support", items: ["Help Centre", "Documentation", "Contact Us", "Privacy Policy"] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-white font-semibold text-sm mb-3">{col.title}</h4>
                <div className="flex flex-col gap-2">
                  {col.items.map(i => {
                    const handleFooterClick = () => {
                      if (i === "Policy Search") navigate("public-policies");
                      else if (i === "Scheme Finder") navigate("public-schemes");
                      else if (i === "Eligibility Checker") navigate("public-eligibility");
                      else navigate("login");
                    };
                    return (
                      <button key={i} onClick={handleFooterClick} className="text-xs text-white/50 hover:text-white/80 text-left transition-colors bg-transparent border-0 cursor-pointer">
                        {i}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-white/40">© 2024 PolicyGPT AI. Government of India. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-white/40">
              <span>MeitY Compliant</span>
              <span>•</span>
              <span>ISO 27001 Certified</span>
              <span>•</span>
              <span>CERT-In Audited</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
