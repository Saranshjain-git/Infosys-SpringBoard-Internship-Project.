import React from 'react';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { PolicyProvider } from '../context/PolicyContext';
import { DashboardLayout } from '../components/DashboardLayout';
import { PublicLayout } from '../components/PublicLayout';

// Public & Auth Pages
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { PublicPoliciesPage } from '../pages/PublicPoliciesPage';
import { PublicSchemesPage } from '../pages/PublicSchemesPage';
import { PublicEligibilityPage } from '../pages/PublicEligibilityPage';
import { PublicAboutPage } from '../pages/PublicAboutPage';
import { VerifyOtpPage } from '../pages/VerifyOtpPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';

// Dashboard & Management Pages
import { CitizenDashboard } from '../pages/CitizenDashboard';
import { GovernmentDashboard } from '../pages/GovernmentDashboard';
import { AdminDashboard } from '../pages/AdminDashboard';
import { PolicySearchPage } from '../pages/PolicySearchPage';
import { PolicyDetailsPage } from '../pages/PolicyDetailsPage';
import { SchemeDetailsPage } from '../pages/SchemeDetailsPage';
import { PolicyManagementPage } from '../pages/PolicyManagementPage';
import { SchemeManagementPage } from '../pages/SchemeManagementPage';
import { EligibilityCheckerPage } from '../pages/EligibilityCheckerPage';
import { PolicyComparisonPage } from '../pages/PolicyComparisonPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { ReportsDashboardPage } from '../pages/ReportsDashboardPage';
import { AnalyticsDashboardPage } from '../pages/AnalyticsDashboardPage';
import { FeedbackSupportPage } from '../pages/FeedbackSupportPage';
import { ProfilePage } from '../pages/ProfilePage';
import { UserManagementPage } from '../pages/UserManagementPage';
import { AuditLogsPage } from '../pages/AuditLogsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { SavedPoliciesPage } from '../pages/SavedPoliciesPage';

function AppContent() {
  const { page, user, navigate } = useAuth();

  const publicPages = [
    "landing", "login", "register", "forgot-password", "verify-otp", "reset-password",
    "public-policies", "public-schemes", "public-eligibility", "public-about"
  ];
  const isProtected = !!(user && !publicPages.includes(page));

  React.useEffect(() => {
    if (!isProtected) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "Are you sure you want to leave?";
      return "Are you sure you want to leave?";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    // Trap browser back button
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      const confirmLeave = window.confirm("Are you sure you want to leave?");
      if (confirmLeave) {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        window.removeEventListener("popstate", handlePopState);
        window.history.go(-1);
      } else {
        window.history.pushState(null, "", window.location.href);
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isProtected]);

  // Public/auth pages
  if (page === "landing") return <LandingPage />;
  if (page === "login") return <LoginPage />;
  if (page === "register") return <RegisterPage />;
  if (page === "forgot-password") return <ForgotPasswordPage />;
  if (page === "verify-otp") return <VerifyOtpPage />;
  if (page === "reset-password") return <ResetPasswordPage />;
  if (page === "public-policies") return <PublicPoliciesPage />;
  if (page === "public-schemes") return <PublicSchemesPage />;
  if (page === "public-eligibility") return <PublicEligibilityPage />;
  if (page === "public-about") return <PublicAboutPage />;

  // Protected pages wrapped in DashboardLayout
  const renderDashboardPage = () => {
    switch (page) {
      case "citizen-dashboard": return <CitizenDashboard />;
      case "government-dashboard": return <GovernmentDashboard />;
      case "admin-dashboard": return <AdminDashboard />;
      case "policy-search":
        if (user?.role === 'government') return <GovernmentDashboard />;
        return <PolicySearchPage />;
      case "policy-details": return <PolicyDetailsPage />;
      case "scheme-details": return <SchemeDetailsPage />;
      case "policy-management": return <PolicyManagementPage />;
      case "scheme-management": return <SchemeManagementPage />;
      case "eligibility-checker": return <EligibilityCheckerPage />;
      case "policy-comparison": return <PolicyComparisonPage />;
      case "notifications": return <NotificationsPage />;
      case "reports": return <ReportsDashboardPage />;
      case "analytics":
        if (user?.role === 'government') return <GovernmentDashboard />;
        return <AnalyticsDashboardPage />;
      case "feedback": return <FeedbackSupportPage />;
      case "profile": return <ProfilePage />;
      case "user-management": return <UserManagementPage />;
      case "audit-logs": return <AuditLogsPage />;
      case "settings": return <SettingsPage />;
      case "saved-policies": return <SavedPoliciesPage />;
      default: return <CitizenDashboard />;
    }
  };

  if (!user && (page === "policy-details" || page === "scheme-details")) {
    return (
      <PublicLayout>
        <div className="bg-[#FAFAF7] py-8 px-4 sm:px-6">
          {renderDashboardPage()}
        </div>
      </PublicLayout>
    );
  }

  // Fallback for unauthenticated users accessing protected dashboard pages
  if (!user) {
    return <LandingPage />;
  }

  return (
    <DashboardLayout>
      {renderDashboardPage()}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PolicyProvider>
        <AppContent />
        <Toaster position="top-right" richColors />
      </PolicyProvider>
    </AuthProvider>
  );
}
