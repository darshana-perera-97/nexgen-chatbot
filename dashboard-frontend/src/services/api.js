import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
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

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
  registerRequest: (data) => api.post('/register-request', data),
};

// Stats API
export const statsAPI = {
  getStats: (userId) => api.get(`/stats/${userId}`),
  getFeatures: () => api.get('/features'),
};

// Chats API
export const chatsAPI = {
  getChats: (chatbotId) => api.get(`/chats/${chatbotId}`),
  getChatSession: (chatbotId, sessionId) => api.get(`/chats/${chatbotId}?sessionId=${sessionId}`),
  sendMessage: (chatbotId, message) => api.post(`/chats/${chatbotId}/message`, message),
};

// Contacts API
export const contactsAPI = {
  getContacts: (userId) => api.get(`/contacts/${userId}`),
};

// Settings API
export const settingsAPI = {
  getSettings: (userId) => api.get(`/settings/${userId}`),
  updateSettings: (userId, settings) => api.put(`/settings/${userId}`, settings),
};

// Admin API
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getRequests: () => api.get('/admin/requests'),
  updateRequestStatus: (requestId, status, notes) => api.put(`/admin/requests/${requestId}/status`, { status, notes }),
  getUserById: (userId) => api.get(`/admin/users/${userId}`),
  getUserChats: (userId) => api.get(`/admin/users/${userId}/chats`),
  getStats: () => api.get('/admin/stats'),
  createUser: (userData) => api.post('/admin/create-user', userData),
};

// Utility functions
export const getTokenData = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  try {
    // Decode JWT token (simple base64 decode for demo)
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

export const getUserId = () => {
  const tokenData = getTokenData();
  return tokenData?.userId || null;
};

export const getChatbotId = () => {
  const tokenData = getTokenData();
  return tokenData?.chatbotId || null;
};

export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const tokenData = getTokenData();
  
  if (!token || !tokenData) return false;
  
  // Check if token is expired
  const currentTime = Date.now() / 1000;
  return tokenData.exp > currentTime;
};

export default api;
