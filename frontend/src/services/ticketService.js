import api from '../utils/api';

export const ticketService = {
  // Get all tickets with filters
  getTickets: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.append(key, filters[key]);
      }
    });
    const { data } = await api.get(`/tickets?${params}`);
    return data;
  },

  // Get single ticket
  getTicket: async (id) => {
    const { data } = await api.get(`/tickets/${id}`);
    return data;
  },

  // Create ticket
  createTicket: async (ticketData) => {
    const { data } = await api.post('/tickets', ticketData);
    return data;
  },

  // Update ticket
  updateTicket: async (id, ticketData) => {
    const { data } = await api.put(`/tickets/${id}`, ticketData);
    return data;
  },

  // Delete ticket
  deleteTicket: async (id) => {
    const { data } = await api.delete(`/tickets/${id}`);
    return data;
  },

  // Update ticket status (for drag-drop)
  updateTicketStatus: async (id, status) => {
    const { data } = await api.patch(`/tickets/${id}/status`, { status });
    return data;
  },
};

export const commentService = {
  // Get comments for ticket
  getComments: async (ticketId) => {
    const { data } = await api.get(`/comments/${ticketId}`);
    return data;
  },

  // Create comment
  createComment: async (commentData) => {
    const { data } = await api.post('/comments', commentData);
    return data;
  },

  // Delete comment
  deleteComment: async (id) => {
    const { data } = await api.delete(`/comments/${id}`);
    return data;
  },
};

export const userService = {
  // Get all users
  getUsers: async () => {
    const { data } = await api.get('/auth/users');
    return data;
  },
};