import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FiMenu, FiX, FiLogOut, FiUser, FiActivity, FiAward, FiSettings } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ onMenuToggle }) => {
  const { user, stats, logout } = useContext(AuthContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 glass-panel px-4 md:px-8 flex items-center justify-between border-b border-white/5">
      {/* Mobile Toggle & Logo */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuToggle}
          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white md:hidden transition"
        >
          <FiMenu className="w-6 h-6" />
        </button>

        <Link to="/" className="flex items-center space-x-2">
          {/* Calming wave/gradient circle */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-lg shadow-brand-purple/20">
            <span className="font-extrabold text-white text-base font-sans">🧘</span>
          </div>
          <span className="font-sans font-bold tracking-tight text-lg hidden sm:inline-block">
            Mind<span className="text-brand-purple">Flow</span>
          </span>
        </Link>
      </div>

      {/* User Actions & Streak */}
      {user && (
        <div className="flex items-center space-x-4">
          {/* Streak Indicator */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full text-xs font-semibold select-none cursor-pointer"
            title="Your consecutive check-in streak!"
          >
            <FiActivity className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
            <span>{stats.checkInStreak || 0} Day Streak</span>
          </motion.div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 p-1 hover:bg-white/5 rounded-full transition focus:outline-none"
            >
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-8 h-8 rounded-full border border-white/10"
              />
              <span className="text-slate-300 hover:text-white text-sm font-medium hidden md:inline-block">
                {user.fullName}
              </span>
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <>
                  {/* Click overlay */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  ></div>

                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-52 rounded-xl z-50 glass-panel shadow-2xl p-2 border border-white/10"
                  >
                    <div className="px-3 py-2 border-b border-white/5">
                      <p className="text-xs text-slate-400 font-sans">Preparing for {user.examType}</p>
                      <p className="text-sm font-semibold truncate text-slate-200">{user.fullName}</p>
                    </div>

                    <div className="py-1">
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition"
                        >
                          <FiSettings className="w-4 h-4 text-brand-purple" />
                          <span>Admin Console</span>
                        </Link>
                      )}

                      <Link
                        to="/achievements"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition"
                      >
                        <FiAward className="w-4 h-4 text-yellow-500" />
                        <span>My Achievements</span>
                      </Link>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition text-left"
                      >
                        <FiLogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
