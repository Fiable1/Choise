import { createContext, useState, useContext } from 'react';
import api from '../services/api';
const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { const s = localStorage.getItem('epms_user'); return s ? JSON.parse(s) : null; });
  const login = async (username, password) => { const res = await api.post('/api/auth/login', { username, password }); setUser(res.data); localStorage.setItem('epms_user', JSON.stringify(res.data)); return res.data; };
  const logout = () => { setUser(null); localStorage.removeItem('epms_user'); };
  return (<AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>);
}
export function useAuth() { return useContext(AuthContext); }
