import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  FiGrid,
  FiSmile,
  FiBookOpen,
  FiActivity,
  FiTrendingUp,
  FiAward,
  FiBook,
  FiShield,
} from 'react-icons/fi';
import { motion } from 'framer-motion';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/', icon: FiGrid },
    { name: 'Daily Check-in', path: '/mood-checkin', icon: FiSmile },
    { name: 'Reflection Journal', path: '/journal', icon: FiBookOpen },
    { name: 'Analytics & Trends', path: '/analytics', icon: FiActivity },
    { name: 'Resource Center', path: '/resources', icon: FiBook },
    { name: 'Achievements', path: '/achievements', icon: FiAward },
  ];

  // Admin link addition
  if (user && user.role === 'admin') {
    links.push({ name: 'Admin Dashboard', path: '/admin', icon: FiShield });
  }

  const sidebarVariants = {
    open: { x: 0, opacity: 1 },
    closed: { x: '-100%', opacity: 0 },
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 w-64 glass-panel border-r border-white/5 transition-transform duration-300 ease-in-out z-40 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full justify-between p-4">
          <ul className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <li key={link.name}>
                  <NavLink
                    to={link.path}
                    onClick={onClose}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 relative group ${
                      isActive
                        ? 'text-white bg-gradient-to-r from-brand-purple/20 to-brand-blue/10 border border-brand-purple/30'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="absolute left-1.5 w-1 h-6 rounded-full bg-brand-purple"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                    <Icon
                      className={`w-5 h-5 transition-colors duration-200 ${
                        isActive
                          ? 'text-brand-purple'
                          : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span>{link.name}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* Simple footer note */}
          <div className="p-3 border-t border-white/5 text-center">
            <span className="text-[10px] text-slate-500 font-sans tracking-wide">
              MindFlow v2.0 • Premium Edition
            </span>
          </div>
        </div>
      </</aside>
    </>
  );
};

export default Sidebar;
