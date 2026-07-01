import api from './api';

const userService = {
  /**
   * Get all users (with optional search query)
   */
  getUsers: async (search = '') => {
    const params = search ? { search } : {};
    const response = await api.get('/users', { params });
    return response.data;
  },

  /**
   * Get online users
   */
  getOnlineUsers: async () => {
    const response = await api.get('/users/online');
    return response.data;
  },

  /**
   * Get user by ID
   */
  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  /**
   * Get current user's profile
   */
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  /**
   * Update profile
   */
  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },
};

export default userService;
