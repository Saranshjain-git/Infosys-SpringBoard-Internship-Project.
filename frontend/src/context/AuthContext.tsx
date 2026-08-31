import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

export type Page =
  | "landing" | "login" | "register" | "forgot-password" | "verify-otp"
  | "reset-password"
  | "public-policies" | "public-schemes" | "public-eligibility" | "public-about"
  | "citizen-dashboard" | "government-dashboard" | "admin-dashboard"
  | "policy-search" | "policy-details" | "scheme-details"
  | "policy-management" | "scheme-management"
  | "eligibility-checker" | "policy-comparison"
  | "notifications" | "reports" | "analytics"
  | "feedback" | "profile" | "user-management" | "audit-logs" | "settings"
  | "saved-policies";

export type Role = "citizen" | "government" | "admin";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isVerified: boolean;
  phone?: string;
  state?: string;
  city?: string;
  dob?: string;
  gender?: "Male" | "Female" | "Other" | string;
  category?: string;
  occupation?: string;
  disability?: string;
  department?: {
    _id?: string;
    id?: string;
    name?: string;
    ministry?: string;
  } | any;
  age?: string;
  income?: string;
  land?: string;
  education?: string;
  hasCheckedEligibility?: boolean;
  eligibilityResults?: any[];
}

interface AuthContextType {
  user: User | null;
  role: Role | null;
  page: Page;
  loading: boolean;
  error: string | null;
  navigate: (p: Page) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, data: any) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [page, setPage] = useState<Page>("landing");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      const res = await authService.getProfile();
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('user', JSON.stringify(res.user));
      }
    } catch (err) {
      console.warn("Failed to fetch user profile, using local state", err);
    }
  };

  useEffect(() => {
    // Detect reset password token from URL on mount
    const path = window.location.pathname;
    const urlParams = new URLSearchParams(window.location.search);
    const queryToken = urlParams.get('token');
    const queryPage = urlParams.get('page');

    let hasResetToken = false;
    if (path.startsWith('/reset-password/')) {
      const resetToken = path.split('/').pop();
      if (resetToken) {
        setPage('reset-password');
        sessionStorage.setItem('resetPasswordToken', resetToken);
        window.history.replaceState(null, '', '/');
        hasResetToken = true;
      }
    } else if (queryPage === 'reset-password' && queryToken) {
      setPage('reset-password');
      sessionStorage.setItem('resetPasswordToken', queryToken);
      window.history.replaceState(null, '', '/');
      hasResetToken = true;
    }

    if (!hasResetToken) {
      // Check local storage for existing session
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('accessToken');
      if (storedUser && token) {
        try {
          const parsedUser = JSON.parse(storedUser) as User;
          setUser(parsedUser);
          setRole(parsedUser.role);
          
          // Direct to their respective dashboard on load
          if (parsedUser.role === 'admin') setPage('admin-dashboard');
          else if (parsedUser.role === 'government') setPage('government-dashboard');
          else setPage('citizen-dashboard');

          // Fetch latest profile in background
          fetchProfile();
        } catch (e) {
          // Clear corrupt state
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
    }
    setLoading(false);
  }, []);

  const navigate = (p: Page) => {
    setPage(p);
    setError(null);
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login({ email, password });
      if (res.success) {
        const loggedUser = res.user as User;
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        
        setUser(loggedUser);
        setRole(loggedUser.role);
        
        if (loggedUser.role === 'admin') setPage('admin-dashboard');
        else if (loggedUser.role === 'government') setPage('government-dashboard');
        else setPage('citizen-dashboard');
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Invalid email or password.';
      setError(errorMsg);
      if (err.response?.data?.unverified) {
        sessionStorage.setItem("verifyEmail", email);
        setPage("verify-otp");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    setError(null);
    try {
      await authService.register(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOtp(email, otp);
      if (res.success) {
        sessionStorage.removeItem("verifyEmail");
        setPage('login');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'OTP verification failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async (email: string) => {
    setError(null);
    try {
      await authService.resendOtp(email);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
      throw err;
    }
  };

  const forgotPassword = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      await authService.forgotPassword(email);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Forgot password request failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (token: string, data: any) => {
    setLoading(true);
    setError(null);
    try {
      await authService.resetPassword(token, data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Password reset failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      // Proceed even on failure to log out
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
      setRole(null);
      setPage('landing');
      setLoading(false);
    }
  };

  const updateProfile = async (data: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.updateProfile(data);
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('user', JSON.stringify(res.user));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Profile update failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        page,
        loading,
        error,
        navigate,
        login,
        register,
        verifyOtp,
        resendOtp,
        forgotPassword,
        resetPassword,
        logout,
        clearError,
        fetchProfile,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
