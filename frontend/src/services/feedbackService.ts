import api from './api';

export const feedbackService = {
  async getFAQs() {
    const response = await api.get('/feedback/faqs');
    return response.data;
  },

  async submitFeedback(data: any) {
    const response = await api.post('/feedback', {
      type: 'feedback',
      title: data.type || 'General Feedback',
      message: data.message,
      rating: data.rating
    });
    return response.data;
  },

  async submitIssue(data: any) {
    const response = await api.post('/feedback', {
      type: 'issue',
      title: data.title,
      message: data.description,
      priority: data.priority,
      issueType: data.type
    });
    return response.data;
  },

  async submitContact(data: any) {
    const response = await api.post('/feedback', {
      type: 'contact',
      title: data.subject || 'General Inquiry',
      message: data.message,
      name: data.name,
      email: data.email
    });
    return response.data;
  },

  async getFeedbackTickets() {
    const response = await api.get('/feedback/manage');
    return response.data;
  },

  async respondToTicket(id: string, responseText: string) {
    const response = await api.patch(`/feedback/manage/${id}`, { response: responseText });
    return response.data;
  }
};
