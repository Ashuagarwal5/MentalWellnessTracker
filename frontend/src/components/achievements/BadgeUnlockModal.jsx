import React, { useContext, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { AuthContext } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAward, FiX } from 'react-icons/fi';

const BadgeUnlockModal = () => {
  const { notifications, clearNotification } = useContext(AppContext);
  const { refreshStats } = useContext(AuthContext);

  useEffect(() => {
    if (notifications.length > 0) {
      // Sync stats count on achievements/sidebars immediately
      refreshStats();
    }
  }, [notifications, refreshStats]);

  if (notifications.length === 0) return null;

  // Render the oldest/first queued notification
  const current = notifications[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: -30, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative max-w-sm w-full p-6 glass-panel rounded-3xl shadow-2xl border border-yellow-500/20 text-center glow-purple"
        >
          {/* Dismiss button */}
          <button
            onClick={() => clearNotification(current.id)}
            className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition"
          >
            <FiX className="w-5 h-5" />
          </button>

          {/* Golden Badge Ring */}
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: [0, 15, -15, 0] }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 20 }}
            className="w-20 h-20 mx-auto bg-gradient-to-tr from-yellow-500 to-amber-300 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/25 mb-4"
          >
            <FiAward className="w-10 h-10 text-brand-dark" />
          </motion.div>

          <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 font-sans">
            Achievement Unlocked
          </span>
          <h3 className="text-xl font-bold text-white mt-1 mb-2 font-sans leading-tight">
            {current.badgeName}
          </h3>
          <p className="text-slate-300 text-sm font-sans px-2 leading-relaxed">
            {current.badgeDescription}
          </p>

          <button
            onClick={() => clearNotification(current.id)}
            className="mt-6 w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-400 hover:from-yellow-600 hover:to-amber-500 text-brand-dark font-extrabold text-sm rounded-2xl transition shadow-lg shadow-yellow-500/20"
          >
            Claim Badge
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BadgeUnlockModal;
