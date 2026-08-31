import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Eye, Trash2, ShieldAlert, UserCheck, UserX, Loader, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge, statusBadge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { adminService } from '../services/adminService';

export const UserManagementPage = () => {
  const { navigate } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    status: "",
    isVerified: false
  });

  const fetchDepartments = async () => {
    try {
      const res = await adminService.getDepartments();
      if (res.success && res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      console.warn("Failed to load departments list", err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await adminService.getUsers();
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to retrieve users list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const handleOpenDetails = (u: any) => {
    setSelectedUser(u);
    setEditForm({
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      role: u.role || "citizen",
      department: u.department || "",
      status: u.status || "Active",
      isVerified: !!u.isVerified
    });
    setIsEditing(false);
    setShowDetailsModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      const res = await adminService.updateUser(selectedUser._id || selectedUser.id, editForm);
      if (res.success) {
        setShowDetailsModal(false);
        await fetchUsers();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update user details.");
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await adminService.updateUserStatus(userId, nextStatus);
      await fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update user status.");
    }
  };

  // Compute counts
  const totalUsers = users.length;
  const citizenCount = users.filter(u => u.role?.toLowerCase() === 'citizen').length;
  const govtCount = users.filter(u => u.role?.toLowerCase() === 'government').length;
  const adminCount = users.filter(u => u.role?.toLowerCase() === 'admin').length;

  const filtered = users.filter(u => {
    const matchesSearch = !search || 
      u.name?.toLowerCase().includes(search.toLowerCase()) || 
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role?.toLowerCase() === roleFilter.toLowerCase();
    const matchesStatus = statusFilter === 'all' || u.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">User Management</h2>
          <p className="text-sm text-[#6B8C82]">Manage all platform users across roles</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: totalUsers, color: "text-[#2F6F5E]" },
          { label: "Citizens", value: citizenCount, color: "text-[#D4A373]" },
          { label: "Government", value: govtCount, color: "text-blue-600" },
          { label: "Admins", value: adminCount, color: "text-purple-600" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#6B8C82] mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="flex gap-3 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B4AE]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users by name or email..."
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]" />
          </div>
          <Select value={roleFilter} onChange={setRoleFilter}
            options={[{value:"all", label:"All Roles"}, {value:"citizen", label:"Citizen"}, {value:"government", label:"Government"}, {value:"admin", label:"Admin"}]} />
          <Select value={statusFilter} onChange={setStatusFilter}
            options={[{value:"all", label:"All Status"}, {value:"active", label:"Active"}, {value:"inactive", label:"Inactive"}, {value:"suspended", label:"Suspended"}]} />
        </div>
      </Card>

      {errorMsg && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center flex items-center justify-center gap-2">
            <Loader className="animate-spin text-[#2F6F5E]" size={20} />
            <span className="text-xs text-[#6B8C82]">Fetching users from database...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#6B8C82]">No matching users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAF7] border-b border-[rgba(47,111,94,0.08)]">
                <tr>
                  {["User", "Role", "Status", "Joined", "Actions"].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[#6B8C82] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id || u.id} className="border-b border-[rgba(47,111,94,0.05)] hover:bg-[#F0F5F3] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#2F6F5E] text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                          {(u.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-[#1C3530] text-xs">{u.name}</p>
                          <p className="text-[#6B8C82] text-[10px]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={u.role === "admin" || u.role === "Admin" ? "gold" : u.role === "government" || u.role === "Government" ? "info" : "default"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">{statusBadge(u.status || "Active")}</td>
                    <td className="py-3 px-4 text-xs text-[#6B8C82]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1.5">
                        <button className="p-1.5 rounded-lg hover:bg-[#E7F3EF] text-[#6B8C82] hover:text-[#2F6F5E] transition-colors cursor-pointer border-0 bg-transparent" title="View details" onClick={() => handleOpenDetails(u)}>
                          <Eye size={13} />
                        </button>
                        <button className={`p-1.5 rounded-lg transition-colors cursor-pointer border-0 bg-transparent ${u.status === 'Active' ? 'hover:bg-red-50 text-red-500 hover:text-red-700' : 'hover:bg-green-50 text-green-500 hover:text-green-700'}`}
                          title={u.status === 'Active' ? 'Deactivate user' : 'Activate user'}
                          onClick={() => handleToggleStatus(u._id || u.id, u.status || 'Active')}>
                          {u.status === 'Active' ? <UserX size={13} /> : <UserCheck size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between px-4 py-3 bg-[#FAFAF7] border-t border-[rgba(47,111,94,0.08)] flex-wrap gap-2">
          <p className="text-xs text-[#6B8C82]">Showing {filtered.length} of {totalUsers} users</p>
        </div>
      </Card>

      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 bg-[#1C3530]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-[rgba(47,111,94,0.15)] flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] flex justify-between items-center">
              <div>
                <h3 className="font-bold text-[#1C3530] text-base">User Details</h3>
                <p className="text-xs text-[#6B8C82]">View or edit user administrative profile</p>
              </div>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="text-[#6B8C82] hover:text-[#1C3530] transition-colors border-0 bg-transparent cursor-pointer font-semibold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              {isEditing ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Full Name</label>
                    <input 
                      type="text" 
                      value={editForm.name} 
                      onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Email Address</label>
                    <input 
                      type="email" 
                      value={editForm.email} 
                      onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Mobile Number</label>
                    <input 
                      type="text" 
                      value={editForm.phone} 
                      onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Role</label>
                    <select 
                      value={editForm.role}
                      onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    >
                      <option value="citizen">Citizen</option>
                      <option value="government">Government (Officer)</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Department</label>
                    <select 
                      value={editForm.department}
                      onChange={e => setEditForm({ ...editForm, department: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    >
                      <option value="">None / Citizen Profile</option>
                      {departments.map(d => (
                        <option key={d._id || d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B8C82] mb-1">Account Status</label>
                    <select 
                      value={editForm.status}
                      onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F4F7F5] rounded-xl border border-[rgba(47,111,94,0.15)] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 text-[#1C3530]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#FAFAF7]">
                    <span className="text-xs font-semibold text-[#6B8C82]">Two-Factor / Email Verification Status</span>
                    <button 
                      onClick={() => setEditForm({ ...editForm, isVerified: !editForm.isVerified })}
                      className={`w-11 h-6 rounded-full transition-all relative cursor-pointer border-0 ${editForm.isVerified ? "bg-[#2F6F5E]" : "bg-[#E0E8E5]"}`}
                    >
                      <div className="bg-white rounded-full absolute top-0.5 transition-all shadow" style={{ width: "18px", height: "18px", left: editForm.isVerified ? "22px" : "2px" }} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[rgba(47,111,94,0.04)]">
                    <div className="w-12 h-12 rounded-2xl bg-[#2F6F5E] text-white text-lg font-bold flex items-center justify-center">
                      {(selectedUser.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-[#1C3530] text-sm">{selectedUser.name}</p>
                      <p className="text-[#6B8C82] text-xs">{selectedUser.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 text-xs">
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Role</span>
                      <span className="font-bold text-[#1C3530] capitalize">{selectedUser.role}</span>
                    </div>
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Department</span>
                      <span className="font-bold text-[#1C3530]">{selectedUser.department || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Mobile Number</span>
                      <span className="font-bold text-[#1C3530]">{selectedUser.phone || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Account Status</span>
                      <span className="font-bold text-[#1C3530]">{selectedUser.status || "Active"}</span>
                    </div>
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Verification Status</span>
                      <span className="font-bold text-[#1C3530]">{selectedUser.isVerified ? "Verified" : "Unverified"}</span>
                    </div>
                    <div>
                      <span className="text-[#6B8C82] block font-medium">Joined Date</span>
                      <span className="font-bold text-[#1C3530]">
                        {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[rgba(47,111,94,0.08)] bg-[#FAFAF7] flex justify-end gap-2.5">
              <Btn variant="primary" size="sm" onClick={() => setShowDetailsModal(false)}>Close</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
