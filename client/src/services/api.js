import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verifyToken: () => api.get('/auth/verify'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Events API
export const eventsAPI = {
  getEvents: async (params) => {
    console.log('🔍 API: Fetching events with params:', params);
    const response = await api.get('/events', { params });
    console.log('📊 API: Events response:', response.data);
    return response;
  },
  getEvent: (id) => api.get(`/events/${id}`),
  createEvent: async (data) => {
    console.log('🔍 API: Creating event with data:', data);
    const response = await api.post('/events', data);
    console.log('📊 API: Create event response:', response.data);
    return response;
  },
  updateEvent: (id, data) => api.put(`/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  getNearbyEvents: (params) => api.get('/events/nearby', { params }),
};

// Categories API
export const categoriesAPI = {
  getCategories: () => api.get('/categories'),
  getCategoriesWithCounts: () => api.get('/categories/with-counts'),
  getCategory: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

// Bookings API
export const bookingsAPI = {
  createBooking: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getBooking: (id) => api.get(`/bookings/${id}`),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
  getAllBookings: (params) => api.get('/bookings/admin/all', { params }),
  getOrganizerBookings: (params) => api.get('/bookings/organizer/all', { params }),
  validateTicket: (reference) => api.get(`/bookings/validate/${reference}`),
  markTicketScanned: (reference, data = {}) => api.post(`/bookings/scan/${reference}`, data),
};

// Users API
export const usersAPI = {
  getNotifications: (params) => api.get('/users/notifications', { params }),
  markNotificationRead: (id) => api.put(`/users/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/users/notifications/read-all'),
  getUnreadCount: () => api.get('/users/notifications/unread-count'),
  createReview: (data) => api.post('/users/reviews', data),
  getMyReviews: (params) => api.get('/users/reviews', { params }),
  updateReview: (id, data) => api.put(`/users/reviews/${id}`, data),
  deleteReview: (id) => api.delete(`/users/reviews/${id}`),
  getStats: () => api.get('/users/stats'),
  updateProfile: (data) => api.put('/users/profile', data),
  getProfile: () => api.get('/users/profile'),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getLogs: (params) => api.get('/admin/logs', { params }),
  getHealth: () => api.get('/admin/health'),
};

// Chatbot API with Ollama AI integration
export const chatbotAPI = {
  sendMessage: (message, sessionId = null) => 
    api.post('/chatbot/message', { message, sessionId }),
  
  getStatus: () => 
    api.get('/chatbot/status'),
  
  clearConversation: (sessionId = 'current') => 
    api.delete(`/chatbot/conversation/${sessionId}`),
  
  getQuickReplies: () => 
    api.get('/chatbot/quick-replies'),
  
  getAIStatus: () => 
    api.get('/chatbot/ai-status'),
};

// Reviews API
export const reviewsAPI = {
  createReview: (data) => api.post('/reviews', data),
  getEventReviews: (eventId, params) => api.get(`/reviews/event/${eventId}`, { params }),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
  updateReview: (id, data) => api.put(`/reviews/${id}`, data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  getAllReviews: (params) => api.get('/reviews/admin/all', { params }),
  approveReview: (id, approved) => api.put(`/reviews/admin/${id}/approve`, { approved }),
  likeReview: (id) => api.post(`/reviews/${id}/like`),
  reportReview: (id, reason) => api.post(`/reviews/${id}/report`, { reason }),
};

// Coupons API
export const couponsAPI = {
  validateCoupon: (data) => api.post('/coupons/validate', data),
  useCoupon: (data) => api.post('/coupons/use', data),
  getCoupons: (params) => api.get('/coupons', { params }),
  createCoupon: (data) => api.post('/coupons', data),
  updateCoupon: (id, data) => api.put(`/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),
};

// Venues API
export const venuesAPI = {
  getVenues: (params) => api.get('/venues', { params }),
  getVenue: (id) => api.get(`/venues/${id}`),
  createVenue: (data) => api.post('/venues', data),
  updateVenue: (id, data) => api.put(`/venues/${id}`, data),
  deleteVenue: (id) => api.delete(`/venues/${id}`),
};

// Social API
export const socialAPI = {
  addToWishlist: (eventId) => api.post(`/social/wishlist/${eventId}`),
  removeFromWishlist: (eventId) => api.delete(`/social/wishlist/${eventId}`),
  getWishlist: (params) => api.get('/social/wishlist', { params }),
  followOrganizer: (organizerId) => api.post(`/social/follow/${organizerId}`),
  unfollowOrganizer: (organizerId) => api.delete(`/social/follow/${organizerId}`),
  getFollowing: (params) => api.get('/social/following', { params }),
  getFollowers: (organizerId, params) => api.get(`/social/followers/${organizerId}`, { params }),
  getSocialStatus: (eventId) => api.get(`/social/status/${eventId}`),
  shareEvent: (eventId, platform) => api.post(`/social/share/${eventId}`, { platform }),
};

// Ticket Types API
export const ticketTypesAPI = {
  getTicketTypes: (eventId) => api.get(`/events/${eventId}/ticket-types`),
  createTicketType: (eventId, data) => api.post(`/events/${eventId}/ticket-types`, data),
  updateTicketType: (id, data) => api.put(`/ticket-types/${id}`, data),
  deleteTicketType: (id) => api.delete(`/ticket-types/${id}`),
};

export default api;