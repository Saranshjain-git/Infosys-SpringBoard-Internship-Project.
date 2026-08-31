import React, { useState } from 'react';
import { Mail, Lock, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Btn } from '../components/ui/Button';
import { useAuth, Role } from '../context/AuthContext';

export const LoginPage = () => {
  const { navigate, login, error, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("citizen");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError("Please fill in all fields.");
      return;
    }
    setLocalError(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      // Error is handled by AuthContext
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout navigate={navigate}>
      <Card className="p-7">
        <h2 className="text-xl font-bold text-[#1C3530] mb-1 text-left">Welcome back</h2>
        <p className="text-sm text-[#6B8C82] mb-6 text-left">Sign in to access PolicyGPT AI</p>
        
        {/* Role Selector Grid */}
        <div className="mb-5 text-left">
          <label className="block text-sm font-medium text-[#1C3530] mb-2">Login as</label>
          <div className="grid grid-cols-3 gap-2">
            {(["citizen", "government", "admin"] as Role[]).map(r => (
              <button key={r} onClick={() => { setRole(r); clearError(); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all capitalize cursor-pointer ${role === r ? "border-[#2F6F5E] bg-[#E7F3EF] text-[#2F6F5E]" : "border-[rgba(47,111,94,0.15)] text-[#6B8C82] hover:border-[#2F6F5E]/40"}`}>
                {r === "citizen" ? "👤 Citizen" : r === "government" ? "🏛️ Officer" : "⚙️ Admin"}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          {(error || localError) && (
            <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100">
              {localError || error}
            </div>
          )}

          <div className="flex flex-col gap-4 mb-2">
            <Input label="Email Address" placeholder="yourname@example.com" type="email" value={email} onChange={setEmail} icon={Mail} />
            <Input label="Password" placeholder="Enter your password" type="password" value={password} onChange={setPassword} icon={Lock} />
          </div>

          <div className="flex items-center justify-between mb-5">
            <label className="flex items-center gap-2 text-xs text-[#6B8C82] cursor-pointer">
              <input type="checkbox" className="rounded" /> Remember me
            </label>
            <button type="button" onClick={() => navigate("forgot-password")} className="text-xs text-[#2F6F5E] font-medium hover:underline bg-transparent border-0 cursor-pointer">Forgot password?</button>
          </div>

          <Btn type="submit" variant="primary" size="lg" className="w-full justify-center font-semibold" disabled={loading}>
            {loading ? <span className="flex items-center gap-2"><RefreshCw size={14} className="animate-spin" /> Signing in...</span> : "Sign In"}
          </Btn>
        </form>

        <p className="text-center text-sm text-[#6B8C82] mt-5">
          Don&apos;t have an account?{" "}
          <button onClick={() => navigate("register")} className="text-[#2F6F5E] font-semibold hover:underline bg-transparent border-0 cursor-pointer">Create account</button>
        </p>
      </Card>
    </AuthLayout>
  );
};
