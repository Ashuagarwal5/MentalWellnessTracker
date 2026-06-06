import React, { useEffect, useState } from 'react';
import api from '../api/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Legend,
  ComposedChart,
} from 'recharts';
import { FiActivity, FiSmile, FiVolumeX, FiTrendingUp, FiAlertTriangle } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [moodData, setMoodData] = useState([]);
  const [stressData, setStressData] = useState([]);
  const [sleepData, setSleepData] = useState([]);
  const [triggerData, setTriggerData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [moodRes, stressRes, sleepRes, triggerRes] = await Promise.all([
          api.get('/analytics/mood'),
          api.get('/analytics/stress'),
          api.get('/analytics/sleep'),
          api.get('/analytics/triggers'),
        ]);

        if (moodRes.data.success) setMoodData(moodRes.data.data);
        if (stressRes.data.success) setStressData(stressRes.data.data);
        if (sleepRes.data.success) setSleepData(sleepRes.data.data);
        if (triggerRes.data.success) setTriggerData(triggerRes.data.data);
      } catch (err) {
        console.error('Error fetching analytics details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-brand-purple/20 border-t-brand-purple animate-spin"></div>
        <p className="text-slate-400 text-sm animate-pulse">Aggregating historical wellness trends...</p>
      </div>
    );
  }

  // Helper for glassmorphic tooltip styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3.5 rounded-xl border border-white/10 text-xs font-sans space-y-1 shadow-2xl">
          <p className="font-semibold text-slate-200 mb-1">{label}</p>
          {payload.map((item, idx) => (
            <p key={idx} style={{ color: item.color || item.fill }}>
              {item.name}: <span className="font-bold text-white">{item.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getMoodEmoji = (val) => {
    if (val === 7) return '😊 Happy';
    if (val === 6) return '😌 Calm';
    if (val === 5) return '😐 Neutral';
    if (val === 4) return '😔 Sad';
    if (val === 3) return '😰 Anxious';
    if (val === 2) return '😣 Stressed';
    if (val === 1) return '😫 Burned Out';
    return '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
          Analytics Dashboard 📊
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Track sleep ratios, stress history, trigger frequencies, and study-load outcomes over your last 30 logs.
        </p>
      </div>

      {moodData.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl border border-white/5 text-center flex flex-col items-center justify-center space-y-4">
          <FiActivity className="w-16 h-16 text-slate-700 animate-pulse" />
          <div>
            <h4 className="text-base font-bold text-slate-300">Not enough data to graph trends</h4>
            <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto font-sans">
              Log daily mood check-ins under the "Daily Check-in" tab. Once you log entries, wellness charts will render dynamically.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 1. Mood & Wellness Score Trends */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-lg"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans">
                <FiSmile className="text-brand-purple" />
                <span>Wellness Score Trends</span>
              </h3>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Daily Score
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorWellness" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="wellnessScore"
                    name="Wellness Score"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorWellness)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 2. Stress & Energy Levels */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-lg"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans">
                <FiActivity className="text-rose-400" />
                <span>Stress vs Energy History</span>
              </h3>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Scale 1-10
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stressData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={[0, 10]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                  <Line
                    type="monotone"
                    dataKey="stressLevel"
                    name="Stress Level"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="energyLevel"
                    name="Energy Level"
                    stroke="#fbbf24"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 3. Sleep vs Mood Trends */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-lg"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans">
                <FiSmile className="text-amber-400" />
                <span>Sleep Hours vs Mood Value</span>
              </h3>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Compare Values
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={sleepData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="left" stroke="#64748b" fontSize={10} tickLine={false} label={{ value: 'Hours', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b' }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={10} tickLine={false} domain={[1, 7]} label={{ value: 'Mood Value', angle: 90, position: 'insideRight', offset: 10, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar yAxisId="left" dataKey="sleepHours" name="Sleep Hours" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Line yAxisId="right" type="monotone" dataKey="moodValue" name="Mood State (1-7)" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 4. Study Hours vs Stress */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-lg"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans">
                <FiTrendingUp className="text-brand-blue" />
                <span>Study Load vs Stress Outcomes</span>
              </h3>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Daily Study
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sleepData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="study" stroke="#64748b" fontSize={10} tickLine={false} label={{ value: 'Study Hours', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b' }} />
                  <YAxis yAxisId="stress" orientation="right" stroke="#64748b" fontSize={10} tickLine={false} domain={[0, 10]} label={{ value: 'Stress Level', angle: 90, position: 'insideRight', offset: 10, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line yAxisId="study" type="monotone" dataKey="studyHours" name="Study Hours" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                  <Line yAxisId="stress" type="monotone" dataKey="sleepHours" name="Stress (Inverse)" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 5. Trigger Frequencies */}
          {triggerData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-lg lg:col-span-2 animate-fade-in"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans">
                  <FiAlertTriangle className="text-amber-500" />
                  <span>Stress Trigger Frequency Analysis</span>
                </h3>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Most Occurred
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={triggerData} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                    <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} interval={0} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} allowDecimals={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Frequency" fill="#818cf8" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default Analytics;
