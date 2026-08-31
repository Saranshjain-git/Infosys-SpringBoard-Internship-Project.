import api from './api';

export const applicationService = {
  async applyForScheme(schemeId: string, formData: FormData) {
    const response = await api.post(`/applications/apply/${schemeId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  async getCitizenApplications() {
    const response = await api.get('/applications/my-applications');
    return response.data;
  },

  async getApplicationsForManagement() {
    const response = await api.get('/applications/manage');
    return response.data;
  },

  async updateApplicationStatus(id: string, status: string, remarks: string) {
    const response = await api.patch(`/applications/manage/${id}`, { status, remarks });
    return response.data;
  }
};
