import React, { useState } from 'react';
import { User, Mail, Phone, Lock, ChevronLeft, Check, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Btn } from '../components/ui/Button';
import { useAuth, Role } from '../context/AuthContext';
import { INDIAN_STATES, getCities } from '../services/locationData';

export const RegisterPage = () => {
  const { navigate, register, login, error, clearError } = useAuth();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role>("citizen");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    state: "",
    city: "",
    department: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleNextStep = () => {
    if (!form.name || !form.email || !form.phone) {
      setLocalError("Please fill in all basic fields.");
      return;
    }
    setLocalError(null);
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.state || !form.city || !form.password || !form.confirmPassword) {
      setLocalError("Please fill in all fields.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setLocalError("Password must be at least 8 characters long.");
      return;
    }

    setLocalError(null);
    setLoading(true);
    try {
      // Register with the backend API
      const registrationPayload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: role,
        state: form.state,
        city: form.city,
        department: role === "government" ? (form.department || "Ministry of Agriculture") : undefined,
        password: form.password
      };
      
      await register(registrationPayload);
      
      sessionStorage.setItem("verifyEmail", form.email);
      navigate("verify-otp");
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout navigate={navigate}>
      <Card className="p-7">
        <div className="flex items-center gap-3 mb-6">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? "bg-[#2F6F5E] text-white" : "bg-[#E7F3EF] text-[#6B8C82]"}`}>
                {step > s ? <Check size={12} /> : s}
              </div>
              {s < 2 && <div className={`flex-1 h-px ${step > s ? "bg-[#2F6F5E]" : "bg-[rgba(47,111,94,0.15)]"}`} />}
            </div>
          ))}
          <span className="text-xs text-[#6B8C82] ml-2">Step {step} of 2</span>
        </div>

        {(error || localError) && (
          <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 mb-4 text-left">
            {localError || error}
          </div>
        )}

        {step === 1 ? (
          <div className="text-left">
            <h2 className="text-xl font-bold text-[#1C3530] mb-1">Create Account</h2>
            <p className="text-sm text-[#6B8C82] mb-5">Join PolicyGPT AI – Government of India</p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#1C3530] mb-2">Register as</label>
              <div className="grid grid-cols-3 gap-2">
                {(["citizen", "government", "admin"] as Role[]).map(r => (
                  <button key={r} type="button" onClick={() => { setRole(r); clearError(); }}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer ${role === r ? "border-[#2F6F5E] bg-[#E7F3EF] text-[#2F6F5E]" : "border-[rgba(47,111,94,0.15)] text-[#6B8C82]"}`}>
                    {r === "citizen" ? "Citizen" : r === "government" ? "Officer" : "Admin"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 mb-5">
              <Input label="Full Name" placeholder="e.g. Ramesh Sharma" value={form.name} onChange={v => setForm({...form, name: v})} icon={User} />
              <Input label="Email Address" placeholder="email@example.com" type="email" value={form.email} onChange={v => setForm({...form, email: v})} icon={Mail} />
              <Input label="Mobile Number" placeholder="+91 98765 43210" value={form.phone} onChange={v => setForm({...form, phone: v})} icon={Phone} />
            </div>

            <Btn variant="primary" size="lg" className="w-full justify-center" onClick={handleNextStep}>Continue</Btn>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="text-left">
            <h2 className="text-xl font-bold text-[#1C3530] mb-1">Profile Details</h2>
            <p className="text-sm text-[#6B8C82] mb-5">Complete your profile for accurate scheme matching</p>
            
            <div className="flex flex-col gap-3 mb-5">
              <Select label="State / UT" value={form.state} onChange={v => setForm({...form, state: v, city: ""})}
                options={[
                  { value: "", label: "Select your state" },
                  ...INDIAN_STATES.map(s => ({ value: s, label: s }))
                ]} 
              />

              {form.state && (
                <Select label="City / UT Location" value={form.city} onChange={v => setForm({...form, city: v})}
                  options={[
                    { value: "", label: "Select your city" },
                    ...getCities(form.state).map(c => ({ value: c, label: c }))
                  ]}
                />
              )}
              
              {role === "government" && (
                <Select label="Ministry / Department" value={form.department} onChange={v => setForm({...form, department: v})}
                  options={[
                    { value: "", label: "Select your department" },
                    { value: "Ministry of Agriculture", label: "Ministry of Agriculture" },
                    { value: "Ministry of Health", label: "Ministry of Health & Family Welfare" },
                    { value: "Ministry of Education", label: "Ministry of Education" },
                    { value: "Ministry of Finance", label: "Ministry of Finance" }
                  ]}
                />
              )}

              <Input label="Create Password" placeholder="Minimum 8 characters" type="password" value={form.password} onChange={v => setForm({...form, password: v})} icon={Lock} />
              <Input label="Confirm Password" placeholder="Re-enter password" type="password" value={form.confirmPassword} onChange={v => setForm({...form, confirmPassword: v})} icon={Lock} />
            </div>

            <div className="flex items-start gap-2 mb-5">
              <input type="checkbox" className="mt-0.5 rounded" required />
              <p className="text-xs text-[#6B8C82]">I agree to the <span className="text-[#2F6F5E] cursor-pointer">Terms of Service</span> and <span className="text-[#2F6F5E] cursor-pointer">Privacy Policy</span> of Government of India.</p>
            </div>

            <div className="flex gap-2">
              <Btn type="button" variant="outline" size="lg" className="flex-1 justify-center" onClick={() => setStep(1)} icon={ChevronLeft}>Back</Btn>
              <Btn type="submit" variant="primary" size="lg" className="flex-1 justify-center" disabled={loading}>
                {loading ? <span className="flex items-center gap-2"><RefreshCw size={14} className="animate-spin" />Creating...</span> : "Create Account"}
              </Btn>
            </div>
          </form>
        )}

        <p className="text-center text-sm text-[#6B8C82] mt-4">
          Already have an account? <button onClick={() => navigate("login")} className="text-[#2F6F5E] font-semibold hover:underline bg-transparent border-0 cursor-pointer">Sign in</button>
        </p>
      </Card>
    </AuthLayout>
  );
};
