import api from './api';

export const schemeService = {
  async getPublishedSchemes(all?: boolean) {
    const response = await api.get(all ? '/schemes?all=true' : '/schemes');
    return response.data;
  },

  async getSchemeById(id: string) {
    const response = await api.get(`/schemes/${id}`);
    return response.data;
  },

  async getSavedSchemes() {
    const response = await api.get('/schemes/saved');
    return response.data;
  },

  async saveScheme(id: string) {
    const response = await api.post(`/schemes/${id}/save`);
    return response.data;
  },

  async unsaveScheme(id: string) {
    const response = await api.delete(`/schemes/${id}/unsave`);
    return response.data;
  },

  // Government / Admin routes
  async createScheme(data: any) {
    const response = await api.post('/schemes/manage', data);
    return response.data;
  },

  async updateScheme(id: string, data: any) {
    const response = await api.put(`/schemes/manage/${id}`, data);
    return response.data;
  },

  async deleteScheme(id: string) {
    const response = await api.delete(`/schemes/manage/${id}`);
    return response.data;
  }
};
