import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { FiPlus, FiTrash2, FiSave, FiCalendar } from 'react-icons/fi';

const AddSchedule = () => {
  const navigate = useNavigate();
  
  // Determine default date: if currently after 8 PM, maybe default to tomorrow?
  // For simple flow, we always assume user intends schedule for current OR next available.
  // Let's create a user selector that defaults to Tomorrow.
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(tomorrowStr);
  const [tasks, setTasks] = useState([]);
  
  // Current task entry state
  const [currTitle, setCurrTitle] = useState('');
  const [currCategory, setCurrCategory] = useState('Coding');
  const [currTime, setCurrTime] = useState('09:00');
  const [currDuration, setCurrDuration] = useState('60');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const addTask = (e) => {
    e.preventDefault();
    if (!currTitle.trim()) return;

    const newTask = {
      id: Date.now(), // local temp id
      title: currTitle,
      category: currCategory,
      reminderTime: currTime,
      duration: Number(currDuration)
    };

    // Add & sort tasks by time automatically
    const updated = [...tasks, newTask].sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));
    setTasks(updated);
    setCurrTitle('');
  };

  const removeTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleSubmit = async () => {
    if (tasks.length === 0) return setError('Add at least one task first.');
    setSubmitting(true);
    setError('');

    try {
      await api.post('/schedules', {
        date: selectedDate,
        tasks: tasks.map(({id, ...t}) => t) // Strip internal react temp IDs
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save schedule. A schedule might already exist for this date.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Night Planner</h1>
        <p className="text-slate-400 mt-1">Establish clear intentions for your day ahead.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Builder Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-dark p-6 rounded-2xl border">
            <label className="block text-slate-300 font-medium mb-2 text-sm flex items-center gap-2">
              <FiCalendar className="text-indigo-400"/> Scheduling For
            </label>
            <input 
              type="date"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <form onSubmit={addTask} className="glass-dark p-6 rounded-2xl border space-y-4">
            <h3 className="font-bold text-white mb-2 border-b border-slate-800 pb-2">Add Task</h3>
            
            <div>
              <label className="block text-xs text-slate-500 uppercase font-bold mb-1">Topic/Task Name</label>
              <input 
                type="text"
                placeholder="e.g., RAG Architecture Revision"
                required
                value={currTitle}
                onChange={e => setCurrTitle(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 uppercase font-bold mb-1">Time</label>
                <input 
                  type="time"
                  required
                  value={currTime}
                  onChange={e => setCurrTime(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 uppercase font-bold mb-1">Duration (m)</label>
                <select 
                  value={currDuration}
                  onChange={e => setCurrDuration(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none"
                >
                  <option value="30">30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-500 uppercase font-bold mb-1">Category</label>
              <select 
                value={currCategory}
                onChange={e => setCurrCategory(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none"
              >
                <option>Coding</option>
                <option>Machine Learning</option>
                <option>Theory</option>
                <option>GenAI/RAG</option>
                <option>Language</option>
                <option>Other</option>
              </select>
            </div>

            <button type="submit" className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-500/10 transition-colors">
              <FiPlus /> Queue Task
            </button>
          </form>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Schedule Preview</h3>
            <span className="text-sm text-slate-500 font-medium">{tasks.length} items queued</span>
          </div>

          <div className="min-h-[350px] glass-dark border rounded-2xl p-6 flex flex-col relative">
            {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 text-red-300 rounded-xl text-sm">{error}</div>}
            
            <div className="flex-grow space-y-3 mb-6">
              {tasks.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 italic text-sm py-20">
                  Tasks added will appear in chronical order here.
                </div>
              ) : (
                <AnimatePresence>
                  {tasks.map((task) => (
                    <motion.div 
                      key={task.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex items-center justify-between bg-slate-800/40 border border-slate-800 p-3 rounded-xl hover:bg-slate-800/60 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-slate-900 px-2.5 py-1 rounded font-mono text-xs font-bold text-indigo-400">
                          {task.reminderTime}
                        </div>
                        <div>
                          <h4 className="text-white font-medium text-sm">{task.title}</h4>
                          <div className="text-xs text-slate-400">{task.duration}m • {task.category}</div>
                        </div>
                      </div>
                      <button onClick={() => removeTask(task.id)} className="text-slate-600 hover:text-red-400 p-2 transition-colors">
                        <FiTrash2 size={16}/>
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <button 
              disabled={tasks.length === 0 || submitting}
              onClick={handleSubmit}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.99]"
            >
              {submitting ? 'Saving...' : <><FiSave/> Finalize Schedule</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddSchedule;
