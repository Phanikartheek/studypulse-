import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPause, FiX, FiRefreshCw, FiTarget } from 'react-icons/fi';

const FocusTimer = ({ task, onClose, onComplete }) => {
  // duration comes in minutes, convert to seconds
  const initialTime = task ? task.duration * 60 : 25 * 60;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // trigger local vibration/sound or complete callback here
      if (onComplete) onComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Format seconds to MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate circular progress percentage
  const percentage = ((initialTime - timeLeft) / initialTime) * 100;
  const circ = 2 * Math.PI * 90; // radius 90
  const strokeDashoffset = circ - (percentage / 100) * circ;

  // Update tab title dynamically for ultra-productivity UX
  useEffect(() => {
    if (isActive) {
      document.title = `[${formatTime(timeLeft)}] Active Focus`;
    } else {
      document.title = 'StudyPulse';
    }
    return () => { document.title = 'StudyPulse'; };
  }, [timeLeft, isActive]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-xl px-4"
    >
      <div className="glass-dark w-full max-w-lg rounded-3xl border border-indigo-500/30 p-8 relative flex flex-col items-center text-center overflow-hidden shadow-2xl shadow-indigo-500/10">
        {/* Background ambient glow */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full transition-colors duration-1000 filter blur-[120px] opacity-30 -z-10 ${
          isActive ? 'bg-indigo-500 animate-pulse' : 'bg-slate-700'
        }`}></div>

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
          <FiX size={20}/>
        </button>

        <div className="flex items-center gap-2 text-indigo-400 font-bold tracking-wider text-sm uppercase mb-2">
          <FiTarget /> Session In Progress
        </div>
        <h2 className="text-2xl font-bold text-white mb-8 px-4 line-clamp-1">
          {task?.title || 'General Focus Session'}
        </h2>

        {/* Animated Timer Ring */}
        <div className="relative w-64 h-64 flex items-center justify-center mb-10">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="128" cy="128" r="90" className="stroke-slate-800 fill-transparent" strokeWidth="8" />
            <motion.circle 
              cx="128" cy="128" r="90" 
              className="stroke-indigo-500 fill-transparent drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
              strokeWidth="8"
              strokeDasharray={circ}
              animate={{ strokeDashoffset }}
              transition={{ ease: "linear", duration: 0.5 }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-6xl font-mono font-black text-white tracking-tight">
              {formatTime(timeLeft)}
            </span>
            <span className="text-slate-400 font-medium text-sm mt-2">
              {isActive ? 'Concentrating...' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Control Panel */}
        <div className="flex items-center gap-6">
          <button 
            onClick={() => {
              setTimeLeft(initialTime);
              setIsActive(false);
            }}
            className="p-4 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
            title="Reset"
          >
            <FiRefreshCw size={20} />
          </button>

          <button 
            onClick={() => setIsActive(!isActive)}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/20 transform hover:scale-105 transition-all ${
              isActive ? 'bg-slate-700 text-white border border-slate-600' : 'bg-indigo-600 text-white'
            }`}
          >
            {isActive ? <FiPause size={36} /> : <FiPlay size={36} className="ml-1" />}
          </button>

          <button 
            onClick={() => {
                // Simulate quick complete for user convenience
                if (window.confirm('Finish session early?')) {
                    onComplete();
                }
            }}
            className="p-4 rounded-full bg-emerald-900/20 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
            title="Complete Now"
          >
            <FiTarget size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default FocusTimer;
