import api from './api';

export const reportService = {
  async getReportsList() {
    const response = await api.get('/reports');
    return response.data;
  },

  async exportApplicationsPDF(data: any) {
    const response = await api.post('/reports/export/pdf', data);
    return response.data;
  },

  async exportApplicationsExcel(data: any) {
    const response = await api.post('/reports/export/excel', data);
    return response.data;
  }
};
