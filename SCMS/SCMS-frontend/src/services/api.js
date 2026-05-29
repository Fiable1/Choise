import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('scms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('scms_token');
      localStorage.removeItem('scms_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

export const supplierAPI = {
  getAll: (params) => API.get('/suppliers', { params }),
  getOne: (id) => API.get(`/suppliers/${id}`),
  create: (data) => API.post('/suppliers', data),
  update: (id, data) => API.put(`/suppliers/${id}`, data),
  delete: (id) => API.delete(`/suppliers/${id}`),
  getTemplates: () => API.get('/suppliers/templates'),
  getTemplate: (id) => API.get(`/suppliers/templates/${id}`),
};

export const shipmentAPI = {
  getAll: (params) => API.get('/shipments', { params }),
  getOne: (id) => API.get(`/shipments/${id}`),
  create: (data) => API.post('/shipments', data),
  update: (id, data) => API.put(`/shipments/${id}`, data),
  delete: (id) => API.delete(`/shipments/${id}`),
  updateStatus: (id, status) => API.patch(`/shipments/${id}/status`, { status }),
};

export const deliveryAPI = {
  getAll: (params) => API.get('/deliveries', { params }),
  getOne: (id) => API.get(`/deliveries/${id}`),
  create: (data) => API.post('/deliveries', data),
  update: (id, data) => API.put(`/deliveries/${id}`, data),
  delete: (id) => API.delete(`/deliveries/${id}`),
  updateStatus: (id, status) => API.patch(`/deliveries/${id}/status`, { status }),
};

export const reportAPI = {
  getStats: () => API.get('/reports/stats'),
  getReport: (params) => API.get('/reports', { params }),
  getDaily: () => API.get('/reports/daily'),
};

export default API;
