import React, { createContext, useState, useEffect } from 'react';
import API from '../api/api';
import { io } from 'socket.io-client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (token && user) {
      const s = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000');
      s.on('connect', () => {
        s.emit('join', user.id);
      });
      setSocket(s);
      return () => s.disconnect();
    }
  }, [token, user]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    setToken(res.data.token);
    return res.data;
  };

  const signup = async (payload) => {
    const res = await API.post('/auth/signup', payload);
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    setToken(res.data.token);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (socket) socket.disconnect();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, socket }}>
      {children}
    </AuthContext.Provider>
  );
};
