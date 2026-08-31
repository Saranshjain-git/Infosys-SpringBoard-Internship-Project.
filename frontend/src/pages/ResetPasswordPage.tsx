import React, { useState } from 'react';
import { Lock, ChevronLeft, CheckCircle } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Btn } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export const ResetPasswordPage = () => {
  const { navigate, resetPassword, error: authError } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setLocalError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }

    setLocalError(null);
    setLoading(true);

    const token = sessionStorage.getItem('resetPasswordToken') || '';
    if (!token) {
      setLocalError("Invalid or missing reset token. Please request a new link.");
      setLoading(false);
      return;
    }

    try {
      await resetPassword(token, { password });
      toast.success("Password reset successfully!");
      setSuccess(true);
      sessionStorage.removeItem('resetPasswordToken');
    } catch (err: any) {
      console.error(err);
      setLocalError(err.response?.data?.message || authError || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout navigate={navigate}>
      <Card className="p-7">
        {!success ? (
          <form onSubmit={handleSubmit} className="text-left">
            <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mb-5 mx-auto">
              <Lock size={24} className="text-[#2F6F5E]" />
            </div>
            <h2 className="text-xl font-bold text-[#1C3530] text-center mb-1">Reset Password</h2>
            <p className="text-sm text-[#6B8C82] text-center mb-6">Choose a strong new password for your account</p>
            
            {(localError || authError) && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 mb-4">
                {localError || authError}
              </div>
            )}

            <Input 
              label="New Password" 
              placeholder="••••••••" 
              type="password" 
              value={password} 
              onChange={setPassword} 
              icon={Lock} 
              className="mb-4" 
            />
            <Input 
              label="Confirm New Password" 
              placeholder="••••••••" 
              type="password" 
              value={confirmPassword} 
              onChange={setConfirmPassword} 
              icon={Lock} 
              className="mb-5" 
            />

            <Btn type="submit" variant="primary" size="lg" className="w-full justify-center" disabled={loading}>
              {loading ? "Updating..." : "Reset Password"}
            </Btn>
            <button type="button" onClick={() => navigate("login")} className="flex items-center gap-1 text-sm text-[#6B8C82] hover:text-[#2F6F5E] mt-4 mx-auto bg-transparent border-0 cursor-pointer">
              <ChevronLeft size={14} /> Back to Sign In
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mb-5 mx-auto">
              <CheckCircle size={24} className="text-[#2F6F5E]" />
            </div>
            <h2 className="text-xl font-bold text-[#1C3530] mb-2">Password Reset Successful</h2>
            <p className="text-sm text-[#6B8C82] mb-6">You can now log in with your new password.</p>
            <Btn variant="primary" size="lg" className="w-full justify-center" onClick={() => navigate("login")}>Sign In</Btn>
          </div>
        )}
      </Card>
    </AuthLayout>
  );
};
