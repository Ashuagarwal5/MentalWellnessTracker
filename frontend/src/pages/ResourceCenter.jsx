import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBook, FiPlay, FiSquare, FiCompass, FiAward, FiInfo } from 'react-icons/fi';
import api from '../api/api';

const ResourceCenter = () => {
  const { recommendations, fetchRecommendations } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Breathing timer states
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingType, setBreathingType] = useState('Box'); // Box or 4-7-8
  const [breathingPhase, setBreathingPhase] = useState('Ready'); // Inhale, Hold, Exhale, Hold Empty
  const [phaseSeconds, setPhaseSeconds] = useState(0);

  // Fetch admin resources and quotes on mount
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const [resRes, quotesRes] = await Promise.all([
          api.get('/recommendations'), // uses student dashboard recommendation resources
          api.get('/auth/profile'), // default profile load triggers stats
        ]);
        
        // We can fetch resources globally as well
        const globalRes = await api.get('/recommendations');
        if (globalRes.data.success) {
          setResources(globalRes.data.resources);
          // Let's add fallbacks if database is empty
          if (globalRes.data.resources.length === 0) {
            setResources(fallbackResources);
          }
        }
      } catch (err) {
        console.error('Error fetching wellness resources:', err);
        setResources(fallbackResources);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
    fetchRecommendations();
  }, []);

  // Breathing Cycle Logic
  useEffect(() => {
    let timer;
    if (breathingActive) {
      if (breathingType === 'Box') {
        // Box Breathing: Inhale 4s -> Hold 4s -> Exhale 4s -> Hold Empty 4s
        const phases = ['Inhale', 'Hold', 'Exhale', 'Hold Empty'];
        let phaseIdx = phases.indexOf(breathingPhase);
        if (phaseIdx === -1) {
          setBreathingPhase('Inhale');
          setPhaseSeconds(4);
          return;
        }

        timer = setInterval(() => {
          setPhaseSeconds((prev) => {
            if (prev <= 1) {
              const nextIdx = (phaseIdx + 1) % 4;
              setBreathingPhase(phases[nextIdx]);
              return 4; // all box phases are 4s
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        // 4-7-8 Breathing: Inhale 4s -> Hold 7s -> Exhale 8s
        if (breathingPhase === 'Ready' || breathingPhase === 'Hold Empty') {
          setBreathingPhase('Inhale');
          setPhaseSeconds(4);
          return;
        }

        timer = setInterval(() => {
          setPhaseSeconds((prev) => {
            if (prev <= 1) {
              if (breathingPhase === 'Inhale') {
                setBreathingPhase('Hold');
                return 7;
              } else if (breathingPhase === 'Hold') {
                setBreathingPhase('Exhale');
                return 8;
              } else {
                setBreathingPhase('Inhale');
                return 4;
              }
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else {
      setBreathingPhase('Ready');
      setPhaseSeconds(0);
    }

    return () => clearInterval(timer);
  }, [breathingActive, breathingPhase, breathingType]);

  const startBreathing = (type) => {
    setBreathingType(type);
    setBreathingActive(true);
    setBreathingPhase('Inhale');
    setPhaseSeconds(4);
  };

  const stopBreathing = () => {
    setBreathingActive(false);
  };

  // Fallbacks if backend doesn't connect/is empty
  const fallbackResources = [
    {
      title: 'Guided Box Breathing',
      category: 'Breathing',
      duration: '4 mins',
      content: 'Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Promotes deep focus and anxiety release.',
    },
    {
      title: 'Active Shoulder and Neck Stretch',
      category: 'Study Break',
      duration: '5 mins',
      content: 'Roll neck slowly (1 min). Shrug shoulders backwards, holding for 5s (2 mins). Lift arms up and stretch back (2 mins).',
    },
    {
      title: 'Avoid Mock Score Over-Analysis',
      category: 'Article',
      duration: '5 mins read',
      content: 'Mock scores are diagnostic indicators of gaps, not predictions of success. Spend 30 minutes correcting mistakes, then close the book.',
    },
    {
      title: 'Active Recall Retrieval Methods',
      category: 'Focus Tip',
      duration: 'Quick Read',
      content: 'Explain a topic out loud or write details from memory without checking your notes. Compare and fill details in red pen.',
    },
  ];

  // Map category colors
  const categoryStyles = {
    Breathing: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    'Study Break': 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    'Focus Tip': 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    Article: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
    Affirmation: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
  };

  // Determine expanding circle size based on breathing phase
  const getCircleScale = () => {
    if (!breathingActive) return 1.0;
    if (breathingPhase === 'Inhale') return 1.5;
    if (breathingPhase === 'Hold') return 1.5;
    if (breathingPhase === 'Exhale') return 1.0;
    if (breathingPhase === 'Hold Empty') return 0.9;
    return 1.0;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans">
          Wellness Resource Center 🧘
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Access breathing timers, study break guides, focus triggers, positive affirmations, and coping logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Breathing Guide Timer (cols 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6 text-center shadow-xl relative overflow-hidden">
            <h3 className="text-sm font-bold text-white tracking-wide text-left flex items-center space-x-2 font-sans border-b border-white/5 pb-3">
              <FiCompass className="text-brand-purple" />
              <span>Guided Breathing Space</span>
            </h3>

            {/* Visual breathing circle */}
            <div className="w-56 h-56 mx-auto flex items-center justify-center relative my-6">
              {/* Outer glowing pulsing background */}
              <AnimatePresence>
                {breathingActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: [0.1, 0.2, 0.1],
                      scale: getCircleScale() * 1.1,
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-brand-purple/20 rounded-full blur-xl"
                  />
                )}
              </AnimatePresence>

              {/* Central Expanding Circle */}
              <motion.div
                animate={{ scale: getCircleScale() }}
                transition={{
                  duration: breathingPhase === 'Inhale' ? 4 : breathingPhase === 'Exhale' ? (breathingType === 'Box' ? 4 : 8) : 0.5,
                  ease: 'easeInOut',
                }}
                className={`w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-2xl relative border ${
                  breathingActive
                    ? 'bg-gradient-to-tr from-brand-purple/20 to-brand-blue/30 border-brand-purple/40 glow-purple'
                    : 'bg-white/2 border-white/5'
                }`}
              >
                <div className="text-center font-sans">
                  {breathingActive ? (
                    <>
                      <span className="text-base font-bold text-white block uppercase tracking-wider animate-pulse">
                        {breathingPhase}
                      </span>
                      <span className="text-2xl font-extrabold text-brand-purple mt-0.5 block">
                        {phaseSeconds}s
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                      Ready
                    </span>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Breathing controls */}
            <div className="flex flex-col space-y-2 max-w-xs mx-auto">
              {!breathingActive ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => startBreathing('Box')}
                    className="px-4 py-3 bg-brand-purple/20 hover:bg-brand-purple/30 text-white font-bold text-xs rounded-xl border border-brand-purple/30 transition flex items-center justify-center space-x-1.5"
                  >
                    <FiPlay className="w-3.5 h-3.5" />
                    <span>Box (4-4-4)</span>
                  </button>
                  <button
                    onClick={() => startBreathing('478')}
                    className="px-4 py-3 bg-brand-blue/20 hover:bg-brand-blue/30 text-white font-bold text-xs rounded-xl border border-brand-blue/30 transition flex items-center justify-center space-x-1.5"
                  >
                    <FiPlay className="w-3.5 h-3.5" />
                    <span>4-7-8 Reset</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={stopBreathing}
                  className="w-full py-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-extrabold text-xs rounded-xl border border-rose-500/30 transition flex items-center justify-center space-x-1.5"
                >
                  <FiSquare className="w-3.5 h-3.5 fill-rose-300" />
                  <span>Stop Breathing Guide</span>
                </button>
              )}
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs mx-auto font-sans">
              * Box breathing helps calm nerves. 4-7-8 breathing is recommended for peak anxiety and sleep prep.
            </p>
          </div>
        </div>

        {/* Right: Articles and Resource Cards list (cols 7) */}
        <div className="lg:col-span-7 space-y-4 max-h-[75vh] overflow-y-auto pr-2">
          <h3 className="text-sm font-bold text-white tracking-wide flex items-center space-x-2 font-sans border-b border-white/5 pb-3">
            <FiBook className="text-brand-purple" />
            <span>Wellness Guides & Tips</span>
          </h3>

          {resources.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-panel p-5 rounded-2xl border border-white/5 space-y-2 hover:border-brand-purple/20 transition-all duration-200"
            >
              <div className="flex justify-between items-center">
                <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${categoryStyles[item.category] || 'bg-white/5 border-white/10 text-slate-400'}`}>
                  {item.category}
                </span>
                {item.duration && (
                  <span className="text-[10px] text-slate-500 font-sans">{item.duration}</span>
                )}
              </div>
              <h4 className="text-sm font-bold text-slate-200">{item.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">{item.content}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResourceCenter;
