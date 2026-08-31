import React, { useState } from 'react';
import { User as UserIcon, Mail, Phone, Lock, ShieldCheck, Activity, Check, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { authService } from '../services/authService';
import { toast } from 'sonner';

export const SettingsPage = () => {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Sync profile form state when user loads/changes
  React.useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || ""
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    try {
      await updateProfile(form);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update profile.");
    }
  };

  const handleToggleEdit = () => {
    if (editing) {
      handleSaveProfile();
    } else {
      setEditing(true);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      toast.success("Password changed successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Incorrect current password or change failed.");
    } finally {
      setChangingPassword(false);
    }
  };

  const currentUser = user || { name: "Administrator", role: "admin", email: "admin@policygpt.gov.in" };

  return (
    <div className="max-w-3xl mx-auto space-y-5 text-left font-sans">
      {/* Settings Header */}
      <div>
        <h2 className="text-xl font-bold text-[#1C3530]">Settings</h2>
        <p className="text-sm text-[#6B8C82]">Manage your administrative preferences and account security</p>
      </div>

      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex items-start gap-5 flex-col sm:flex-row justify-between">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#2F6F5E] to-[#1d5246] text-white text-3xl font-bold flex items-center justify-center shadow-[0_4px_16px_rgba(47,111,94,0.3)]">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3530]">{currentUser.name}</h2>
              <p className="text-sm text-[#6B8C82] capitalize">{currentUser.role} Account • PolicyGPT AI</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="success">Verified</Badge>
                <Badge variant="gold">Admin</Badge>
              </div>
            </div>
          </div>
          <Btn variant={editing ? "primary" : "outline"} size="md" icon={editing ? Check : Edit2} onClick={handleToggleEdit} className="w-full sm:w-auto justify-center">
            {editing ? "Save Changes" : "Edit Profile"}
          </Btn>
        </div>
      </Card>

      {/* Personal Information */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" value={form.name} onChange={v => setForm({...form, name: v})} icon={UserIcon} disabled={!editing} />
          <Input label="Email Address" value={currentUser.email || ""} icon={Mail} disabled={true} />
          <Input label="Mobile Number" value={form.phone} onChange={v => setForm({...form, phone: v})} icon={Phone} disabled={!editing} />
        </div>
      </Card>

      {/* Change Password */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input 
              label="Current Password" 
              type="password" 
              value={passwordForm.currentPassword} 
              onChange={v => setPasswordForm({...passwordForm, currentPassword: v})} 
              icon={Lock} 
            />
            <Input 
              label="New Password" 
              type="password" 
              value={passwordForm.newPassword} 
              onChange={v => setPasswordForm({...passwordForm, newPassword: v})} 
              icon={Lock} 
            />
            <Input 
              label="Confirm New Password" 
              type="password" 
              value={passwordForm.confirmPassword} 
              onChange={v => setPasswordForm({...passwordForm, confirmPassword: v})} 
              icon={Lock} 
            />
          </div>
          <div className="flex justify-end pt-2">
            <Btn type="submit" variant="primary" size="md" disabled={changingPassword} className="w-full sm:w-auto justify-center">
              {changingPassword ? "Updating..." : "Update Password"}
            </Btn>
          </div>
        </form>
      </Card>

      {/* Security & Sessions */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#1C3530] mb-4">Security Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="text-[#2F6F5E]" />
              <div>
                <p className="text-sm font-medium text-[#1C3530]">Two-Factor Authentication</p>
                <p className="text-xs text-[#6B8C82]">Enabled via Email OTP</p>
              </div>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF7] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <Activity size={16} className="text-[#2F6F5E]" />
              <div>
                <p className="text-sm font-medium text-[#1C3530]">Active Sessions</p>
                <p className="text-xs text-[#6B8C82]">1 device currently signed in</p>
              </div>
            </div>
            <Btn variant="danger" size="sm" onClick={() => toast.success("Other active sessions cleared!")}>Manage</Btn>
          </div>
        </div>
      </Card>
    </div>
  );
};
