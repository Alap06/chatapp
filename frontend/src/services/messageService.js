import api from './api';

const messageService = {
  /**
   * Get message history for a conversation (paginated)
   */
  getHistory: async (conversationId, page = 0, size = 50) => {
    const response = await api.get(`/messages/${conversationId}`, {
      params: { page, size },
    });
    return response.data;
  },

  /**
   * Send a message via REST (fallback)
   */
  sendMessage: async (data) => {
    const response = await api.post('/messages', data);
    return response.data;
  },

  /**
   * Mark all messages as read in a conversation
   */
  markAsRead: async (conversationId) => {
    await api.put(`/messages/${conversationId}/read`);
  },
};

export default messageService;
