import api from './api';

const conversationService = {
  /**
   * Get all conversations for current user
   */
  getAll: async () => {
    const response = await api.get('/conversations');
    return response.data;
  },

  /**
   * Start or get existing conversation with a user
   */
  startConversation: async (targetUserId) => {
    const response = await api.post(`/conversations/start/${targetUserId}`);
    return response.data;
  },

  /**
   * Get conversation by ID
   */
  getById: async (id) => {
    const response = await api.get(`/conversations/${id}`);
    return response.data;
  },
};

export default conversationService;
