import React, { useState, useEffect } from 'react';
import { Mail, Lock, RefreshCw, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Btn } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const VerifyOtpPage = () => {
  const { navigate, verifyOtp, resendOtp, error: contextError, clearError } = useAuth();
  const [email, setEmail] = useState(() => sessionStorage.getItem("verifyEmail") || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Timer state for resending OTP
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    clearError();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setLocalError("Please provide an email address to verify.");
      return;
    }
    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setLocalError("Please enter a valid 6-digit OTP code.");
      return;
    }

    setLocalError(null);
    setSuccessMessage(null);
    setLoading(true);
    clearError();

    try {
      await verifyOtp(email, otp);
      setSuccessMessage("Account successfully verified! Redirecting...");
      // The verifyOtp function in AuthContext will automatically update user state and redirect to dashboard
    } catch (err: any) {
      // Errors are also in contextError but we catch to stop loading state properly
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setLocalError("Please provide an email address first.");
      return;
    }

    setLoading(true);
    setLocalError(null);
    setSuccessMessage(null);
    clearError();

    try {
      await resendOtp(email);
      setSuccessMessage("A new verification code has been sent to your email.");
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout navigate={navigate}>
      <Card className="p-7">
        <h2 className="text-xl font-bold text-[#1C3530] mb-1 text-left">Verify Your Account</h2>
        <p className="text-sm text-[#6B8C82] mb-6 text-left">
          We sent a 6-digit verification code to <span className="font-semibold text-[#2F6F5E]">{email || "your email"}</span>
        </p>

        <form onSubmit={handleVerify} className="space-y-4 text-left">
          {(contextError || localError) && (
            <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100">
              {localError || contextError}
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 text-green-700 text-xs p-3 rounded-xl border border-green-100 flex items-center gap-2">
              <CheckCircle2 size={14} className="flex-shrink-0" />
              {successMessage}
            </div>
          )}

          {!sessionStorage.getItem("verifyEmail") && (
            <Input
              label="Email Address"
              placeholder="Enter your registered email"
              type="email"
              value={email}
              onChange={setEmail}
              icon={Mail}
              required
            />
          )}

          <Input
            label="Verification Code (OTP)"
            placeholder="Enter 6-digit OTP code"
            type="text"
            maxLength={6}
            value={otp}
            onChange={setOtp}
            icon={Lock}
            required
            className="tracking-widest text-center"
          />

          <Btn type="submit" variant="primary" size="lg" className="w-full justify-center font-semibold" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin" /> Verifying...
              </span>
            ) : (
              "Verify & Activate"
            )}
          </Btn>

          <div className="flex items-center justify-between mt-4">
            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend || loading}
              className={`text-xs font-semibold bg-transparent border-0 cursor-pointer ${canResend && !loading ? "text-[#2F6F5E] hover:underline" : "text-[#A0B4AE] cursor-not-allowed"
                }`}
            >
              Resend OTP {!canResend && `(${countdown}s)`}
            </button>

            <button
              type="button"
              onClick={() => navigate("login")}
              className="flex items-center gap-1 text-xs text-[#6B8C82] hover:text-[#1C3530] font-medium bg-transparent border-0 cursor-pointer"
            >
              <ChevronLeft size={14} /> Back to Login
            </button>
          </div>
        </form>
      </Card>
    </AuthLayout>
  );
};
