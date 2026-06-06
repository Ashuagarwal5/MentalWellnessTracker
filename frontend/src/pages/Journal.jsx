import React, { useContext, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AppContext } from '../context/AppContext';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBook,
  FiSearch,
  FiCalendar,
  FiTrash2,
  FiEdit3,
  FiHeart,
  FiTarget,
  FiInfo,
  FiAlertTriangle,
} from 'react-icons/fi';
import api from '../api/api';

const Journal = () => {
  const { journals, logJournal, fetchJournals, loading } = useContext(AppContext);
  const { refreshStats } = useContext(AuthContext);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  
  // Search & Filter state
  const [searchText, setSearchText] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Editing state
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  // Trigger search on filter change
  useEffect(() => {
    fetchJournals({ search: searchText, startDate, endDate });
  }, [searchText, startDate, endDate]);

  const onSubmit = async (data) => {
    setError(null);
    try {
      if (editingId) {
        // Edit flow
        const res = await api.put(`/journal/${editingId}`, data);
        if (res.data.success) {
          // Re-fetch list
          fetchJournals({ search: searchText, startDate, endDate });
          setEditingId(null);
        }
      } else {
        // Create flow
        await logJournal(data);
        await refreshStats();
      }
      reset();
    } catch (err) {
      setError(err.message || 'Failed to submit journal reflection');
    }
  };

  const handleEditClick = (item) => {
    setEditingId(item._id);
    setValue('gratitude', item.gratitude);
    setValue('achievements', item.achievements);
    setValue('stressReason', item.stressReason);
    setValue('tomorrowGoal', item.tomorrowGoal);
    // Scroll to form on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this reflection?')) {
      try {
        const res = await api.delete(`/journal/${id}`);
        if (res.data.success) {
          fetchJournals({ search: searchText, startDate, endDate });
          await refreshStats();
        }
      } catch (err) {
        console.error('Delete journal error:', err);
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset();
  };

  const formatJournalDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* 1. Header (span full width) */}
      <div className="lg:col-span-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
          Reflection Journal 📚
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Express gratitude, capture stress roots, detail study targets, and review logs.
        </p>
      </div>

      {/* 2. Left Side: Create / Edit Form (cols 5) */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-xl">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <FiBook className="text-brand-purple" />
            <span>{editingId ? 'Edit Reflection' : 'New Daily Reflection'}</span>
          </h2>

          {error && (
            <div className="flex items-center space-x-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-sans">
              <FiInfo className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Gratitude */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans flex items-center space-x-1">
                <FiHeart className="text-rose-400" />
                <span>What am I grateful for today?</span>
              </label>
              <textarea
                placeholder="List 1-3 things that brought a smile or support today..."
                className={`w-full min-h-[70px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl ${
                  errors.gratitude ? 'border-rose-500/50' : ''
                }`}
                {...register('gratitude', { required: 'Gratitude list is required' })}
              />
              {errors.gratitude && (
                <span className="text-rose-400 text-[10px] mt-0.5 block">{errors.gratitude.message}</span>
              )}
            </div>

            {/* Achievements */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans flex items-center space-x-1">
                <FiTarget className="text-brand-blue" />
                <span>What went well today? (Daily Wins)</span>
              </label>
              <textarea
                placeholder="What topics did you complete? Did you improve mock focus? Write down small wins."
                className={`w-full min-h-[70px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl ${
                  errors.achievements ? 'border-rose-500/50' : ''
                }`}
                {...register('achievements', { required: 'Wins list is required' })}
              />
              {errors.achievements && (
                <span className="text-rose-400 text-[10px] mt-0.5 block">{errors.achievements.message}</span>
              )}
            </div>

            {/* Stress reasons */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans flex items-center space-x-1">
                <FiAlertTriangle className="text-amber-400" />
                <span>What stressed me today?</span>
              </label>
              <textarea
                placeholder="Low mock score? Peers pressure? Backlog anxiety? Be honest."
                className={`w-full min-h-[70px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl ${
                  errors.stressReason ? 'border-rose-500/50' : ''
                }`}
                {...register('stressReason', { required: 'Stress trigger reason is required' })}
              />
              {errors.stressReason && (
                <span className="text-rose-400 text-[10px] mt-0.5 block">{errors.stressReason.message}</span>
              )}
            </div>

            {/* Tomorrow's Goal */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans flex items-center space-x-1">
                <FiTarget className="text-brand-emerald" />
                <span>What are my goals for tomorrow?</span>
              </label>
              <textarea
                placeholder="List key tasks or topics to focus on tomorrow (e.g. solve 30 physics MCQs)..."
                className={`w-full min-h-[70px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl ${
                  errors.tomorrowGoal ? 'border-rose-500/50' : ''
                }`}
                {...register('tomorrowGoal', { required: 'Goals list is required' })}
              />
              {errors.tomorrowGoal && (
                <span className="text-rose-400 text-[10px] mt-0.5 block">{errors.tomorrowGoal.message}</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple hover:to-brand-purple text-white font-extrabold text-xs rounded-xl transition shadow-lg"
              >
                {editingId ? 'Update Entry' : 'Save Reflection'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-3 bg-slate-800 border border-white/5 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* 3. Right Side: Journals List & Filters (cols 7) */}
      <div className="lg:col-span-7 space-y-6">
        {/* Filters */}
        <div className="glass-panel p-5 rounded-3xl border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-lg">
          {/* Search text */}
          <div className="relative md:col-span-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
              <FiSearch className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search reflections..."
              className="w-full pl-9 pr-4 py-2 bg-slate-800/40 border border-white/5 focus:border-brand-purple/40 text-slate-200 font-sans text-xs rounded-xl focus:outline-none"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          {/* Date range filters */}
          <div className="flex items-center space-x-2 md:col-span-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FiCalendar className="w-3.5 h-3.5" />
              </span>
              <input
                type="date"
                className="w-full pl-8 pr-2 py-2 bg-slate-800/40 border border-white/5 focus:border-brand-purple/40 text-slate-300 font-sans text-xs rounded-xl focus:outline-none"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <span className="text-slate-500 text-xs font-sans">to</span>
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FiCalendar className="w-3.5 h-3.5" />
              </span>
              <input
                type="date"
                className="w-full pl-8 pr-2 py-2 bg-slate-800/40 border border-white/5 focus:border-brand-purple/40 text-slate-300 font-sans text-xs rounded-xl focus:outline-none"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* List Content */}
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          <AnimatePresence>
            {journals.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-white/5 text-center flex flex-col items-center justify-center space-y-4">
                <FiBook className="w-12 h-12 text-slate-700" />
                <div>
                  <h4 className="text-sm font-bold text-slate-400">No reflections found</h4>
                  <p className="text-xs text-slate-600 mt-1 max-w-[250px] mx-auto font-sans">
                    Modify search filters or start logging reflections using the creation tool.
                  </p>
                </div>
              </div>
            ) : (
              journals.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3 relative group"
                >
                  {/* Actions overlay */}
                  <div className="absolute top-4 right-4 flex space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-1.5 bg-slate-800/60 border border-white/5 hover:border-brand-purple/30 text-slate-300 hover:text-white rounded-lg transition"
                      title="Edit journal"
                    >
                      <FiEdit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(item._id)}
                      className="p-1.5 bg-slate-800/60 border border-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition"
                      title="Delete journal"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-500 font-semibold font-sans block">
                    {formatJournalDate(item.createdAt)}
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5 border-t border-white/5">
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-brand-purple tracking-widest flex items-center space-x-1">
                        <FiHeart className="w-3 h-3 text-rose-400" />
                        <span>Gratitude</span>
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed italic">
                        "{item.gratitude}"
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-brand-blue tracking-widest flex items-center space-x-1">
                        <FiTarget className="w-3 h-3 text-brand-blue" />
                        <span>Wins</span>
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {item.achievements}
                      </p>
                    </div>

                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/5">
                      <div>
                        <h4 className="text-[10px] uppercase font-bold text-rose-400 tracking-widest flex items-center space-x-1">
                          <FiAlertTriangle className="w-3 h-3 text-rose-400" />
                          <span>Struggles</span>
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {item.stressReason}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-[10px] uppercase font-bold text-brand-emerald tracking-widest flex items-center space-x-1">
                          <FiTarget className="w-3 h-3 text-brand-emerald" />
                          <span>Goals</span>
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {item.tomorrowGoal}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Journal;
