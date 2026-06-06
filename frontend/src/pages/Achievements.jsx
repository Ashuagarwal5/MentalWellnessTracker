import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { FiAward, FiLock, FiCheckCircle, FiCalendar } from 'react-icons/fi';
import { motion } from 'framer-motion';

// Reference of all possible badges in the system
const SYSTEM_BADGES = [
  {
    key: 'FIRST_CHECKIN',
    name: 'First Check-In',
    description: 'Began the mindfulness journey by completing the first mood entry.',
    icon: '🌱',
    theme: 'from-emerald-400 to-teal-500 shadow-emerald-500/20',
  },
  {
    key: 'STREAK_3',
    name: '3-Day Streak',
    description: 'Maintained consistency by logging daily wellness for 3 consecutive days.',
    icon: '🔥',
    theme: 'from-amber-400 to-orange-500 shadow-amber-500/20',
  },
  {
    key: 'STREAK_7',
    name: '7-Day Streak',
    description: 'Demonstrated high mindfulness commitment with a 7-day log streak.',
    icon: '⚡',
    theme: 'from-indigo-400 to-purple-500 shadow-indigo-500/20',
  },
  {
    key: 'STREAK_30',
    name: '30-Day Streak',
    description: 'Wellness Warrior! Completed a full 30-day daily check-in streak.',
    icon: '👑',
    theme: 'from-yellow-400 to-amber-500 shadow-yellow-500/20',
  },
  {
    key: 'JOURNAL_MASTER',
    name: 'Journal Master',
    description: 'Deepened self-reflection by completing 5 or more journal reflections.',
    icon: '✍️',
    theme: 'from-blue-400 to-indigo-500 shadow-blue-500/20',
  },
  {
    key: 'STRESS_CHAMPION',
    name: 'Stress Awareness Champion',
    description: 'Identified academic stress triggers in 3 or more mood logs.',
    icon: '🛡️',
    theme: 'from-rose-400 to-red-500 shadow-rose-500/20',
  },
  {
    key: 'WELLNESS_WARRIOR',
    name: 'Wellness Warrior',
    description: 'Achieved an Excellent wellness score (85+) on 3 separate days.',
    icon: '🌟',
    theme: 'from-cyan-400 to-blue-500 shadow-cyan-500/20',
  },
];

const Achievements = () => {
  const { stats } = useContext(AuthContext);

  // Check if a badge is unlocked by searching name in the stats.badges array
  const getUnlockedDetails = (badgeName) => {
    if (!stats || !stats.badges) return null;
    return stats.badges.find((b) => b.badgeName === badgeName) || null;
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
          My Badges & Milestones 🏆
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Unlock achievements as you log emotions, maintain study streaks, and build journaling habits.
        </p>
      </div>

      {/* Overview Stats Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-gradient-to-r from-brand-purple/5 to-brand-blue/5 grid grid-cols-3 gap-4 text-center">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-sans block">
            Streak Score
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-white mt-1 block font-sans">
            {stats.checkInStreak || 0} Days
          </span>
        </div>
        <div className="border-x border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-sans block">
            Total Logs
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-white mt-1 block font-sans">
            {stats.totalCheckIns || 0}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-sans block">
            Badges Earned
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-yellow-400 mt-1 block font-sans">
            {stats.unlockedBadges || 0} / {SYSTEM_BADGES.length}
          </span>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {SYSTEM_BADGES.map((badge, idx) => {
          const unlocked = getUnlockedDetails(badge.name);
          return (
            <motion.div
              key={badge.key}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`glass-panel p-6 rounded-3xl border text-center flex flex-col justify-between min-h-[260px] relative transition-all duration-300 ${
                unlocked
                  ? 'border-yellow-500/10 shadow-lg glow-purple bg-gradient-to-b from-white/5 to-transparent'
                  : 'border-white/5 opacity-60'
              }`}
            >
              {/* Unlock Indicator Check */}
              {unlocked && (
                <div className="absolute top-4 right-4 text-yellow-400" title="Earned!">
                  <FiCheckCircle className="w-5 h-5 fill-yellow-400/10" />
                </div>
              )}

              {/* Locked Overlay Icon */}
              {!unlocked && (
                <div className="absolute top-4 right-4 text-slate-600" title="Locked">
                  <FiLock className="w-5 h-5" />
                </div>
              )}

              {/* Badge Icon circle */}
              <div className="mt-2">
                <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr ${
                  unlocked ? badge.theme : 'from-slate-800 to-slate-900 shadow-none'
                } flex items-center justify-center text-3xl shadow-lg mb-4 select-none`}>
                  {unlocked ? badge.icon : '🔒'}
                </div>
                
                <h3 className="text-base font-extrabold text-slate-200 tracking-tight font-sans">
                  {badge.name}
                </h3>
                
                <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed">
                  {badge.description}
                </p>
              </div>

              {/* Timestamp or locking note */}
              <div className="mt-4 pt-3 border-t border-white/5">
                {unlocked ? (
                  <div className="flex items-center justify-center space-x-1.5 text-[10px] text-yellow-500 font-semibold uppercase tracking-wider font-sans">
                    <FiCalendar className="w-3.5 h-3.5" />
                    <span>Unlocked {formatDate(unlocked.unlockedAt)}</span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest font-sans">
                    Locked
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Achievements;
