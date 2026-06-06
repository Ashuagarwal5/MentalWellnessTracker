import React, { createContext, useState, useEffect } from 'react';
import api from '../api/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    checkInStreak: 0,
    totalCheckIns: 0,
    totalJournals: 0,
    unlockedBadges: 0,
    avgWellnessScore: 0,
    avgStressLevel: 0,
    avgSleepHours: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load profile on startup if token exists
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/profile');
        if (res.data.success) {
          setUser(res.data.user);
          setStats(res.data.stats);
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Auth check error:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  // Login handler
  const login = async (email, password, rememberMe) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password, rememberMe });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        // Load stats
        const profileRes = await api.get('/auth/profile');
        if (profileRes.data.success) {
          setStats(profileRes.data.stats);
        }
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (fullName, email, password, examType) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', {
        fullName,
        email,
        password,
        examType,
      });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        // Default empty stats for new user
        setStats({
          checkInStreak: 0,
          totalCheckIns: 0,
          totalJournals: 0,
          unlockedBadges: 0,
          avgWellnessScore: 0,
          avgStressLevel: 0,
          avgSleepHours: 0,
        });
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setStats({
      checkInStreak: 0,
      totalCheckIns: 0,
      totalJournals: 0,
      unlockedBadges: 0,
      avgWellnessScore: 0,
      avgStressLevel: 0,
      avgSleepHours: 0,
    });
  };

  // Refresh stats helper
  const refreshStats = async () => {
    try {
      const res = await api.get('/auth/profile');
      if (res.data.success) {
        setUser(res.data.user);
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Error refreshing profile stats:', err);
    }
  };

  // Update profile
  const updateProfile = async (fullName, examType) => {
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', { fullName, examType });
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        refreshStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
