import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [farmerProfile, setFarmerProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const token = localStorage.getItem('gpcu_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        
        // If farmer, also fetch farmer profile
        if (res.data.user.role === 'farmer') {
          await fetchFarmerProfile();
        }
      } else {
        logout();
      }
    } catch (err) {
      console.error('Failed to load user session:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchFarmerProfile = async () => {
    try {
      const res = await api.get('/auth/farmer-profile');
      if (res.data.success) {
        setFarmerProfile(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load farmer profile:', err);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('gpcu_token', res.data.token);
        setUser(res.data.user);
        if (res.data.user.role === 'farmer') {
          await fetchFarmerProfile();
        }
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message || 'Login failed.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Please check credentials.'
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        // Do NOT auto-login — user must log in manually after registration
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Registration failed.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed.'
      };
    } finally {
      setLoading(false);
    }
  };

  const updateFarmer = async (profileData) => {
    try {
      const res = await api.put('/auth/farmer-profile', profileData);
      if (res.data.success) {
        setFarmerProfile(res.data.data);
        // Refresh user context too because coordinates/location may have changed
        const meRes = await api.get('/auth/me');
        if (meRes.data.success) {
          setUser(meRes.data.user);
        }
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update profile.'
      };
    }
  };

  const updateUserProfile = async ({ name, phone }) => {
    try {
      const res = await api.put('/auth/profile', { name, phone });
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Failed to update.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update profile.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('gpcu_token');
    setUser(null);
    setFarmerProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        farmerProfile,
        loading,
        login,
        register,
        updateFarmer,
        updateUserProfile,
        logout,
        isAuthenticated: !!user,
        isFarmer: user?.role === 'farmer',
        isOwner: user?.role === 'owner',
        isDriver: user?.role === 'driver',
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
