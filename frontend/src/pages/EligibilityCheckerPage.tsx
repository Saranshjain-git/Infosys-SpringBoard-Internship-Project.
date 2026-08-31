import React, { useState, useEffect } from 'react';
import { User, Building2, Users, Check, ChevronLeft, CheckCircle, Layers, Loader, AlertCircle, X, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { INDIAN_STATES, getCities } from '../services/locationData';

export const EligibilityCheckerPage = () => {
  const { navigate, user, fetchProfile } = useAuth();
  const { checkEligibility, setSelectedSchemeId } = usePolicy();
  const [step, setStep] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [checking, setChecking] = useState(false);
  const [matchedSchemes, setMatchedSchemes] = useState<any[]>([]);
  const [howToApplyScheme, setHowToApplyScheme] = useState<any | null>(null);

  const [form, setForm] = useState({
    age: "", gender: "", state: "", city: "", income: "", employment: "", land: "",
    education: "", category: "", disability: "no"
  });

  // Pre-populate form based on logged-in user profile details and show persistent results on mount
  useEffect(() => {
    if (user) {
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

      setForm(prev => ({
        ...prev,
        age: user.age || calculatedAge || prev.age,
        gender: user.gender || prev.gender,
        state: user.state || prev.state,
        city: user.city || prev.city,
        category: user.category || prev.category,
        disability: user.disability || prev.disability,
        employment: user.occupation || employmentVal || prev.employment,
        income: user.income || prev.income,
        land: user.land || prev.land,
        education: user.education || prev.education
      }));

      // If user has already completed eligibility, show the saved results directly
      if (user.hasCheckedEligibility) {
        setMatchedSchemes(user.eligibilityResults || []);
        setShowResults(true);
      }
    }
  }, [user]);

  const isProfileComplete =
    form.age &&
    form.gender &&
    form.state &&
    form.city &&
    form.income &&
    form.employment &&
    form.education &&
    form.category;

  const totalSteps = 3;
  const steps = [
    { title: "Personal Details", icon: User },
    { title: "Economic Profile", icon: Building2 },
    { title: "Social Category", icon: Users },
  ];

  const handleCheckEligibility = async () => {
    if (!isProfileComplete) {
      setMatchedSchemes([]);
      setShowResults(true);
      return;
    }
  
    setChecking(true);
  
    try {
      const res = await checkEligibility(form);
      setMatchedSchemes(res);
      setShowResults(true);
      if (user) {
        await fetchProfile();
      }
    } catch (err) {
      console.error("Eligibility check failed:", err);
    } finally {
      setChecking(false);
    }
  };

  const handleViewDetails = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    localStorage.setItem('detailsSourcePage', 'eligibility-checker');
    navigate("scheme-details");
  };

  // Helper to parse max benefit from text to annual benefit amount
  const parseMaxBenefit = (benefitStr: string): number => {
    const clean = benefitStr.replace(/,/g, '');
    const numbers = clean.match(/\d{3,}/g);
    if (!numbers) return 0;
    
    const parsedNumbers = numbers.map(n => parseInt(n, 10));
    const maxVal = Math.max(...parsedNumbers);

    if (benefitStr.toLowerCase().includes('monthly') || benefitStr.toLowerCase().includes('month') || benefitStr.toLowerCase().includes('pm')) {
      return maxVal * 12;
    }
    return maxVal;
  };

  // Helper to calculate total financial benefits dynamically
  const calculateTotalBenefits = (schemesList: any[]) => {
    let total = 0;
    let hasNumeric = false;
    
    schemesList.forEach(s => {
      const maxVal = parseMaxBenefit(s.benefit || '');
      if (maxVal > 0) {
        total += maxVal;
        hasNumeric = true;
      }
    });

    if (!hasNumeric) return "N/A";
    
    if (total >= 100000) {
      const lakhs = total / 100000;
      return `₹${lakhs.toFixed(1)}L`;
    }
    return `₹${total.toLocaleString('en-IN')}`;
  };

  if (showResults) {
    const matches = matchedSchemes.filter(s => s && ['Published', 'Open', 'Active'].includes(s.status));
    if (!isProfileComplete) {
      return (
        <div className="max-w-2xl mx-auto">
          <Card className="p-10 text-center">
            <AlertCircle
              size={60}
              className="mx-auto text-orange-500 mb-5"
            />
    
            <h2 className="text-2xl font-bold text-[#1C3530] mb-3">
              No Eligibility Results
            </h2>
    
            <p className="text-[#6B8C82] mb-6">
              Please complete your profile before checking eligibility.
            </p>
    
            <Btn
              variant="primary"
              onClick={() => setShowResults(false)}
            >
              Complete Profile
            </Btn>
          </Card>
        </div>
      );
    }

    const highPriorityCount = matches.filter((s, i) => i < 2).length;

    return (
      <div className="max-w-3xl mx-auto space-y-5 text-left font-sans">
        <button onClick={() => { setShowResults(false); setStep(1); }} className="flex items-center gap-1.5 text-sm text-[#6B8C82] hover:text-[#2F6F5E] bg-transparent border-0 cursor-pointer">
          <ChevronLeft size={14} /> Edit Details
        </button>
        <Card className="p-6 bg-gradient-to-br from-[#E7F3EF] to-[#FAFAF7] border-[#2F6F5E]/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-[#2F6F5E] flex items-center justify-center shadow-[0_4px_16px_rgba(47,111,94,0.3)]">
              <CheckCircle size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3530]">Eligibility Results</h2>
              <p className="text-[#6B8C82] text-sm">AI matched <strong className="text-[#2F6F5E]">{matches.length} schemes</strong> to your profile</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#2F6F5E]">{matches.length}</p>
              <p className="text-xs text-[#6B8C82]">Eligible Schemes</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#D4A373]">{highPriorityCount}</p>
              <p className="text-xs text-[#6B8C82]">High Priority</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#1C3530]">{calculateTotalBenefits(matches)}</p>
              <p className="text-xs text-[#6B8C82]">Total Benefits</p>
            </div>
          </div>
        </Card>
        
        {matches.length === 0 ? (
          <Card className="p-10 text-center">
            <AlertCircle size={40} className="mx-auto text-[#6B8C82] mb-3" />
            <p className="text-[#6B8C82] font-semibold text-sm">No eligible schemes found based on your current profile.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((s, i) => (
              <Card key={s.id || s._id} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.06)] transition-all">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${i < 2 ? "bg-[#E7F3EF]" : "bg-[#F0F5F3]"}`}>
                    <Layers size={18} className={i < 2 ? "text-[#2F6F5E]" : "text-[#6B8C82]"} />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-[#1C3530] text-sm">{s.title}</h3>
                      <Badge variant="default">{s.category}</Badge>
                      {i < 2 && <Badge variant="gold">High Priority</Badge>}
                    </div>
                    <p className="text-xs text-[#6B8C82] mb-2">{s.ministry} {s.department ? `• ${s.department}` : ''}</p>
                    <p className="text-sm font-medium text-[#2F6F5E]">{s.benefit}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <div className="flex-1 bg-[#E7F3EF] rounded-full h-1.5 overflow-hidden">
                        <div className="h-full bg-[#2F6F5E] rounded-full" style={{ width: `${95 - i * 10}%` }} />
                      </div>
                      <span className="text-xs text-[#2F6F5E] font-semibold">{95 - i * 10}% match</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Btn variant="primary" size="md" className="py-2.5 px-4 text-xs font-semibold rounded-xl" onClick={() => handleViewDetails(s.id || s._id)}>
                      View Details
                    </Btn>
                    <Btn variant="outline" size="md" className="py-2.5 px-4 text-xs font-semibold rounded-xl" onClick={() => setHowToApplyScheme(s)}>
                      How to Apply
                    </Btn>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* How to Apply Modal */}
        {howToApplyScheme && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
            <Card className="w-full max-w-lg p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
              <button className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[#E7F3EF] bg-transparent border-0 cursor-pointer" onClick={() => setHowToApplyScheme(null)}>
                <X size={16} className="text-[#6B8C82]" />
              </button>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                  <Info size={20} className="text-[#2F6F5E]" />
                </div>
                <div>
                  <Badge variant="success">Official Channel Instructions</Badge>
                  <h3 className="font-bold text-base text-[#1C3530] mt-1.5">{howToApplyScheme.title}</h3>
                  <p className="text-xs text-[#6B8C82] mt-0.5">{howToApplyScheme.ministry} • {howToApplyScheme.department || "All Departments"}</p>
                </div>
              </div>
              <div className="space-y-4 pt-2 border-t border-[rgba(47,111,94,0.06)]">
                <div>
                  <h4 className="text-sm font-semibold text-[#1C3530] mb-1.5">Application Process</h4>
                  <p className="text-sm text-[#6B8C82] leading-relaxed">
                    {howToApplyScheme.policy?.applicationProcess || howToApplyScheme.applicationProcess || "Apply through the official department web portal or at the nearest Common Service Centre (CSC). Keep your Aadhaar number, mobile number, and demographic details ready."}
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
                <Btn variant="primary" size="sm" onClick={() => setHowToApplyScheme(null)}>Close</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  const StepIcon = steps[step - 1].icon;

  return (
    <div className="max-w-2xl mx-auto space-y-5 text-left font-sans">
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-[#1C3530]">Eligibility Checker</h2>
        <p className="text-sm text-[#6B8C82] mt-1">Answer a few questions to find schemes you qualify for</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.title} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${step > i+1 ? "bg-[#2F6F5E] text-white" : step === i+1 ? "bg-[#2F6F5E] text-white ring-4 ring-[#E7F3EF]" : "bg-[#F0F5F3] text-[#6B8C82]"}`}>
              {step > i+1 ? <Check size={14} /> : i+1}
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${step > i+1 ? "bg-[#2F6F5E]" : "bg-[#E7F3EF]"}`} />}
          </div>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[rgba(47,111,94,0.08)]">
          <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">
            <StepIcon size={18} className="text-[#2F6F5E]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#1C3530]">{steps[step-1].title}</h3>
            <p className="text-xs text-[#6B8C82]">Step {step} of {totalSteps}</p>
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <Input label="Age" placeholder="Enter your age" type="number" value={form.age} onChange={v => setForm({...form, age: v})} />
            <Select label="Gender" value={form.gender} onChange={v => setForm({...form, gender: v})}
              options={[{value:"", label:"Select gender"}, {value:"Male", label:"Male"}, {value:"Female", label:"Female"}, {value:"Other", label:"Other / Prefer not to say"}]} />
            <Select label="State / Union Territory" value={form.state} onChange={v => setForm({...form, state: v, city: ""})}
              options={[
                {value:"", label:"Select your state"},
                ...INDIAN_STATES.map(s => ({ value: s, label: s }))
              ]} 
            />
            {form.state && (
              <Select label="City / Location" value={form.city} onChange={v => setForm({...form, city: v})}
                options={[
                  { value: "", label: "Select your city" },
                  ...getCities(form.state).map(c => ({ value: c, label: c }))
                ]}
              />
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Select label="Annual Household Income" value={form.income} onChange={v => setForm({...form, income: v})}
              options={[{value:"", label:"Select income range"}, {value:"0-100000", label:"Below ₹1 Lakh"}, {value:"100000-300000", label:"₹1 – ₹3 Lakh"}, {value:"300000-600000", label:"₹3 – ₹6 Lakh"}, {value:"600000-1200000", label:"₹6 – ₹12 Lakh"}, {value:"1200000+", label:"Above ₹12 Lakh"}]} />
            <Select label="Employment Status" value={form.employment} onChange={v => setForm({...form, employment: v})}
              options={[{value:"", label:"Select status"}, {value:"Farmer", label:"Farmer / Agricultural worker"}, {value:"Self-Employed", label:"Self-employed / Business owner"}, {value:"Salaried", label:"Private sector employee"}, {value:"Govt Service", label:"Government employee"}, {value:"Unemployed", label:"Unemployed"}, {value:"Student", label:"Student"}]} />
            <Select label="Land Holding (if applicable)" value={form.land} onChange={v => setForm({...form, land: v})}
              options={[{value:"", label:"Select land holding"}, {value:"none", label:"No land"}, {value:"marginal", label:"Up to 2 hectares"}, {value:"small", label:"2 – 5 hectares"}, {value:"medium", label:"More than 5 hectares"}]} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <Select label="Highest Education" value={form.education} onChange={v => setForm({...form, education: v})}
              options={[{value:"", label:"Select education level"}, {value:"illiterate", label:"No formal education"}, {value:"primary", label:"Primary (up to Class 8)"}, {value:"secondary", label:"Secondary (Class 10)"}, {value:"higher-secondary", label:"Higher Secondary (Class 12)"}, {value:"graduate", label:"Graduate"}, {value:"post-graduate", label:"Post Graduate"}]} />
            <Select label="Social Category" value={form.category} onChange={v => setForm({...form, category: v})}
              options={[{value:"", label:"Select category"}, {value:"General", label:"General / Open"}, {value:"OBC", label:"OBC (Other Backward Class)"}, {value:"SC", label:"SC (Scheduled Caste)"}, {value:"ST", label:"ST (Scheduled Tribe)"}, {value:"EWS", label:"EWS (Economically Weaker Section)"}]} />
            <div>
              <label className="block text-sm font-medium text-[#1C3530] mb-2">Person with Disability?</label>
              <div className="flex gap-3">
                {[{v:"yes", l:"Yes"}, {v:"no", l:"No"}].map(opt => (
                  <button key={opt.v} onClick={() => setForm({...form, disability: opt.v})}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all cursor-pointer ${form.disability === opt.v ? "border-[#2F6F5E] bg-[#E7F3EF] text-[#2F6F5E]" : "border-[rgba(47,111,94,0.15)] text-[#6B8C82] bg-transparent"}`}>
                    {opt.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-6 pt-4 border-t border-[rgba(47,111,94,0.08)]">
          {step > 1 && <Btn type="button" variant="outline" size="lg" onClick={() => setStep(step-1)} icon={ChevronLeft} className="flex-1 justify-center" disabled={checking}>Previous</Btn>}
          <Btn type="button" variant="primary" size="lg" className="flex-1 justify-center" disabled={checking}
            onClick={() => step < totalSteps ? setStep(step+1) : handleCheckEligibility()}
            icon={step < totalSteps ? undefined : CheckCircle}>
            {checking ? (
              <span className="flex items-center gap-1"><Loader size={14} className="animate-spin" /> Matching...</span>
            ) : step < totalSteps ? (
              "Continue"
            ) : (
              "Check Eligibility"
            )}
          </Btn>
        </div>
      </Card>
    </div>
  );
};
