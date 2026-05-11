import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiCheckCircle, FiSkipForward, FiClock, FiTrendingUp, FiTarget, FiPlayCircle } from 'react-icons/fi';
import FocusTimer from '../components/FocusTimer';
import ContributionHeatmap from '../components/ContributionHeatmap';

const Dashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeSession, setActiveSession] = useState(null);

  // Fetch Today's schedule
  const { data, isLoading } = useQuery({
    queryKey: ['todaySchedule'],
    queryFn: async () => {
      const response = await api.get('/schedules/today');
      return response.data.data;
    }
  });

  // Mutation to update task status
  const mutation = useMutation({
    mutationFn: ({ scheduleId, taskId, status }) => {
      return api.patch(`/schedules/${scheduleId}/tasks/${taskId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todaySchedule'] });
    }
  });

  const calculateStats = (tasks) => {
    if (!tasks || tasks.length === 0) return { pct: 0, completed: 0 };
    const completed = tasks.filter(t => t.status === 'Completed').length;
    return {
      pct: Math.round((completed / tasks.length) * 100),
      completed
    };
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-indigo-400">Loading dashboard...</div></div>;
  }

  const stats = calculateStats(data?.tasks);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
      
      {/* Top Header Section */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">
            Hello, {user?.name} <span className="wave">👋</span>
          </h1>
          <p className="text-slate-400">Track your study pulse today.</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="glass-dark px-5 py-3 rounded-2xl border flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500 text-xl">🔥</div>
            <div>
              <div className="text-2xl font-bold text-white leading-none">{user?.streak || 0}</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Day Streak</div>
            </div>
          </div>
          <div className="glass-dark px-5 py-3 rounded-2xl border flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xl"><FiTrendingUp/></div>
            <div>
              <div className="text-2xl font-bold text-white leading-none">{(user?.totalStudyHours || 0).toFixed(1)}</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Hours</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Progress and Overview */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-dark p-6 rounded-3xl border border-slate-800 text-center flex flex-col items-center justify-center h-72 relative overflow-hidden">
            {/* Circular progress display */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" className="stroke-slate-800 fill-transparent" strokeWidth="10" />
                <motion.circle 
                  cx="80" cy="80" r="70" 
                  className="stroke-indigo-500 fill-transparent" 
                  strokeWidth="10"
                  strokeDasharray={440}
                  initial={{ strokeDashoffset: 440 }}
                  animate={{ strokeDashoffset: 440 - (440 * (stats.pct / 100)) }}
                  transition={{ duration: 1 }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-extrabold text-white">{stats.pct}%</span>
                <span className="text-xs text-slate-400 uppercase">Done</span>
              </div>
            </div>
            <h3 className="mt-4 font-semibold text-lg">Today's Progress</h3>
          </div>
          
          {/* Dynamic Map Visualization */}
          <ContributionHeatmap />
        </div>

        {/* Right Column: Task Timeline */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiClock className="text-indigo-400" /> Today's Timeline
            </h2>
            {!data && (
              <a href="/add-schedule" className="text-sm bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-white font-medium shadow-lg shadow-indigo-500/20 transition-colors">
                Plan Tomorrow
              </a>
            )}
          </div>

          {!data ? (
            <div className="glass-dark p-8 rounded-3xl border border-dashed border-slate-700 text-center flex flex-col items-center py-16">
              <div className="w-16 h-16 bg-slate-800 rounded-full mb-4 flex items-center justify-center text-2xl text-slate-500">📭</div>
              <h3 className="text-xl font-semibold text-white mb-2">No schedule for today</h3>
              <p className="text-slate-400 mb-6 max-w-xs">Start building consistency by planning your day the night before.</p>
              <a href="/add-schedule" className="px-6 py-3 bg-white text-slate-900 font-bold rounded-xl hover:scale-105 transition-transform">
                Create Schedule
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {data.tasks.map((task, index) => (
                  <motion.div 
                    key={task._id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`glass-dark p-5 rounded-2xl border flex items-center justify-between group relative overflow-hidden transition-all ${
                      task.status === 'Completed' ? 'opacity-60 border-emerald-500/30 bg-emerald-500/5' : 'hover:border-indigo-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`font-mono font-bold text-sm px-3 py-1.5 rounded-lg ${
                        task.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {task.reminderTime}
                      </div>
                      <div>
                        <h4 className={`font-semibold text-lg transition-all ${task.status === 'Completed' ? 'line-through text-slate-500' : 'text-white'}`}>
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs px-2 py-0.5 bg-slate-800 rounded text-indigo-400 font-medium">{task.category}</span>
                          <span className="text-xs text-slate-500">• {task.duration} mins</span>
                        </div>
                      </div>
                    </div>

                    {task.status === 'Pending' ? (
                      <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setActiveSession({ scheduleId: data._id, ...task })}
                          className="p-2.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold px-3"
                          title="Start Focus Session"
                        >
                          <FiPlayCircle size={16}/> FOCUS
                        </button>
                        <div className="h-6 w-[1px] bg-slate-700 mx-1"></div>
                        <button 
                          onClick={() => mutation.mutate({ scheduleId: data._id, taskId: task._id, status: 'Completed' })}
                          className="p-2.5 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-xl transition-all"
                          title="Mark as Done"
                        >
                          <FiCheckCircle size={18}/>
                        </button>
                        <button 
                          onClick={() => mutation.mutate({ scheduleId: data._id, taskId: task._id, status: 'Skipped' })}
                          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl transition-all"
                          title="Skip"
                        >
                          <FiSkipForward size={18}/>
                        </button>
                      </div>
                    ) : (
                       <span className={`text-sm font-bold flex items-center gap-1 ${
                         task.status === 'Completed' ? 'text-emerald-500' : 'text-slate-500'
                       }`}>
                         {task.status === 'Completed' && <FiCheckCircle/>} {task.status}
                       </span>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {activeSession && (
          <FocusTimer 
            task={activeSession} 
            onClose={() => setActiveSession(null)} 
            onComplete={() => {
              mutation.mutate({ 
                scheduleId: activeSession.scheduleId, 
                taskId: activeSession._id, 
                status: 'Completed' 
              });
              setActiveSession(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
