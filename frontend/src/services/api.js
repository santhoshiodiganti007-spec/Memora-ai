import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('memora_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const memoriesAPI = {
  createNote: (data) => api.post('/memories/note', data),
  uploadFile: (formData) =>
    api.post('/memories/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMemories: (params) => api.get('/memories', { params }),
  deleteMemory: (id) => api.delete(`/memories/${id}`),
};

export const searchAPI = {
  semanticSearch: (query, topK = 5) =>
    api.get('/search', { params: { q: query, top_k: topK } }),
};

export const chatAPI = {
  sendMessage: (query, topK = 4) =>
    api.post('/chat', { query, top_k: topK }),
};

export const graphAPI = {
  getGraph: () => api.get('/graph'),
};

export const summaryAPI = {
  getDailySummary: () => api.get('/summary/daily'),
};

export default api;
