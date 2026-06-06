import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiSmile, FiVolumeX, FiInfo, FiActivity, FiZap, FiTarget } from 'react-icons/fi';

const MOODS = [
  { label: 'Happy', emoji: '😊', desc: 'Positive, motivated' },
  { label: 'Calm', emoji: '😌', desc: 'At peace, relaxed' },
  { label: 'Neutral', emoji: '😐', desc: 'Balanced, standard' },
  { label: 'Sad', emoji: '😔', desc: 'Low energy, down' },
  { label: 'Anxious', emoji: '😰', desc: 'Worried, jittery' },
  { label: 'Stressed', emoji: '😣', desc: 'Pressured, overwhelmed' },
  { label: 'Burned Out', emoji: '😫', desc: 'Exhausted, depleted' },
];

const TRIGGERS = [
  'Exam Pressure',
  'Low Mock Scores',
  'Family Expectations',
  'Social Media',
  'Peer Comparison',
  'Lack of Sleep',
  'Time Management',
  'Result Anxiety',
  'Academic Backlogs',
];

const MoodLog = () => {
  const { logMood } = useContext(AppContext);
  const { refreshStats } = useContext(AuthContext);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedTriggers, setSelectedTriggers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      stressLevel: 5,
      energyLevel: 5,
      sleepHours: 7,
      studyHours: 8,
      waterIntake: 2.0,
      notes: '',
    },
  });

  const watchStress = watch('stressLevel');
  const watchEnergy = watch('energyLevel');
  const watchSleep = watch('sleepHours');
  const watchStudy = watch('studyHours');
  const watchWater = watch('waterIntake');
  const navigate = useNavigate();

  const handleMoodSelect = (moodLabel) => {
    setSelectedMood(moodLabel);
    setValue('mood', moodLabel, { shouldValidate: true });
  };

  const handleTriggerToggle = (trigger) => {
    let updated;
    if (selectedTriggers.includes(trigger)) {
      updated = selectedTriggers.filter((t) => t !== trigger);
    } else {
      updated = [...selectedTriggers, trigger];
    }
    setSelectedTriggers(updated);
    setValue('triggers', updated);
  };

  const onSubmit = async (data) => {
    if (!selectedMood) {
      setError('Please select a mood that represents your state');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload = {
        ...data,
        mood: selectedMood,
        triggers: selectedTriggers,
      };
      await logMood(payload);
      await refreshStats();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to submit mood log');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
          How are you feeling today? 📝
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Log your metrics to check your wellness score and check for burnout warning indicators.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <div className="flex items-center space-x-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm font-sans">
            <FiInfo className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Emoji Mood Picker */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans">
            1. Select Your Current Mood
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {MOODS.map((m) => {
              const active = selectedMood === m.label;
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => handleMoodSelect(m.label)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition duration-200 select-none ${
                    active
                      ? 'bg-brand-purple/20 border-brand-purple text-white scale-105'
                      : 'bg-white/2 border-white/5 hover:bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                  title={m.desc}
                >
                  <span className="text-3xl mb-1.5">{m.emoji}</span>
                  <span className="text-[10px] font-bold tracking-tight text-center">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Numeric Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Stress Level */}
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans flex items-center space-x-1">
                <FiActivity className="text-rose-400" />
                <span>Stress Level</span>
              </label>
              <span className="text-sm font-extrabold text-white">{watchStress}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              className="w-full accent-brand-purple bg-slate-800 h-1 rounded-lg cursor-pointer"
              {...register('stressLevel')}
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-semibold font-sans">
              <span>Very Relaxed</span>
              <span>Extreme Stress</span>
            </div>
          </div>

          {/* Energy Level */}
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans flex items-center space-x-1">
                <FiZap className="text-amber-400" />
                <span>Energy Level</span>
              </label>
              <span className="text-sm font-extrabold text-white">{watchEnergy}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              className="w-full accent-brand-purple bg-slate-800 h-1 rounded-lg cursor-pointer"
              {...register('energyLevel')}
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-semibold font-sans">
              <span>Depleted / Exhausted</span>
              <span>Fully Energized</span>
            </div>
          </div>
        </div>

        {/* 3. Numerical Metrics */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans">
            2. Daily Quantities
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Sleep hours */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-slate-400 font-sans">Sleep Hours</label>
                <span className="text-xs font-bold text-white">{watchSleep} hrs</span>
              </div>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-sm rounded-xl"
                {...register('sleepHours', {
                  required: true,
                  min: 0,
                  max: 24,
                })}
              />
            </div>

            {/* Study hours */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-slate-400 font-sans">Study Hours</label>
                <span className="text-xs font-bold text-white">{watchStudy} hrs</span>
              </div>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-sm rounded-xl"
                {...register('studyHours', {
                  required: true,
                  min: 0,
                  max: 24,
                })}
              />
            </div>

            {/* Water intake */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-slate-400 font-sans">Water Intake (Liters)</label>
                <span className="text-xs font-bold text-white">{watchWater} L</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                className="w-full px-3 py-2 text-slate-200 glass-input font-sans text-sm rounded-xl"
                {...register('waterIntake', {
                  required: true,
                  min: 0,
                })}
              />
            </div>
          </div>
        </div>

        {/* 4. Triggers Checklist */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider font-sans flex items-center space-x-1">
            <FiTarget className="text-brand-purple" />
            <span>3. Identify Academic Stress Triggers (Optional)</span>
          </label>
          <div className="flex flex-wrap gap-2.5">
            {TRIGGERS.map((trigger) => {
              const selected = selectedTriggers.includes(trigger);
              return (
                <button
                  key={trigger}
                  type="button"
                  onClick={() => handleTriggerToggle(trigger)}
                  className={`px-3 py-1.5 rounded-full border text-xs font-medium transition duration-150 ${
                    selected
                      ? 'bg-brand-purple/10 border-brand-purple text-white shadow-sm'
                      : 'bg-white/2 border-white/5 text-slate-400 hover:text-slate-300 hover:bg-white/4'
                  }`}
                >
                  {trigger}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Notes */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-3">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-sans">
            4. Personal Notes (Optional)
          </label>
          <textarea
            placeholder="Add brief details about your study day, how you managed mock scores or if you have any academic backlogs..."
            className="w-full min-h-[100px] p-4 text-slate-200 glass-input font-sans text-sm rounded-2xl"
            {...register('notes')}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-brand-purple to-brand-blue hover:from-brand-purple hover:to-brand-purple text-white font-extrabold text-sm rounded-2xl transition shadow-lg shadow-brand-purple/20 flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              <span>Submitting log...</span>
            </>
          ) : (
            <span>Submit Daily Wellness Log</span>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default MoodLog;
