import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useForm } from 'react-hook-form';
import {
  FiUsers,
  FiActivity,
  FiAlertTriangle,
  FiBookOpen,
  FiMessageSquare,
  FiPlus,
  FiTrash2,
  FiFileText,
  FiSettings,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const EXAM_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#fbbf24', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b'];

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [resources, setResources] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('moderation'); // moderation, alerts, statistics
  const [modSubTab, setModSubTab] = useState('resources'); // resources, quotes

  const resourceForm = useForm();
  const quoteForm = useForm();

  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const fetchAdminData = async () => {
    try {
      const [overRes, quotesRes, resRes, repRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/quotes'),
        api.get('/admin/resources'),
        api.get('/admin/reports'),
      ]);

      if (overRes.data.success) setOverview(overRes.data.data);
      if (quotesRes.data.success) setQuotes(quotesRes.data.data);
      if (resRes.data.success) setResources(resRes.data.data);
      if (repRes.data.success) setReports(repRes.data.data);
    } catch (err) {
      console.error('Error loading admin details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleResourceSubmit = async (data) => {
    setFormError(null);
    setFormSuccess(null);
    try {
      const res = await api.post('/admin/resources', data);
      if (res.data.success) {
        setResources((prev) => [res.data.data, ...prev]);
        resourceForm.reset();
        setFormSuccess('Resource successfully created!');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create resource');
    }
  };

  const handleQuoteSubmit = async (data) => {
    setFormError(null);
    setFormSuccess(null);
    try {
      const res = await api.post('/admin/quotes', data);
      if (res.data.success) {
        setQuotes((prev) => [res.data.data, ...prev]);
        quoteForm.reset();
        setFormSuccess('Motivational quote successfully created!');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create quote');
    }
  };

  const handleDeleteResource = async (id) => {
    if (window.confirm('Delete this wellness resource?')) {
      try {
        const res = await api.delete(`/admin/resources/${id}`);
        if (res.data.success) {
          setResources((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (err) {
        console.error('Delete resource failed:', err);
      }
    }
  };

  const handleDeleteQuote = async (id) => {
    if (window.confirm('Delete this quote?')) {
      try {
        const res = await api.delete(`/admin/quotes/${id}`);
        if (res.data.success) {
          setQuotes((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (err) {
        console.error('Delete quote failed:', err);
      }
    }
  };

  if (loading || !overview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-brand-purple/20 border-t-brand-purple animate-spin"></div>
        <p className="text-slate-400 text-sm animate-pulse">Loading administrative telemetry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
            Admin Console 🛡️
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Oversee user registrations, critical stress logs, quotes, and guided break content.
          </p>
        </div>

        {/* Tab Actions */}
        <div className="flex bg-white/5 border border-white/5 p-1 rounded-2xl self-start">
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'moderation' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Manage Content
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 ${
              activeTab === 'alerts' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Alerts</span>
            {reports.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('statistics')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'statistics' ? 'bg-brand-blue text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Analytics
          </button>
        </div>
      </div>

      {/* 2. Top Stats Overview Card */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Students</span>
          <span className="text-xl font-extrabold text-white mt-1 block">{overview.totalUsers}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Mood Logs</span>
          <span className="text-xl font-extrabold text-white mt-1 block">{overview.totalMoodLogs}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Avg Wellness</span>
          <span className="text-xl font-extrabold text-brand-purple mt-1 block">{overview.avgWellnessScore}%</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Avg Stress Index</span>
          <span className="text-xl font-extrabold text-rose-400 mt-1 block">{overview.avgStressLevel}/10</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5 col-span-2 md:col-span-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Avg Sleep Hours</span>
          <span className="text-xl font-extrabold text-brand-blue mt-1 block">{overview.avgSleepHours} hrs</span>
        </div>
      </div>

      {/* 3. Dynamic Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'moderation' && (
          <motion.div
            key="moderation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Form Column (cols 5) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Form card */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
                {/* Mod Sub Tab switcher */}
                <div className="flex border-b border-white/5 pb-3 justify-between items-center">
                  <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                    <FiSettings className="text-brand-purple" />
                    <span>Create Content</span>
                  </h3>
                  <div className="flex bg-slate-800/60 p-0.5 rounded-lg border border-white/5">
                    <button
                      onClick={() => {
                        setModSubTab('resources');
                        setFormError(null);
                        setFormSuccess(null);
                      }}
                      className={`px-3 py-1 text-[10px] font-bold rounded-md transition ${
                        modSubTab === 'resources' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Resource
                    </button>
                    <button
                      onClick={() => {
                        setModSubTab('quotes');
                        setFormError(null);
                        setFormSuccess(null);
                      }}
                      className={`px-3 py-1 text-[10px] font-bold rounded-md transition ${
                        modSubTab === 'quotes' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Quote
                    </button>
                  </div>
                </div>

                {/* Notifications */}
                {formError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl font-sans">
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-sans">
                    {formSuccess}
                  </div>
                )}

                {/* Resource Create Form */}
                {modSubTab === 'resources' ? (
                  <form onSubmit={resourceForm.handleSubmit(handleResourceSubmit)} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Resource Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Dealing with Backlog Anxiety"
                        className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-xs rounded-xl"
                        {...resourceForm.register('title', { required: true })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Category</label>
                        <select
                          className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-xs rounded-xl"
                          {...resourceForm.register('category', { required: true })}
                        >
                          <option value="Breathing">Breathing</option>
                          <option value="Affirmation">Affirmation</option>
                          <option value="Study Break">Study Break</option>
                          <option value="Focus Tip">Focus Tip</option>
                          <option value="Article">Article</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Duration/Read</label>
                        <input
                          type="text"
                          placeholder="e.g. 5 mins"
                          className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-xs rounded-xl"
                          {...resourceForm.register('duration')}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Content</label>
                      <textarea
                        placeholder="Detail steps or write article content..."
                        className="w-full min-h-[120px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl"
                        {...resourceForm.register('content', { required: true })}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-brand-purple hover:bg-brand-purple/90 text-white font-extrabold text-xs rounded-xl transition shadow-lg"
                    >
                      Save Resource
                    </button>
                  </form>
                ) : (
                  /* Quote Create Form */
                  <form onSubmit={quoteForm.handleSubmit(handleQuoteSubmit)} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Quote Text</label>
                      <textarea
                        placeholder="Write quote text..."
                        className="w-full min-h-[100px] p-3 text-slate-200 glass-input font-sans text-xs rounded-xl"
                        {...quoteForm.register('text', { required: true })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Author</label>
                      <input
                        type="text"
                        placeholder="e.g. Theodore Roosevelt (defaults to Anonymous)"
                        className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-xs rounded-xl"
                        {...quoteForm.register('author')}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-brand-purple hover:bg-brand-purple/90 text-white font-extrabold text-xs rounded-xl transition shadow-lg"
                    >
                      Save Quote
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* List Column (cols 7) */}
            <div className="lg:col-span-7 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {modSubTab === 'resources' ? (
                /* Resources list */
                resources.length === 0 ? (
                  <div className="glass-panel p-12 rounded-3xl border border-white/5 text-center">
                    <FiFileText className="w-12 h-12 text-slate-700 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-sans">No resources logged. Create one above.</p>
                  </div>
                ) : (
                  resources.map((item) => (
                    <div
                      key={item._id}
                      className="glass-panel p-4 rounded-xl border border-white/5 flex justify-between items-start"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-400 text-[8px] font-bold uppercase">
                            {item.category}
                          </span>
                          <h4 className="text-xs font-bold text-slate-200">{item.title}</h4>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{item.content}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteResource(item._id)}
                        className="p-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition shrink-0 ml-4"
                        title="Delete resource"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )
              ) : (
                /* Quotes list */
                quotes.length === 0 ? (
                  <div className="glass-panel p-12 rounded-3xl border border-white/5 text-center">
                    <FiMessageSquare className="w-12 h-12 text-slate-700 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-sans">No quotes logged. Create one above.</p>
                  </div>
                ) : (
                  quotes.map((item) => (
                    <div
                      key={item._id}
                      className="glass-panel p-4 rounded-xl border border-white/5 flex justify-between items-center"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs text-slate-300 italic">"{item.text}"</p>
                        <span className="text-[10px] text-slate-500 font-semibold">— {item.author || 'Anonymous'}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteQuote(item._id)}
                        className="p-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition shrink-0 ml-4"
                        title="Delete quote"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )
              )}
            </div>
          </motion.div>
        )}

        {/* Alerts tab */}
        {activeTab === 'alerts' && (
          <motion.div
            key="alerts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4"
          >
            <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans border-b border-white/5 pb-3">
              <FiAlertTriangle className="text-rose-400" />
              <span>Critical Students Alert Log</span>
            </h3>

            {reports.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-sans text-xs">
                🎉 No critical student stress or high-burnout alerts logged in the system currently.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Exam Type</th>
                      <th className="py-3 px-4 text-center">Last Mood</th>
                      <th className="py-3 px-4 text-center">Stress Level</th>
                      <th className="py-3 px-4 text-center">Burnout Risk</th>
                      <th className="py-3 px-4">Alert Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {reports.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/2 transition">
                        <td className="py-3.5 px-4 font-semibold text-white">
                          <p>{row.userName}</p>
                          <p className="text-[10px] text-slate-500">{row.email}</p>
                        </td>
                        <td className="py-3.5 px-4">{row.examType}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple font-bold">
                            {row.latestMood}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-rose-400">{row.stressLevel}/10</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold animate-pulse">
                            {row.burnoutRisk}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{new Date(row.loggedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* General Stats tab */}
        {activeTab === 'statistics' && (
          <motion.div
            key="statistics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Exam distribution */}
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans border-b border-white/5 pb-3">
                <FiUsers className="text-brand-purple" />
                <span>Exam Registrations Distribution</span>
              </h3>

              {overview.examStats && overview.examStats.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-500 font-sans text-xs">
                  No registered users to plot.
                </div>
              ) : (
                <div className="h-64 flex flex-col sm:flex-row items-center">
                  <div className="h-full flex-1 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={overview.examStats}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {overview.examStats && overview.examStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={EXAM_COLORS[index % EXAM_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legend */}
                  <div className="flex flex-col space-y-1 text-slate-400 text-[10px] w-full sm:w-44 select-none">
                    {overview.examStats && overview.examStats.map((entry, index) => (
                      <div key={index} className="flex items-center space-x-1.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: EXAM_COLORS[index % EXAM_COLORS.length] }} />
                        <span className="truncate">{entry.name} ({entry.value})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Platform Wellness trends */}
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans border-b border-white/5 pb-3">
                <FiActivity className="text-brand-blue" />
                <span>Platform Wellness Benchmarks</span>
              </h3>
              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>Average User Wellness Score</span>
                    <span className="text-white font-bold">{overview.avgWellnessScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-purple" style={{ width: `${overview.avgWellnessScore}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>Average Stress Index</span>
                    <span className="text-white font-bold">{overview.avgStressLevel}/10</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-400" style={{ width: `${overview.avgStressLevel * 10}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>Average Sleep Duration</span>
                    <span className="text-white font-bold">{overview.avgSleepHours} hrs</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-blue" style={{ width: `${(overview.avgSleepHours / 12) * 100}%` }}></div>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-sans pt-2">
                * These aggregates compile telemetry across all student mood logs to trace common academic bottlenecks.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
