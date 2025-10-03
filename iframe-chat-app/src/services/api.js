import axios from 'axios';

// Create axios instance with CORS-friendly configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false, // Important for CORS
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Settings API for iframe
export const settingsAPI = {
  getIframeSettings: (chatbotId) => api.get(`/settings/iframe/${chatbotId}`),
};

// Chats API for iframe
export const chatsAPI = {
  sendMessage: (chatbotId, message) => api.post(`/chats/${chatbotId}/message`, message),
};

// Utility function to get chatbot ID from URL
export const getChatbotIdFromUrl = () => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('chatbotId');
};

// Utility function to get visitor info
export const getVisitorInfo = () => {
  return {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    referrer: document.referrer,
    timestamp: new Date().toISOString(),
    url: window.location.href,
  };
};

export default api;
