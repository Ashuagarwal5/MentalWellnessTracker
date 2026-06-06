import React, { createContext, useState, useCallback } from 'react';
import api from '../api/api';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [moodEntries, setMoodEntries] = useState([]);
  const [journals, setJournals] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Add badge alert notification
  const addNotification = useCallback((badge) => {
    setNotifications((prev) => [...prev, { ...badge, id: Date.now() }]);
  }, []);

  const clearNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Fetch Dashboard Stats
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/dashboard');
      if (res.data.success) {
        setDashboardStats(res.data.stats);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Mood Entries
  const fetchMoodEntries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/mood');
      if (res.data.success) {
        setMoodEntries(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching mood entries:', err);
    } finally {
      setLoading(false);
    }
  };

  // Log new Mood check-in
  const logMood = async (entryData) => {
    try {
      const res = await api.post('/mood', entryData);
      if (res.data.success) {
        setMoodEntries((prev) => [res.data.data, ...prev]);
        // Trigger badge notifications if unlocked
        if (res.data.newBadges && res.data.newBadges.length > 0) {
          res.data.newBadges.forEach((badge) => {
            addNotification(badge);
          });
        }
        return res.data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit mood log';
      throw new Error(msg);
    }
  };

  // Fetch journal entries (with optional search and date filters)
  const fetchJournals = async (filters = {}) => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const res = await api.get('/journal', { params });
      if (res.data.success) {
        setJournals(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching journals:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create new journal reflection
  const logJournal = async (journalData) => {
    try {
      const res = await api.post('/journal', journalData);
      if (res.data.success) {
        setJournals((prev) => [res.data.data, ...prev]);
        // Trigger badge notifications if unlocked
        if (res.data.newBadges && res.data.newBadges.length > 0) {
          res.data.newBadges.forEach((badge) => {
            addNotification(badge);
          });
        }
        return res.data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit journal reflection';
      throw new Error(msg);
    }
  };

  // Fetch recommendations
  const fetchRecommendations = async () => {
    try {
      const res = await api.get('/recommendations');
      if (res.data.success) {
        setRecommendations({
          tips: res.data.recommendations,
          resources: res.data.resources,
          quote: res.data.quote,
        });
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        moodEntries,
        journals,
        dashboardStats,
        recommendations,
        notifications,
        loading,
        clearNotification,
        fetchDashboardData,
        fetchMoodEntries,
        logMood,
        fetchJournals,
        logJournal,
        fetchRecommendations,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
