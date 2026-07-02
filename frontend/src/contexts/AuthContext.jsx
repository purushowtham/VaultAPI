import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('vault_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync token changes to axios and localStorage
  const handleAuthSuccess = (newToken, userDetails) => {
    localStorage.setItem('vault_token', newToken);
    if (userDetails) {
      localStorage.setItem('vault_user', JSON.stringify(userDetails));
      setUser(userDetails);
    }
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('vault_token');
    localStorage.removeItem('vault_user');
    setToken(null);
    setUser(null);
  };

  // Fetch current user details (/api/auth/me) on mount if token exists
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('vault_token');
      const storedUser = localStorage.getItem('vault_user');
      
      if (storedToken) {
        try {
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
          
          // Verify with backend
          const res = await api.get('/api/auth/me');
          if (res.data && res.data.success && res.data.data) {
            const userDetails = res.data.data;
            setUser(userDetails);
            localStorage.setItem('vault_user', JSON.stringify(userDetails));
          } else {
            logout();
          }
        } catch (err) {
          console.error("Failed to verify authentication token", err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();

    // Listen to token expiration events from api interceptor
    const handleAuthExpired = () => {
      logout();
    };

    window.addEventListener('vault-auth-expired', handleAuthExpired);
    return () => {
      window.removeEventListener('vault-auth-expired', handleAuthExpired);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/api/auth/login', { email, password });
      if (res.data && res.data.success && res.data.data) {
        const { token: jwtToken, fullName, role } = res.data.data;
        // Construct user profile
        const userDetails = { email, fullName, role };
        handleAuthSuccess(jwtToken, userDetails);
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message: msg };
    }
  };

  const register = async (fullName, email, password) => {
    try {
      const res = await api.post('/api/auth/register', { fullName, email, password });
      if (res.data && res.data.success && res.data.data) {
        const { token: jwtToken, role } = res.data.data;
        const userDetails = { email, fullName, role };
        handleAuthSuccess(jwtToken, userDetails);
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Registration failed. User may already exist.';
      return { success: false, message: msg };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
