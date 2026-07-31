import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Fetch full user profile details using the saved token
  const fetchProfile = async (authToken) => {
    try {
      const response = await api.get('/api/users/profile');
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      logout();
      throw error;
    }
  };

  // Run on mount to check if token exists and fetch profile
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken) {
        setToken(storedToken);
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          // Async fetch updated profile in background
          try {
            const freshUser = await api.get('/api/users/profile');
            setUser(freshUser.data);
            localStorage.setItem('user', JSON.stringify(freshUser.data));
          } catch (e) {
            console.error("Session invalid, logging out:", e);
            logout();
          }
        } else {
          try {
            await fetchProfile(storedToken);
          } catch (error) {
            console.error('Failed to initialize auth with token:', error);
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { token: jwtToken } = response.data;

      // Store token
      localStorage.setItem('token', jwtToken);
      setToken(jwtToken);

      // Fetch full profile info
      // Axios request interceptor will automatically attach token since it reads from localStorage
      const userProfile = await fetchProfile(jwtToken);
      setLoading(false);
      return userProfile;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  // User registration handler
  const register = async (userData) => {
    try {
      const response = await api.post('/api/users/register', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Update profile handler
  const updateProfile = async (updatedData) => {
    try {
      const response = await api.put('/api/users/profile', updatedData);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const isAdmin = () => {
    return user && (user.role === 'ADMIN' || (user.roles && user.roles.includes('ROLE_ADMIN')));
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    register,
    updateProfile,
    fetchProfile: () => fetchProfile(token),
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
