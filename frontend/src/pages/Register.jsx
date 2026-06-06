import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiBookOpen, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';

const EXAMS = [
  'NEET',
  'JEE',
  'CUET',
  'CAT',
  'GATE',
  'UPSC',
  'SSC',
  'Banking Exams',
  'Board Examinations',
  'University Entrance Exams',
  'Other',
];

const Register = () => {
  const { register: authRegister, user, loading, error: authError } = useContext(AuthContext);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [formError, setFormError] = useState(null);
  const navigate = useNavigate();

  // Redirect if already logged in
  if (user) {
    return <Navigate to="/" replace />;
  }

  const password = watch('password');

  const onSubmit = async (data) => {
    setFormError(null);
    if (data.password !== data.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }
    try {
      await authRegister(data.fullName, data.email, data.password, data.examType);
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
        className="w-full max-w-lg my-8"
      >
        {/* Branding Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-xl shadow-brand-purple/20 mb-3">
            <span className="text-2xl">🧘</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">
            Start with Mind<span className="text-brand-purple">Flow</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            Join thousands of students monitoring their mindfulness and exams balance
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/5 glow-purple">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Error Message */}
            {(formError || authError) && (
              <div className="flex items-center space-x-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm font-sans">
                <FiAlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError || authError}</span>
              </div>
            )}

            {/* Grid Layout for name/email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiUser className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Aditya Sharma"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                      errors.fullName ? 'border-rose-500/50 focus:border-rose-500' : ''
                    }`}
                    {...register('fullName', { required: 'Name is required' })}
                  />
                </div>
                {errors.fullName && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans">
                    {errors.fullName.message}
                  </span>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiMail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="aditya@student.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                      errors.email ? 'border-rose-500/50 focus:border-rose-500' : ''
                    }`}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                        message: 'Invalid email address',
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
            </div>

            {/* Exam Type Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans">
                Target Academic Exam
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <FiBookOpen className="w-4 h-4" />
                </span>
                <select
                  className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-slate-200 glass-input font-sans text-sm appearance-none ${
                    errors.examType ? 'border-rose-500/50 focus:border-rose-500' : ''
                  }`}
                  {...register('examType', { required: 'Please specify your exam type' })}
                >
                  <option value="" className="bg-brand-dark text-slate-400">
                    Select your target exam...
                  </option>
                  {EXAMS.map((exam) => (
                    <option key={exam} value={exam} className="bg-brand-dark text-slate-200">
                      {exam}
                    </option>
                  ))}
                </select>
                {/* Arrow helper */}
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {errors.examType && (
                <span className="text-rose-400 text-xs mt-1 block font-sans">
                  {errors.examType.message}
                </span>
              )}
            </div>

            {/* Passwords grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiLock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                      errors.password ? 'border-rose-500/50 focus:border-rose-500' : ''
                    }`}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Must be at least 6 characters' },
                      validate: {
                        hasNumber: (v) => /\d/.test(v) || 'Must contain at least 1 number',
                        hasUpper: (v) => /[A-Z]/.test(v) || 'Must contain at least 1 uppercase letter',
                      },
                    })}
                  />
                </div>
                {errors.password && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-sans">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiLock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-slate-200 glass-input font-sans text-sm ${
                      errors.confirmPassword ? 'border-rose-500/50 focus:border-rose-500' : ''
                    }`}
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) => value === password || 'Passwords do not match',
                    })}
                  />
                </div>
                {errors.confirmPassword && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple hover:to-brand-purple text-white font-extrabold text-sm rounded-2xl transition shadow-lg shadow-brand-purple/20 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          </form>

          {/* Account check */}
          <p className="text-slate-400 text-xs text-center mt-6 font-sans">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-purple font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
