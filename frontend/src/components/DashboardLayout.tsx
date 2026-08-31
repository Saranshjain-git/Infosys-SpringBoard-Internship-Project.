import React, { useState, useEffect } from 'react';
import {
  Home, Search, CheckCircle, BarChart2, Layers, Bell, MessageSquare,
  User, Users, FileText, Activity, Settings, LogOut, Menu, X, Bookmark
} from 'lucide-react';
import { useAuth, Page, Role } from '../context/AuthContext';
import { LogoBrand } from './ui/Logo';
import { Btn } from './ui/Button';
import api from '../services/api';
import { toast } from 'sonner';

const navItems: Record<Role, { page: Page; icon: React.ComponentType<{ size?: number; className?: string }>; label: string; badge?: number }[]> = {
  citizen: [
    { page: "citizen-dashboard", icon: Home, label: "Dashboard" },
    { page: "policy-search", icon: Search, label: "Policy Search" },
    { page: "eligibility-checker", icon: CheckCircle, label: "Eligibility Checker" },
    { page: "policy-comparison", icon: BarChart2, label: "Compare Policies" },
    { page: "scheme-details", icon: Layers, label: "Schemes" },
    { page: "saved-policies", icon: Bookmark, label: "Saved Policies" },
    { page: "notifications", icon: Bell, label: "Notifications", badge: 3 },
    { page: "feedback", icon: MessageSquare, label: "Feedback & Support" },
    { page: "profile", icon: User, label: "Profile" },
  ],
  government: [
    { page: "government-dashboard", icon: Home, label: "Dashboard" },
    { page: "policy-management", icon: FileText, label: "Policy Management" },
    { page: "scheme-management", icon: Layers, label: "Scheme Management" },
    { page: "reports", icon: Activity, label: "Reports" },
    { page: "notifications", icon: Bell, label: "Notifications", badge: 5 },
    { page: "profile", icon: User, label: "Profile" },
  ],
  admin: [
    { page: "admin-dashboard", icon: Home, label: "Dashboard" },
    { page: "user-management", icon: Users, label: "User Management" },
    { page: "policy-management", icon: FileText, label: "Policy Management" },
    { page: "scheme-management", icon: Layers, label: "Scheme Management" },
    { page: "analytics", icon: BarChart2, label: "Analytics" },
    { page: "audit-logs", icon: Activity, label: "Audit Logs" },
    { page: "reports", icon: Activity, label: "Reports" },
    { page: "notifications", icon: Bell, label: "Notifications" },
    { page: "settings", icon: Settings, label: "Settings" },
  ],
};

interface SidebarProps {
  role: Role;
  currentPage: Page;
  navigate: (p: Page) => void;
  user: { name: string; role: Role };
  logout: () => void;
  isOpen: boolean;
  onClose: () => void;
  notifCount?: number;
}

const Sidebar = ({ role, currentPage, navigate, user, logout, isOpen, onClose, notifCount = 0 }: SidebarProps) => {
  const items = navItems[role] || navItems.citizen;
  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={onClose} />}
      <aside className={`fixed md:relative top-0 left-0 h-full z-40 w-64 flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        style={{ background: "linear-gradient(180deg, #2F6F5E 0%, #245549 60%, #1C4238 100%)" }}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <LogoBrand size="sm" dark />
            <button className="md:hidden p-1.5 rounded-lg hover:bg-white/10 bg-transparent border-0 cursor-pointer" onClick={onClose}>
              <X size={16} className="text-white/70" />
            </button>
          </div>
        </div>
        <div className="px-3 py-3 border-b border-white/10">
          <div className="bg-white/10 rounded-xl px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#D4A373] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-white/55 capitalize">{user.role} User</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest px-2 mb-3 text-left">Navigation</p>
          <div className="flex flex-col gap-0.5">
            {items.map(item => {
              const isActive = currentPage === item.page;
              return (
                <button key={item.page} onClick={() => { navigate(item.page); onClose(); }}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all bg-transparent border-0 cursor-pointer ${isActive ? "bg-white text-[#2F6F5E] shadow-md font-semibold border-l-4 border-[#D4A373] rounded-r-xl rounded-l-none" : "text-white/75 hover:text-white hover:bg-white/10 rounded-xl"}`}>
                  <item.icon size={17} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.page === 'notifications' && notifCount > 0 ? (
                    <span className="w-5 h-5 rounded-full bg-[#D4A373] text-white text-[10px] font-bold flex items-center justify-center">{notifCount}</span>
                  ) : item.page !== 'notifications' && item.badge ? (
                    <span className="w-5 h-5 rounded-full bg-[#D4A373] text-white text-[10px] font-bold flex items-center justify-center">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
        <div className="p-3 border-t border-white/10">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all bg-transparent border-0 cursor-pointer">
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

interface TopBarProps {
  title: string;
  navigate: (p: Page) => void;
  currentPage: Page;
  user: { name: string; role: Role };
  setSidebarOpen: (v: boolean) => void;
  notifCount?: number;
}

const TopBar = ({ title, navigate, currentPage, user, setSidebarOpen, notifCount = 0 }: TopBarProps) => (
  <div className="h-16 bg-white border-b border-[rgba(47,111,94,0.1)] flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
    <div className="flex items-center gap-3">
      <button className="md:hidden p-2 rounded-lg hover:bg-[#E7F3EF] bg-transparent border-0 cursor-pointer" onClick={() => setSidebarOpen(true)}>
        <Menu size={20} className="text-[#2F6F5E]" />
      </button>
      <div className="text-left">
        <h1 className="text-lg font-semibold text-[#1C3530]">{title}</h1>
      </div>
    </div>
    <div className="flex items-center gap-2">
      {currentPage !== "citizen-dashboard" && (
        <div className="relative hidden sm:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
          <input placeholder="Search policies..." className="w-48 lg:w-64 pl-9 pr-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.12)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20" />
        </div>
      )}
      <button onClick={() => navigate("notifications")} className="relative p-2 rounded-xl hover:bg-[#E7F3EF] transition-colors bg-transparent border-0 cursor-pointer">
        <Bell size={19} className="text-[#6B8C82]" />
        {notifCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#D4A373] rounded-full" />}
      </button>
      <button onClick={() => navigate("profile")} className="w-9 h-9 rounded-xl bg-[#2F6F5E] text-white text-sm font-bold flex items-center justify-center hover:bg-[#245a4a] transition-colors border-0 cursor-pointer">
        {user.name.charAt(0)}
      </button>
    </div>
  </div>
);

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, page, navigate, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const knownIdsRef = React.useRef<Set<string>>(new Set());
  const isFirstFetch = React.useRef(true);

  const fetchNotifCount = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data && res.data.success) {
        const list = res.data.data || [];
        const unreadCount = list.filter((n: any) => !n.read).length;
        setNotifCount(unreadCount);

        const currentIds = new Set<string>(list.map((n: any) => n._id || n.id));

        if (!isFirstFetch.current) {
          list.forEach((n: any) => {
            const id = n._id || n.id;
            if (!knownIdsRef.current.has(id) && !n.read) {
              toast(n.title || "New Notification", {
                description: n.message || "",
                action: {
                  label: "View",
                  onClick: () => navigate("notifications")
                }
              });
            }
          });
        } else {
          isFirstFetch.current = false;
        }

        knownIdsRef.current = currentIds;
      }
    } catch (e) {
      console.warn("Failed to fetch unread notifications count", e);
    }
  };

  useEffect(() => {
    if (user) {
      isFirstFetch.current = true;
      fetchNotifCount();
      const interval = setInterval(fetchNotifCount, 8000); // Poll every 8s for live feel

      const handleUpdate = () => {
        fetchNotifCount();
      };
      window.addEventListener('notifications-updated', handleUpdate);

      return () => {
        clearInterval(interval);
        window.removeEventListener('notifications-updated', handleUpdate);
      };
    }
  }, [user]);

  if (!user) return null;

  const pageTitles: Partial<Record<Page, string>> = {
    "citizen-dashboard": "Dashboard", "government-dashboard": "Dashboard", "admin-dashboard": "Dashboard",
    "policy-search": "Policy Search", "policy-details": "Policy Details", "scheme-details": user?.role === 'citizen' ? "Schemes" : "Scheme Details",
    "policy-management": "Policy Management", "scheme-management": "Scheme Management",
    "eligibility-checker": "Eligibility Checker", "policy-comparison": "Policy Comparison",
    "saved-policies": "Saved Policies",
    "notifications": "Notifications", "reports": "Reports", "analytics": "Analytics Dashboard",
    "feedback": "Feedback & Support", "profile": "My Profile",
    "user-management": "User Management", "audit-logs": "Audit Logs", "settings": "Settings",
  };

  return (
    <div className="flex h-screen bg-[#FAFAF7] overflow-hidden font-sans">
      <Sidebar role={user.role} currentPage={page} navigate={navigate} user={user}
        logout={() => setShowLogoutConfirm(true)} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} notifCount={notifCount} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <TopBar title={pageTitles[page] || "Dashboard"} navigate={navigate}
          currentPage={page} user={user} setSidebarOpen={setSidebarOpen} notifCount={notifCount} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#FAFAF7]">{children}</main>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-xl space-y-4 border border-[#2F6F5E]/10">
            <h3 className="text-lg font-semibold text-[#1C3530]">Are you sure you want to logout?</h3>
            <div className="flex justify-center gap-3">
              <Btn
                variant="ghost"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </Btn>
              <Btn
                variant="danger"
                onClick={async () => {
                  setShowLogoutConfirm(false);
                  await logout();
                }}
              >
                Logout
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};