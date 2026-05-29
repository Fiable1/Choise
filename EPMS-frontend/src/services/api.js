import axios from 'axios';
const api = axios.create({ baseURL: 'http://localhost:5003', headers: { 'Content-Type': 'application/json' } });
api.interceptors.request.use((config) => { const u = JSON.parse(localStorage.getItem('epms_user') || 'null'); if (u?.token) config.headers.Authorization = `Bearer ${u.token}`; return config; });
api.interceptors.response.use((r) => r, (e) => { if (e.response?.status === 401) { localStorage.removeItem('epms_user'); window.location.href = '/login'; } return Promise.reject(e); });
export default api;
