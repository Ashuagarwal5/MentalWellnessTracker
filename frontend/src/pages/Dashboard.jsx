import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { motion } from 'framer-motion';
import {
  FiSmile,
  FiFlame,
  FiBook,
  FiTrendingUp,
  FiShieldAlert,
  FiDroplet,
  FiActivity,
  FiPlus,
  FiArrowRight,
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const {
    dashboardStats,
    recommendations,
    fetchDashboardData,
    fetchRecommendations,
    loading,
  } = useContext(AppContext);

  useEffect(() => {
    fetchDashboardData();
    fetchRecommendations();
  }, []);

  if (loading || !dashboardStats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-brand-purple/20 border-t-brand-purple animate-spin"></div>
        <p className="text-slate-400 text-sm animate-pulse">Assembling dashboard metrics...</p>
      </div>
    );
  }

  const {
    todayMood,
    wellnessScore,
    stressIndicator,
    burnoutRiskStatus,
    studyBalanceScore,
    checkInStreak,
  } = dashboardStats;

  // Wellness score labels and colors
  let wellnessLabel = 'Moderate';
  let wellnessColor = 'text-amber-400';
  let wellnessStroke = '#f59e0b';
  if (wellnessScore >= 85) {
    wellnessLabel = 'Excellent';
    wellnessColor = 'text-emerald-400';
    wellnessStroke = '#10b981';
  } else if (wellnessScore >= 60) {
    wellnessLabel = 'Good';
    wellnessColor = 'text-indigo-400';
    wellnessStroke = '#6366f1';
  } else if (wellnessScore <= 35) {
    wellnessLabel = 'Critical';
    wellnessColor = 'text-rose-400';
    wellnessStroke = '#f43f5e';
  }

  // Burnout risk style mapping
  const burnoutStyles = {
    Low: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    Medium: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    High: 'bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse',
  };

  // Circular gauge config
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (wellnessScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* 1. Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-3xl border border-white/5 bg-gradient-to-r from-brand-purple/10 to-brand-blue/5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
            Hey, {user.fullName}! 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Your target exam is <span className="text-white font-semibold">{user.examType}</span>. Let's maintain a healthy study-life balance today.
          </p>
        </div>

        {todayMood === 'Not Logged' ? (
          <Link
            to="/mood-checkin"
            className="px-5 py-3 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple hover:to-brand-purple text-white text-sm font-bold rounded-2xl transition shadow-lg shadow-brand-purple/20 flex items-center justify-center space-x-2 shrink-0 self-start md:self-auto"
          >
            <FiPlus className="w-4 h-4" />
            <span>Daily Mood Log</span>
          </Link>
        ) : (
          <div className="flex items-center space-x-3 px-4 py-2.5 bg-white/5 rounded-2xl border border-white/5">
            <span className="text-slate-400 text-sm">Today's Mood:</span>
            <span className="text-white font-bold text-sm bg-brand-purple/20 border border-brand-purple/30 px-3 py-1 rounded-full">
              {todayMood}
            </span>
          </div>
        )}
      </motion.div>

      {/* 2. Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Wellness Score Gauge */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center text-center relative"
        >
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Wellness Score
          </span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* SVG circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              <motion.circle
                cx="64"
                cy="64"
                r={radius}
                stroke={wellnessStroke}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white">{wellnessScore}%</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${wellnessColor}`}>
                {wellnessLabel}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Burnout Risk */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-panel p-6 rounded-3xl flex flex-col justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Burnout Risk
            </span>
            <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-bold ${burnoutStyles[burnoutRiskStatus]}`}>
              <FiShieldAlert className="w-4 h-4" />
              <span>{burnoutRiskStatus} Risk</span>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-200">
              {burnoutRiskStatus === 'High' ? 'Take a break!' : burnoutRiskStatus === 'Medium' ? 'Monitor load' : 'Doing great'}
            </span>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Calculated using sleep hours, study schedules, and stress metrics over your last check-ins.
            </p>
          </div>
        </motion.div>

        {/* Stress Indicator */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-panel p-6 rounded-3xl flex flex-col justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Stress Indicator
            </span>
            <span className="text-4xl font-extrabold text-white">{stressIndicator}/10</span>
          </div>
          <div className="mt-4">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 transition-all duration-500"
                style={{ width: `${stressIndicator * 10}%` }}
              ></div>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Values above 7 signal a need to scale back study loads and focus on rest.
            </p>
          </div>
        </motion.div>

        {/* Study Balance Score */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-panel p-6 rounded-3xl flex flex-col justify-between"
        >
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Study-Life Balance
            </span>
            <span className="text-4xl font-extrabold text-white">{studyBalanceScore}%</span>
          </div>
          <div className="mt-4">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-purple to-brand-blue"
                style={{ width: `${studyBalanceScore}%` }}
              ></div>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Measures how well your study hours mesh with sleep cycles and water levels.
            </p>
          </div>
        </motion.div>
      </div>

      {/* 3. Recommendations & Journal Splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommendations column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <FiActivity className="text-brand-purple" />
              <span>Smart Recommendations</span>
            </h2>
            {recommendations && recommendations.quote && (
              <span className="text-[10px] text-slate-400 italic max-w-xs truncate hidden sm:inline-block">
                "{recommendations.quote.text}" — {recommendations.quote.author}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations && recommendations.tips && recommendations.tips.map((tip, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[150px] bg-gradient-to-b from-white/5 to-transparent"
              >
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[10px] font-bold uppercase tracking-wider inline-block mb-2">
                    {tip.type}
                  </span>
                  <h4 className="text-sm font-bold text-slate-200 leading-tight">{tip.title}</h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{tip.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick breathing banner */}
          <Link
            to="/resources"
            className="glass-panel p-5 rounded-2xl border border-white/5 bg-gradient-to-r from-brand-blue/10 to-brand-purple/5 flex items-center justify-between hover:border-brand-blue/30 transition group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-xl bg-brand-blue/20 flex items-center justify-center text-brand-blue group-hover:scale-105 transition-transform duration-200">
                <FiDroplet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Need a quick focus reset?</h4>
                <p className="text-xs text-slate-400 mt-0.5">Try the Guided Box Breathing timer in the Resource Center.</p>
              </div>
            </div>
            <FiArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-1 duration-200" />
          </Link>
        </div>

        {/* Recent Journal entry */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <FiBook className="text-brand-purple" />
            <span>Latest Journal entry</span>
          </h2>

          {dashboardStats.recentJournal ? (
            <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between h-[300px]">
              <div className="space-y-4 overflow-y-auto pr-1">
                <div>
                  <span className="text-[10px] uppercase font-bold text-brand-purple tracking-widest block mb-0.5">
                    Grateful For
                  </span>
                  <p className="text-xs text-slate-300 italic">
                    "{dashboardStats.recentJournal.gratitude}"
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest block mb-0.5">
                    Today's Wins
                  </span>
                  <p className="text-xs text-slate-300">
                    {dashboardStats.recentJournal.achievements}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-rose-400 tracking-widest block mb-0.5">
                    Struggles / Stress
                  </span>
                  <p className="text-xs text-slate-400">
                    {dashboardStats.recentJournal.stressReason}
                  </p>
                </div>
              </div>

              <Link
                to="/journal"
                className="w-full text-center py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition mt-4"
              >
                View all reflections
              </Link>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center text-center h-[300px] space-y-4">
              <FiBook className="w-12 h-12 text-slate-600 animate-pulse" />
              <div>
                <h4 className="text-sm font-bold text-slate-300">No journal logs yet</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto">
                  Take a few minutes to write down your reflections and goals today.
                </p>
              </div>
              <Link
                to="/journal"
                className="px-4 py-2.5 bg-brand-purple/20 hover:bg-brand-purple/30 text-brand-purple text-xs font-bold rounded-xl border border-brand-purple/30 transition"
              >
                Start Journal
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
