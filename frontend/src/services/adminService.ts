import api from './api';

export const adminService = {
  async getUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async updateUserStatus(id: string, status: string) {
    const response = await api.patch(`/admin/users/${id}/status`, { status });
    return response.data;
  },

  async updateUser(id: string, data: any) {
    const response = await api.put(`/admin/users/${id}`, data);
    return response.data;
  },

  async getDepartments() {
    const response = await api.get('/admin/departments');
    return response.data;
  },

  async createDepartment(data: any) {
    const response = await api.post('/admin/departments', data);
    return response.data;
  },

  async updateDepartment(id: string, data: any) {
    const response = await api.put(`/admin/departments/${id}`, data);
    return response.data;
  },

  async deleteDepartment(id: string) {
    const response = await api.delete(`/admin/departments/${id}`);
    return response.data;
  },

  async getAuditLogs() {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  },

  async getSystemAnalytics() {
    const response = await api.get('/admin/analytics');
    return response.data;
  }
};
