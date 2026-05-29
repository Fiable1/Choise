import { createContext, useState, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('srms_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    const userData = res.data;
    setUser(userData);
    localStorage.setItem('srms_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => { setUser(null); localStorage.removeItem('srms_user'); };

  return (<AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>);
}

export function useAuth() { return useContext(AuthContext); }
