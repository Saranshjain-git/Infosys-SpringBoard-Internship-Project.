import api from './api';

export const policyService = {
  async getPublishedPolicies(all?: boolean) {
    const response = await api.get(all ? '/policies?all=true' : '/policies');
    return response.data;
  },

  async getPublicStats() {
    const response = await api.get('/policies/public-stats');
    return response.data;
  },

  async getPolicyById(id: string) {
    const response = await api.get(`/policies/${id}`);
    return response.data;
  },

  async searchPolicies(query: string, category: string, status: string, sort: string) {
    const response = await api.post('/policies/search', { query, category, status, sort });
    return response.data;
  },

  async comparePolicies(policyIds: string[]) {
    const response = await api.post('/policies/compare', { policyIds });
    return response.data;
  },

  async checkEligibility(data: any) {
    const response = await api.post('/policies/check-eligibility', data);
    return response.data;
  },

  async getSavedPolicies() {
    const response = await api.get('/policies/saved');
    return response.data;
  },

  async savePolicy(id: string) {
    const response = await api.post(`/policies/${id}/save`);
    return response.data;
  },

  async unsavePolicy(id: string) {
    const response = await api.delete(`/policies/${id}/unsave`);
    return response.data;
  },

  async getSearchHistoryCount() {
    const response = await api.get('/policies/search-history/count');
    return response.data;
  },

  // Government / Admin routes
  async createPolicy(data: any) {
    const response = await api.post('/policies/manage', data);
    return response.data;
  },

  async updatePolicy(id: string, data: any) {
    const response = await api.put(`/policies/manage/${id}`, data);
    return response.data;
  },

  async deletePolicy(id: string) {
    const response = await api.delete(`/policies/manage/${id}`);
    return response.data;
  },

  async publishPolicy(id: string) {
    const response = await api.patch(`/policies/manage/${id}/publish`);
    return response.data;
  }
};
