import { createContext, useContext, useState } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('renteaseUser');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data) => {
    setUser(data);
    localStorage.setItem('renteaseUser', JSON.stringify(data));
  };

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    saveSession(data);
    return data;
  };

  const register = async (formData) => {
    const { data } = await API.post('/auth/register', formData);
    saveSession(data);
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('renteaseUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);