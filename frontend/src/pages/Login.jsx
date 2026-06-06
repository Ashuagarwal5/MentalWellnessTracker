import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Login = () => {
  const { login, user, loading, error: authError } = useContext(AuthContext);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [formError, setFormError] = useState(null);
  const navigate = useNavigate();

  // Redirect if already logged in
  if (user) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data) => {
    setFormError(null);
    try {
      await login(data.email, data.password, data.rememberMe);
      navigate('/');
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-purple/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-blue/10 rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Branding header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-xl shadow-brand-purple/20 mb-3">
            <span className="text-2xl">🧘</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">
            Welcome back to Mind<span className="text-brand-purple">Flow</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Your personal digital wellness companion for exam prep
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/5 glow-purple">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Error Message */}
            {(formError || authError) && (
              <div className="flex items-center space-x-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm font-sans animate-shake">
                <FiAlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError || authError}</span>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-sans">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FiMail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="name@student.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                    errors.email ? 'border-rose-500/50 focus:border-rose-500' : ''
                  }`}
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                      message: 'Invalid email address format',
                    },
                  })}
                />
              </div>
              {errors.email && (
                <span className="text-rose-400 text-xs mt-1 block font-sans">
                  {errors.email.message}
                </span>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                    errors.password ? 'border-rose-500/50 focus:border-rose-500' : ''
                  }`}
                  {...register('password', {
                    required: 'Password is required',
                  })}
                />
              </div>
              {errors.password && (
                <span className="text-rose-400 text-xs mt-1 block font-sans">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Remember Me & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded-lg bg-slate-800 border-white/10 text-brand-purple focus:ring-brand-purple w-4 h-4"
                  {...register('rememberMe')}
                />
                <span className="text-slate-400 text-xs font-sans">Remember me for 30 days</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple hover:to-brand-purple text-white font-extrabold text-sm rounded-2xl transition shadow-lg shadow-brand-purple/20 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Direct to registration */}
          <p className="text-slate-400 text-xs text-center mt-6 font-sans">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-purple font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
