import React, { useState } from 'react';
import { Brain, Check, ChevronRight, ChevronLeft, Zap, ShieldCheck, CheckCircle, Building2, UserPlus, Award } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Btn } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { INDIAN_STATES, getCities } from '../services/locationData';

const PUBLIC_SCHEMES_EXTENDED = [
  { id: "SCH-001", title: "National Scholarship Portal – Central Sector", ministry: "Ministry of Education", category: "Education", status: "Open", deadline: "2024-11-30", benefit: "₹12,000 – ₹25,000 per year", applicants: 456000, eligibility: ["Students", "Merit-based", "All India"], icon: "🎓" },
  { id: "SCH-002", title: "PM Ujjwala Yojana 2.0", ministry: "Ministry of Petroleum & Natural Gas", category: "Energy", status: "Open", deadline: "2025-03-31", benefit: "Free LPG connection + refill subsidy", applicants: 234500, eligibility: ["BPL families", "Women", "Rural"], icon: "🔥" },
  { id: "SCH-003", title: "Sukanya Samriddhi Yojana", ministry: "Ministry of Finance", category: "Finance", status: "Open", deadline: "Ongoing", benefit: "8.2% annual interest + tax benefits", applicants: 789000, eligibility: ["Girl child under 10", "Parents/Guardian", "Indian citizen"], icon: "💰" },
  { id: "SCH-007", title: "Kisan Credit Card Scheme", ministry: "Ministry of Agriculture", category: "Agriculture", status: "Open", deadline: "Ongoing", benefit: "Flexible crop loans up to ₹3 lakh at 4% interest", applicants: 342000, eligibility: ["Farmers", "Tenant farmers", "Self-help groups"], icon: "🌾" },
];

export const PublicEligibilityPage = () => {
  const { navigate } = useAuth();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    age: "", gender: "", state: "", city: "", income: "", occupation: "", category: "", education: "", landHolding: "", bankAccount: "yes",
  });

  const setField = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const eligibleSchemes = [
    { ...PUBLIC_SCHEMES_EXTENDED[0], matchScore: 96, reason: "Matches your education level and income range" },
    { ...PUBLIC_SCHEMES_EXTENDED[2], matchScore: 91, reason: "Eligible based on your age and gender" },
    { ...PUBLIC_SCHEMES_EXTENDED[3], matchScore: 88, reason: "Agricultural background qualifies you" },
  ];

  const steps = [
    { n: 1, label: "Personal Info" },
    { n: 2, label: "Economic Status" },
    { n: 3, label: "Location & Category" },
  ];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#1a3d35] via-[#2F6F5E] to-[#265d4e] py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-4">
            <Brain size={12} className="text-[#D4A373]" />
            <span className="text-white/80 text-xs font-medium">AI-Powered Eligibility Assessment</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">Eligibility Checker</h1>
          <p className="text-white/70 max-w-lg mx-auto text-sm">Answer a few questions and our AI will instantly match you to government schemes and policies you qualify for.</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {!submitted ? (
          <>
            {/* Step indicator */}
            <div className="flex items-center gap-0 mb-8 justify-center">
              {steps.map((s, i) => (
                <div key={s.n} className="flex items-center flex-1 max-w-[200px]">
                  <div className="flex flex-col items-center">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > s.n ? "bg-[#2F6F5E] text-white" : step === s.n ? "bg-[#2F6F5E] text-white shadow-lg shadow-[#2F6F5E]/30" : "bg-[#E7F3EF] text-[#6B8C82]"}`}>
                      {step > s.n ? <Check size={16} /> : s.n}
                    </div>
                    <span className="text-[11px] text-[#6B8C82] mt-1 whitespace-nowrap">{s.label}</span>
                  </div>
                  {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 mb-4 rounded-full ${step > s.n ? "bg-[#2F6F5E]" : "bg-[#E7F3EF]"}`} />}
                </div>
              ))}
            </div>

            <Card className="p-6 sm:p-8 text-left">
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1C3530] mb-1">Personal Information</h3>
                    <p className="text-sm text-[#6B8C82]">Tell us about yourself to find matching schemes.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Age" placeholder="e.g. 28" type="number" value={form.age} onChange={v => setField("age", v)} />
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Gender</label>
                      <div className="flex gap-2">
                        {["Male", "Female", "Other"].map(g => (
                          <button key={g} type="button" onClick={() => setField("gender", g)}
                            className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${form.gender === g ? "bg-[#2F6F5E] text-white border-[#2F6F5E]" : "border-[rgba(47,111,94,0.2)] text-[#6B8C82] hover:border-[#2F6F5E]"}`}>
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Occupation</label>
                      <select value={form.occupation} onChange={e => setField("occupation", e.target.value)}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select occupation</option>
                        {["Farmer", "Self-employed", "Salaried employee", "Student", "Unemployed", "Homemaker", "Business owner"].map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Education Level</label>
                      <select value={form.education} onChange={e => setField("education", e.target.value)}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select level</option>
                        {["Below 8th standard", "8th pass", "10th pass", "12th pass", "Graduate", "Post-graduate"].map(e => <option key={e} value={e}>{e}</option>)}
                      </select>
                    </div>
                  </div>
                  <Btn variant="primary" size="lg" className="w-full justify-center" onClick={() => setStep(2)} icon={ChevronRight}>Next: Economic Status</Btn>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1C3530] mb-1">Economic Status</h3>
                    <p className="text-sm text-[#6B8C82]">Your income and financial details help us find welfare schemes.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Annual Household Income</label>
                      <select value={form.income} onChange={e => setField("income", e.target.value)}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select range</option>
                        {["Below ₹1 lakh", "₹1–3 lakh", "₹3–6 lakh", "₹6–10 lakh", "₹10–18 lakh", "Above ₹18 lakh"].map(i => <option key={i} value={i}>{i}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Land Holding (if farmer)</label>
                      <select value={form.landHolding} onChange={e => setField("landHolding", e.target.value)}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select</option>
                        {["No land", "Below 1 hectare", "1–2 hectares", "2–5 hectares", "Above 5 hectares"].map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Do you have a bank account?</label>
                      <div className="flex gap-3">
                        {["yes", "no"].map(v => (
                          <button key={v} type="button" onClick={() => setField("bankAccount", v)}
                            className={`px-6 py-2.5 rounded-xl border text-sm font-medium transition-all capitalize cursor-pointer ${form.bankAccount === v ? "bg-[#2F6F5E] text-white border-[#2F6F5E]" : "border-[rgba(47,111,94,0.2)] text-[#6B8C82] hover:border-[#2F6F5E]"}`}>
                            {v === "yes" ? "Yes" : "No"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Btn type="button" variant="secondary" size="lg" className="flex-1 justify-center" onClick={() => setStep(1)} icon={ChevronLeft}>Back</Btn>
                    <Btn type="button" variant="primary" size="lg" className="flex-1 justify-center" onClick={() => setStep(3)} icon={ChevronRight}>Next: Location</Btn>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1C3530] mb-1">Location & Category</h3>
                    <p className="text-sm text-[#6B8C82]">State-specific and category-based schemes need this information.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">State / UT</label>
                      <select value={form.state} onChange={e => { setField("state", e.target.value); setField("city", ""); }}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select state</option>
                        {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    {form.state && (
                      <div>
                        <label className="block text-sm font-medium text-[#1C3530] mb-1.5">City / Location</label>
                        <select value={form.city} onChange={e => setField("city", e.target.value)}
                          className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                          <option value="">Select city</option>
                          {getCities(form.state).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Social Category</label>
                      <select value={form.category} onChange={e => setField("category", e.target.value)}
                        className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30">
                        <option value="">Select category</option>
                        {["General", "OBC", "SC", "ST", "EWS"].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="bg-[#E7F3EF] rounded-xl p-4 flex items-start gap-3">
                    <ShieldCheck size={18} className="text-[#2F6F5E] flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-[#6B8C82]">Your information is used solely to match eligible schemes. We do not store or share personal data without your consent.</p>
                  </div>
                  <div className="flex gap-3">
                    <Btn type="button" variant="secondary" size="lg" className="flex-1 justify-center" onClick={() => setStep(2)} icon={ChevronLeft}>Back</Btn>
                    <Btn type="button" variant="gold" size="lg" className="flex-1 justify-center" onClick={() => setSubmitted(true)} icon={Zap}>Find My Schemes</Btn>
                  </div>
                </div>
              )}
            </Card>
          </>
        ) : (
          <div className="space-y-6 text-left">
            {/* AI analysis banner */}
            <div className="bg-gradient-to-r from-[#2F6F5E] to-[#3a8a74] rounded-2xl p-5 text-white flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Brain size={26} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">AI Analysis Complete!</h3>
                <p className="text-white/80 text-sm">Based on your profile, we found <span className="font-bold text-[#D4A373]">3 schemes</span> you are eligible for out of 340+ analyzed.</p>
              </div>
              <button onClick={() => { setStep(1); setSubmitted(false); }} className="text-white/70 hover:text-white text-xs underline whitespace-nowrap bg-transparent border-0 cursor-pointer">
                Edit Profile
              </button>
            </div>

            {/* Match score cards */}
            <div className="space-y-4">
              {eligibleSchemes.map((s) => (
                <Card key={s.id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.1)] transition-all">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-[#E7F3EF] flex items-center justify-center text-xl">
                        {s.icon}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-[#1C3530] leading-snug">{s.title}</h3>
                        <div className="flex-shrink-0 text-right">
                          <div className="text-lg font-bold text-[#2F6F5E]">{s.matchScore}%</div>
                          <div className="text-[10px] text-[#6B8C82]">match</div>
                        </div>
                      </div>
                      <p className="text-xs text-[#6B8C82] mb-2 flex items-center gap-1"><Building2 size={11} />{s.ministry}</p>
                      <div className="w-full bg-[#E7F3EF] rounded-full h-1.5 mb-2">
                        <div className="bg-[#2F6F5E] h-1.5 rounded-full transition-all" style={{ width: `${s.matchScore}%` }} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle size={12} className="text-[#2F6F5E]" />
                          <span className="text-xs text-[#6B8C82]">{s.reason}</span>
                        </div>
                        <Btn variant="primary" size="md" className="py-2.5 px-5 text-sm font-semibold rounded-xl" onClick={() => navigate("register")}>Apply Now</Btn>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 bg-[#E7F3EF] rounded-xl px-3 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#6B8C82]">Benefit:</span>
                    <span className="text-xs font-semibold text-[#2F6F5E]">{s.benefit}</span>
                  </div>
                </Card>
              ))}
            </div>

            {/* Sign up CTA */}
            <Card className="p-6 text-center bg-gradient-to-br from-[#FAFAF7] to-[#f0f5f3] border-[#2F6F5E]/20">
              <Award size={32} className="text-[#D4A373] mx-auto mb-3" />
              <h3 className="font-bold text-[#1C3530] mb-1.5">Create a Free Account to Apply</h3>
              <p className="text-sm text-[#6B8C82] mb-4">Sign up to get personalized notifications, track applications, and apply directly through PolicyGPT AI.</p>
              <div className="flex gap-3 justify-center">
                <Btn variant="primary" size="lg" onClick={() => navigate("register")} icon={UserPlus}>Create Account</Btn>
                <Btn variant="ghost" size="lg" onClick={() => navigate("login")}>Sign In</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};
