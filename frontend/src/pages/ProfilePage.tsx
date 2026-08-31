import React, { useState, useEffect } from 'react';
import { User as UserIcon, Mail, Phone, Calendar, Lock, ShieldCheck, Activity, Check, Edit2, Clock, Info, CheckCircle2, AlertTriangle, FileText, Layers, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { INDIAN_STATES, getCities } from '../services/locationData';
import { toast } from 'sonner';
import api from '../services/api';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();

  if (user?.role === 'government') {
    return <GovernmentProfileView />;
  }

  return <StandardProfileView />;
};

const GovernmentProfileView = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<"info" | "activity" | "settings">("info");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    state: "",
    city: ""
  });

  // Password Change Modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changing, setChanging] = useState(false);

  // Activities logs state
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  // Settings state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [themeMode, setThemeMode] = useState("light");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        state: user.state || "",
        city: user.city || ""
      });
    }
  }, [user]);

  const fetchActivities = async () => {
    setLoadingActivities(true);
    try {
      const res = await api.get('/auth/activity');
      if (res.data && res.data.success) {
        setActivities(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load activity logs:", err);
    } finally {
      setLoadingActivities(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'activity') {
      fetchActivities();
    }
  }, [activeTab]);

  const handleSave = async () => {
    try {
      await updateProfile(form);
      toast.success("Profile details updated successfully!");
      setEditing(false);
    } catch (err: any) {
      console.error("Failed to update profile:", err);
      toast.error(err.response?.data?.message || "Failed to update profile.");
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setChanging(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      if (res.data && res.data.success) {
        toast.success("Password updated successfully!");
        setShowPasswordModal(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to change password.");
    } finally {
      setChanging(false);
    }
  };

  const handleSaveSettings = () => {
    toast.success("Account settings updated successfully!");
  };

  const getLogIcon = (action: string) => {
    const act = action.toLowerCase();
    if (act.includes('approved')) return <CheckCircle2 size={15} className="text-green-600" />;
    if (act.includes('rejected')) return <AlertTriangle size={15} className="text-red-600" />;
    if (act.includes('submitted')) return <Send size={15} className="text-blue-500" />;
    if (act.includes('scheme')) return <Layers size={15} className="text-[#D4A373]" />;
    return <FileText size={15} className="text-[#2F6F5E]" />;
  };

  const getLogColorClass = (action: string) => {
    const act = action.toLowerCase();
    if (act.includes('approved')) return 'bg-green-50 border-green-100';
    if (act.includes('rejected')) return 'bg-red-50 border-red-100';
    if (act.includes('submitted')) return 'bg-blue-50 border-blue-100';
    return 'bg-[#FAFAF7] border-[rgba(47,111,94,0.06)]';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 text-left font-sans animate-fade-in">
      {/* Premium Profile Header */}
      <Card className="p-6 overflow-hidden relative bg-gradient-to-r from-[#2F6F5E] via-[#245549] to-[#1C4238] text-white">
        <div className="flex items-start justify-between gap-5 flex-col sm:flex-row relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md text-white text-3xl font-extrabold flex items-center justify-center border border-white/20 shadow-lg">
              {user?.name ? user.name.charAt(0) : "O"}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white leading-tight">{user?.name}</h2>
              <p className="text-xs text-white/70 mt-0.5">{user?.email}</p>
              <div className="flex gap-2 mt-3 flex-wrap">
                <Badge variant="gold">Government Officer</Badge>
                <Badge variant="success">Active</Badge>
              </div>
            </div>
          </div>
          {activeTab === 'info' && (
            <Btn variant="gold" size="md" icon={editing ? Check : Edit2} onClick={() => editing ? handleSave() : setEditing(true)} className="w-full sm:w-auto justify-center">
              {editing ? "Save Profile" : "Edit Profile"}
            </Btn>
          )}
        </div>
      </Card>

      {/* Tabs Menu */}
      <div className="flex border-b border-[rgba(47,111,94,0.1)] gap-2">
        {[
          { id: "info", label: "Personal Information", icon: UserIcon },
          { id: "activity", label: "My Activity Log", icon: Activity },
          { id: "settings", label: "Account Settings", icon: Lock }
        ].map(t => {
          const isActive = activeTab === t.id;
          return (
            <button key={t.id} onClick={() => { setActiveTab(t.id as any); setEditing(false); }}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all bg-transparent border-0 cursor-pointer ${isActive ? 'border-[#2F6F5E] text-[#2F6F5E]' : 'border-transparent text-[#6B8C82] hover:text-[#2F6F5E]'}`}>
              <t.icon size={14} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'info' && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-[#1C3530] text-sm mb-1">Personal Details</h3>
            <p className="text-xs text-[#6B8C82]">Update your basic information and regional association.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={form.name} onChange={v => setForm({ ...form, name: v })} icon={UserIcon} disabled={!editing} />
            <Input label="Mobile Number" value={form.phone} onChange={v => setForm({ ...form, phone: v })} icon={Phone} disabled={!editing} />

            <Select label="State / UT" value={form.state} onChange={v => setForm({ ...form, state: v, city: "" })} disabled={!editing}
              options={[
                { value: "", label: "Select State / UT" },
                ...INDIAN_STATES.map(s => ({ value: s, label: s }))
              ]}
            />

            <Select label="City / Location" value={form.city} onChange={v => setForm({ ...form, city: v })} disabled={!editing || !form.state}
              options={[
                { value: "", label: "Select City / Location" },
                ...getCities(form.state).map(c => ({ value: c, label: c }))
              ]}
            />
          </div>

          <div className="pt-4 border-t border-[rgba(47,111,94,0.06)]">
            <h4 className="font-bold text-xs text-[#1C3530] mb-3 uppercase tracking-wider">Assigned Authority</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.08)]">
                <span className="text-[10px] font-semibold text-[#6B8C82] block">MINISTRY</span>
                <span className="text-xs font-bold text-[#1C3530]">{user?.department?.ministry || "Ministry of Agriculture"}</span>
              </div>
              <div className="p-3 bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.08)]">
                <span className="text-[10px] font-semibold text-[#6B8C82] block">DEPARTMENT</span>
                <span className="text-xs font-bold text-[#1C3530]">{user?.department?.name || user?.department || "Agriculture"}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-[#6B8C82] bg-amber-50 p-2.5 rounded-lg border border-amber-100">
              <Info size={12} className="text-amber-600 flex-shrink-0" />
              <span>Department assignments are managed by platform administrators and cannot be altered.</span>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-[#1C3530]">Activity Audit History</h3>
              <p className="text-xs text-[#6B8C82]">Comprehensive list of all policies, schemes, and verification operations performed by you.</p>
            </div>
            <Btn variant="outline" size="sm" onClick={fetchActivities} disabled={loadingActivities}>Refresh</Btn>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {loadingActivities ? (
              <p className="text-xs text-[#6B8C82] py-4 text-center">Loading audit log...</p>
            ) : activities.length === 0 ? (
              <p className="text-xs text-[#6B8C82] py-4 text-center italic">No logged activity found.</p>
            ) : (
              activities.map(act => (
                <div key={act._id} className={`flex items-start gap-3 p-3 rounded-xl border ${getLogColorClass(act.action)}`}>
                  <div className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center flex-shrink-0 mt-0.5 border border-[rgba(47,111,94,0.08)]">
                    {getLogIcon(act.action)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1C3530]">{act.action}</p>
                    <p className="text-[11px] text-[#6B8C82] mt-0.5">{act.resource || 'Interacted with system resources'}</p>
                  </div>
                  <div className="text-right flex-shrink-0 pl-3">
                    <p className="text-[10px] font-bold text-[#1C3530]">{new Date(act.createdAt).toLocaleDateString()}</p>
                    <p className="text-[9px] text-[#6B8C82] mt-0.5">{new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-5">
          {/* Security & Credentials */}
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="font-bold text-[#1C3530] text-sm">Security Credentials</h3>
              <p className="text-xs text-[#6B8C82]">Manage passwords and multi-factor authentication locks.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.06)] flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <Lock size={15} className="text-[#2F6F5E]" />
                  <div>
                    <p className="text-xs font-bold text-[#1C3530]">Password</p>
                    <p className="text-[11px] text-[#6B8C82]">Update credentials periodically to maintain account integrity</p>
                  </div>
                </div>
                <Btn variant="secondary" size="sm" onClick={() => setShowPasswordModal(true)}>Update Password</Btn>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] border border-[rgba(47,111,94,0.06)] flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={15} className="text-[#2F6F5E]" />
                  <div>
                    <p className="text-xs font-bold text-[#1C3530]">Multi-Factor Authentication (MFA)</p>
                    <p className="text-[11px] text-[#6B8C82]">Secures sign-in transactions via SMS verification codes</p>
                  </div>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleChangePasswordSubmit} className="bg-white rounded-2xl border border-[rgba(47,111,94,0.15)] shadow-2xl max-w-sm w-full p-6 space-y-4 text-left animate-in fade-in-50 zoom-in-95 duration-150">
            <div>
              <h3 className="text-lg font-bold text-[#1C3530]">Update Password</h3>
              <p className="text-xs text-[#6B8C82] mt-1">Please enter your current credentials and select a strong new password.</p>
            </div>

            <div className="space-y-3">
              <Input label="Current Password" type="password" required placeholder="Enter current password" value={currentPassword} onChange={setCurrentPassword} />
              <Input label="New Password" type="password" required placeholder="Enter new password" value={newPassword} onChange={setNewPassword} />
              <Input label="Confirm New Password" type="password" required placeholder="Re-enter new password" value={confirmPassword} onChange={setConfirmPassword} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="outline" size="sm" type="button" onClick={() => { setShowPasswordModal(false); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }}>Cancel</Btn>
              <Btn variant="primary" size="sm" type="submit" disabled={changing}>
                {changing ? "Updating..." : "Update Password"}
              </Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const StandardProfileView = () => {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    state: "",
    city: "",
    dob: "",
    gender: "",
    category: "",
    occupation: "",
    disability: ""
  });

  // Password Change Modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changing, setChanging] = useState(false);

  // Activities logs state
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        state: user.state || "",
        city: user.city || "",
        dob: user.dob ? user.dob.split('T')[0] : "",
        gender: user.gender || "",
        category: user.category || "",
        occupation: user.occupation || "",
        disability: user.disability || ""
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoadingActivities(true);
      try {
        const res = await api.get('/auth/activity');
        if (res.data && res.data.success) {
          setActivities(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load activity logs:", err);
      } finally {
        setLoadingActivities(false);
      }
    };
    fetchActivities();
  }, []);

  const handleSave = async () => {
    try {
      await updateProfile(form);
      toast.success("Profile updated successfully!");
      setEditing(false);
    } catch (err: any) {
      console.error("Failed to update profile:", err);
      toast.error(err.response?.data?.message || "Failed to update profile.");
    }
  };

  const handleToggleEdit = () => {
    if (editing) {
      handleSave();
    } else {
      setEditing(true);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setChanging(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      if (res.data && res.data.success) {
        toast.success("Password changed successfully!");
        setShowPasswordModal(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to change password.");
    } finally {
      setChanging(false);
    }
  };

  const currentUser = user || { name: "Amit Sharma", role: "citizen" };

  return (
    <div className="max-w-3xl mx-auto space-y-5 text-left font-sans">
      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex items-start gap-5 flex-col sm:flex-row justify-between">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#2F6F5E] to-[#1d5246] text-white text-3xl font-bold flex items-center justify-center shadow-[0_4px_16px_rgba(47,111,94,0.3)]">
                {currentUser.name ? currentUser.name.charAt(0) : "U"}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3530]">{currentUser.name}</h2>
              <p className="text-sm text-[#6B8C82] capitalize">{currentUser.role} User • PolicyGPT AI</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="success">Verified</Badge>
                <Badge variant={currentUser.role === "admin" ? "gold" : currentUser.role === "government" ? "info" : "default"}>
                  {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                </Badge>
              </div>
            </div>
          </div>
          <Btn variant={editing ? "primary" : "outline"} size="md" icon={editing ? Check : Edit2} onClick={handleToggleEdit} className="w-full sm:w-auto justify-center">
            {editing ? "Save Changes" : "Edit Profile"}
          </Btn>
        </div>
      </Card>

      {/* Profile Form */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" value={form.name} onChange={v => setForm({ ...form, name: v })} icon={UserIcon} disabled={!editing} />
          <Input label="Email Address" value={currentUser.email || ""} icon={Mail} disabled={true} />
          <Input label="Mobile Number" value={form.phone} onChange={v => setForm({ ...form, phone: v })} icon={Phone} disabled={!editing} />

          <Select label="State / UT" value={form.state} onChange={v => setForm({ ...form, state: v, city: "" })} disabled={!editing}
            options={[
              { value: "", label: "Select State / UT" },
              ...INDIAN_STATES.map(s => ({ value: s, label: s }))
            ]}
          />

          <Select label="City / Location" value={form.city} onChange={v => setForm({ ...form, city: v })} disabled={!editing || !form.state}
            options={[
              { value: "", label: "Select City / Location" },
              ...getCities(form.state).map(c => ({ value: c, label: c }))
            ]}
          />

          <Input label="Date of Birth" value={form.dob} onChange={v => setForm({ ...form, dob: v })} type="date" icon={Calendar} disabled={!editing} />

          <Select label="Gender" value={form.gender} onChange={v => setForm({ ...form, gender: v })} disabled={!editing}
            options={[
              { value: "", label: "Select Gender" },
              { value: "Male", label: "Male" },
              { value: "Female", label: "Female" },
              { value: "Other", label: "Other" }
            ]}
          />

          {currentUser.role === "citizen" && <>
            <Select label="Social Category" value={form.category} onChange={v => setForm({ ...form, category: v })} disabled={!editing}
              options={[
                { value: "", label: "Select Category" },
                { value: "General", label: "General" },
                { value: "OBC", label: "OBC" },
                { value: "SC", label: "SC" },
                { value: "ST", label: "ST" }
              ]}
            />
            <Select label="Occupation" value={form.occupation} onChange={v => setForm({ ...form, occupation: v })} disabled={!editing}
              options={[
                { value: "", label: "Select Occupation" },
                { value: "Farmer", label: "Farmer" },
                { value: "Employed", label: "Employed" },
                { value: "Self-employed", label: "Self-employed" },
                { value: "Student", label: "Student" }
              ]}
            />
          </>}
        </div>
      </Card>

      {/* Security */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Security Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <Lock size={16} className="text-[#2F6F5E]" />
              <div>
                <p className="text-sm font-medium text-[#1C3530]">Password</p>
                <p className="text-xs text-[#6B8C82]">Manage and update your account password</p>
              </div>
            </div>
            <Btn variant="secondary" size="sm" onClick={() => setShowPasswordModal(true)}>Change</Btn>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="text-[#2F6F5E]" />
              <div>
                <p className="text-sm font-medium text-[#1C3530]">Two-Factor Authentication</p>
                <p className="text-xs text-[#6B8C82]">Enabled via SMS OTP</p>
              </div>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
        </div>
      </Card>

      {/* Activities Section */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Recent Activity Logs</h3>
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {loadingActivities ? (
            <p className="text-sm text-[#6B8C82]">Loading activity history...</p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-[#6B8C82]">No recent activity logs found.</p>
          ) : (
            activities.map(act => (
              <div key={act._id} className="flex items-center justify-between py-2.5 border-b border-[rgba(47,111,94,0.05)] last:border-b-0">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[rgba(47,111,94,0.05)] flex items-center justify-center text-[#2F6F5E] flex-shrink-0 mt-0.5">
                    <Clock size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C3530]">{act.action}</p>
                    <p className="text-xs text-[#6B8C82]">{act.resource || 'System interaction'}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 pl-4">
                  <p className="text-xs text-[#6B8C82]">{new Date(act.createdAt).toLocaleDateString()}</p>
                  <p className="text-[10px] text-[#A0B4AE]">{new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleChangePasswordSubmit} className="bg-white rounded-2xl border border-[rgba(47,111,94,0.15)] shadow-2xl max-w-sm w-full p-6 space-y-4 text-left animate-in fade-in-50 zoom-in-95 duration-150">
            <div>
              <h3 className="text-lg font-bold text-[#1C3530]">Change Password</h3>
              <p className="text-xs text-[#6B8C82] mt-1">Please type your current password and your new password.</p>
            </div>

            <div className="space-y-3">
              <Input
                label="Current Password"
                type="password"
                required
                placeholder="Enter current password"
                value={currentPassword}
                onChange={setCurrentPassword}
              />
              <Input
                label="New Password"
                type="password"
                required
                placeholder="Enter new password"
                value={newPassword}
                onChange={setNewPassword}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="outline" size="sm" type="button" onClick={() => { setShowPasswordModal(false); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }}>Cancel</Btn>
              <Btn variant="primary" size="sm" type="submit" disabled={changing}>
                {changing ? "Updating..." : "Update Password"}
              </Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
