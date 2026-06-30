import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle, Clock, Percent, AlertTriangle, Play, HelpCircle, 
  ArrowRight, ShieldAlert, Sparkles, TrendingUp, RefreshCw, Zap
} from 'lucide-react';
import { Task, Forecast } from '../types';
import CuteBriefing from './CuteBriefing';
import { Theme } from '../themeConfig';

interface TodayPageProps {
  tasks: Task[];
  forecast: Forecast;
  onStartRescue: (task: Task) => void;
  onQuickCapture: () => void;
  onReplanSchedule: () => void;
  currentTheme: Theme;
}

export default function TodayPage({ 
  tasks, 
  forecast, 
  onStartRescue, 
  onQuickCapture, 
  onReplanSchedule,
  currentTheme
}: TodayPageProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [riskIgnored, setRiskIgnored] = useState(false);
  const [replanned, setReplanned] = useState(false);

  // Filter 3 highest priority uncompleted tasks
  const highPriorityTasks = tasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      const pMap = { critical: 4, high: 3, medium: 2, low: 1 };
      return pMap[b.priority] - pMap[a.priority];
    })
    .slice(0, 3);

  // Main high priority task
  const topTask = highPriorityTasks[0] || tasks[0];

  // Dynamic greeting based on current local time
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Calculate overall momentum (average of active task progress)
  const activeTasks = tasks.filter(t => !t.completed);
  const totalProgress = activeTasks.length > 0 
    ? Math.round(activeTasks.reduce((sum, t) => sum + t.progress, 0) / activeTasks.length)
    : 100;

  // Tomorrow looks busy risk simulation data
  const dbmsTask = tasks.find(t => t.title.toLowerCase().includes('dbms')) || tasks[0];
  const initialRiskChance = replanned ? 24 : 82;

  const handleReplan = () => {
    setReplanned(true);
    onReplanSchedule();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      
      {/* Top Greeting and Stats bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>{getGreeting()}, Explorer</span>
            <span className="animate-bounce">👋</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            "Don't Remember More. Finish More." Here is your active execution map.
          </p>
        </div>
        
        {/* Quick capture triggers */}
        <div className="flex items-center gap-3">
          <button
            onClick={onQuickCapture}
            className="px-4 py-2 bg-white/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-white/40 dark:border-white/10 shadow-sm hover:bg-white/80 transition-all flex items-center gap-1.5 backdrop-blur-sm"
          >
            <Zap className="w-3.5 h-3.5 text-indigo-500" />
            <span>Quick Capture</span>
          </button>
          
          <button
            onClick={handleReplan}
            className={`px-4 py-2 text-xs font-bold rounded-xl shadow-sm border transition-all duration-300 flex items-center gap-1.5 ${
              replanned 
                ? 'bg-emerald-100/80 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900 backdrop-blur-sm'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700 shadow-md shadow-indigo-600/20'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${replanned ? 'rotate-180' : 'animate-spin-slow'}`} />
            <span>{replanned ? 'Schedule Optimised' : 'Plan My Day'}</span>
          </button>
        </div>
      </div>

      {/* CLUTCHY ADORABLE BRIEFING */}
      <CuteBriefing tasks={tasks} currentTheme={currentTheme} />

      {/* ROW 1: TODAY'S FOCUS AND SMART FORECAST */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Today's Mission & Highlighted Priority (Bento style) */}
        {topTask ? (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-8 bg-slate-950/75 backdrop-blur-xl text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between border border-white/10"
          >
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-sky-500/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="px-3 py-1 bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold rounded-full uppercase tracking-wider">
                  Today's Mission
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Effort: {topTask.duration} mins
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                {topTask.title}
              </h2>
              <p className="text-slate-300 text-sm max-w-xl mb-4 line-clamp-2">
                {topTask.description || "No description loaded. Tap Start Now to automatically extract materials, timeline steps, and reference resources."}
              </p>

              {/* Confidence risk badge */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="bg-slate-900/60 border border-white/10 backdrop-blur-sm px-3 py-1.5 rounded-xl flex items-center gap-2">
                  <span className="text-xs text-slate-400">Risk Score:</span>
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                    topTask.riskScore > 75 ? 'text-red-400 bg-red-950/50' : 
                    topTask.riskScore > 50 ? 'text-orange-400 bg-orange-950/50' : 'text-emerald-400 bg-emerald-950/50'
                  }`}>
                    {topTask.riskScore}%
                  </span>
                </div>
                
                {topTask.whyThisRecommendation && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{topTask.whyThisRecommendation}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" fill="transparent" />
                    <circle cx="24" cy="24" r="20" stroke="#7AE582" strokeWidth="3.5" fill="transparent"
                      strokeDasharray={125.6} strokeDashoffset={125.6 - (125.6 * topTask.progress) / 100} />
                  </svg>
                  <span className="absolute text-xs font-bold text-emerald-400">{topTask.progress}%</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Momentum Track</h4>
                  <p className="text-xs text-slate-300">Unlock Rescue modules by starting</p>
                </div>
              </div>

              <button
                onClick={() => onStartRescue(topTask)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-700 hover:to-sky-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-indigo-950/30 transition-all duration-200 flex items-center justify-center gap-2 group self-end sm:self-auto"
              >
                <span>Rescue and Start</span>
                <Play className="w-4 h-4 fill-white group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="lg:col-span-8 glass-panel rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
            <CheckCircle className="w-12 h-12 text-emerald-500 mb-3" />
            <h3 className="font-bold text-lg">Inbox Clean & Cleared</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">No tasks pending! Drag screenshots or outlines in the inbox to spawn new actions.</p>
          </div>
        )}

        {/* Smart Day Forecast (Feature 13 component) */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                AI Forecast
              </h3>
              <span className="px-2 py-0.5 bg-sky-100/70 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 text-[10px] font-bold rounded-full">
                Live Sync
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500">Focus Potential</span>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{forecast.focusScore}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${forecast.focusScore}%` }}></div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white/30 dark:bg-slate-950/30 rounded-2xl border border-white/40 dark:border-white/05">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Stress Level</span>
                  <span className="text-xs font-bold text-orange-500">{forecast.stressLevel}</span>
                </div>
                <div className="p-3 bg-white/30 dark:bg-slate-950/30 rounded-2xl border border-white/40 dark:border-white/05">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Free Buffer</span>
                  <span className="text-xs font-bold text-emerald-500">{forecast.freeTimeHours} hours</span>
                </div>
              </div>

              <div className="mt-2 space-y-1 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 rounded-2xl border border-indigo-100/40 dark:border-indigo-950/10">
                <span className="text-[10px] text-indigo-500 uppercase font-bold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Deep work recommendation
                </span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {forecast.deepWorkSession}
                </p>
                <p className="text-[10px] text-slate-500">
                  Break suggested: {forecast.recommendedBreak}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 mt-4 flex justify-between items-center text-xs">
            <span className="text-slate-400">Workload Balance:</span>
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
              {tasks.length > 5 ? '🔥 Overloaded (Shelve recommended)' : tasks.length > 3 ? '⚡ Busy' : '🟢 Balanced'}
            </span>
          </div>
        </div>
      </div>

      {/* ROW 2: PREDICTIVE DANGER RISK CARD (FEATURE 13) */}
      {!riskIgnored && dbmsTask && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="bg-amber-50/60 dark:bg-amber-950/15 backdrop-blur-md border border-amber-200/50 dark:border-amber-950/30 rounded-3xl p-6 md:p-8 relative shadow-sm"
        >
          <div className="absolute top-4 right-4 text-orange-400 animate-pulse">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2 mb-4">
            <span className="p-1.5 bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-orange-700 dark:text-orange-400">
              Tomorrow's Risk Forecast
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                ⚠️ Tomorrow Looks Busy
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                You have critical constraints tomorrow: <strong className="text-slate-800 dark:text-slate-200">DBMS Assignment</strong> due in 18 hours, and <strong className="text-slate-800 dark:text-slate-200">Club Presentation</strong> tomorrow 3:00 PM.
              </p>

              <div className="p-4 bg-white/70 dark:bg-slate-950/60 rounded-2xl border border-orange-100 dark:border-orange-950/60 mt-2">
                <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
                  <strong>AI Predictive Warning:</strong> Based on your typical evening productivity patterns and calendar slots, there is an <span className="text-orange-600 font-bold">{initialRiskChance}% chance</span> your DBMS homework won't make the deadline.
                </p>
                <div className="mt-3 flex items-start gap-1.5 text-xs text-slate-500">
                  <span className="text-emerald-500 font-bold">✨ Solution:</span>
                  <span>Finish Section 1 tonight. Effort: <strong>40 mins</strong>. Doing this now reduces late risk from <strong>{initialRiskChance}% to 24%</strong>.</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col gap-2.5">
              <button
                onClick={() => onStartRescue(dbmsTask)}
                className="w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md text-xs tracking-wide transition-all"
              >
                Start Section 1 Now
              </button>
              
              <button
                onClick={handleReplan}
                className="w-full px-4 py-3 bg-white/40 hover:bg-white/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 font-bold border border-white/50 dark:border-white/10 rounded-xl text-xs transition-all backdrop-blur-sm"
              >
                {replanned ? 'Schedule Recalculated' : '✨ Replan My Evening'}
              </button>

              <button
                onClick={() => setRiskIgnored(true)}
                className="text-center text-xs text-slate-400 hover:text-slate-500 py-1"
              >
                Dismiss Warning
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-orange-200/50 dark:border-orange-900/30 flex justify-between items-center text-[11px] text-slate-500">
            <button 
              onClick={() => setShowExplanation(!showExplanation)}
              className="hover:underline flex items-center gap-1 text-orange-700 dark:text-orange-400 font-bold"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Why this prediction?</span>
            </button>
            <span>Confidence: High (93%)</span>
          </div>

          {showExplanation && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 p-4 bg-slate-900 text-slate-200 text-xs rounded-2xl border border-slate-800 space-y-1.5"
            >
              <p className="font-semibold text-slate-300">Confidence Parameters:</p>
              <p>✓ DBMS lab parameters require complex query execution (approx. 5 hours of total development).</p>
              <p>✓ You have exactly 3.5 unscheduled free hours remaining before the portal closes.</p>
              <p>✓ Your historic pacing on Academics averages 15% slower when starting after midnight.</p>
              <p>✓ Club Presentation rehearsal from 3:00 - 4:30 PM overlaps critical submission windows.</p>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* ROW 3: TOP TASKS / THREE HIGHEST PRIORITIES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Today's Crucial Runway (Top 3)
          </h3>
          <span className="text-xs text-violet-500 font-bold hover:underline cursor-pointer" onClick={onQuickCapture}>
            Add Task +
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highPriorityTasks.map((t) => (
            <div 
              key={t.id}
              className="p-5 glass-panel rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group relative"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${
                    t.priority === 'critical' ? 'bg-red-100/70 text-red-700 dark:bg-red-950/40 dark:text-red-400' :
                    t.priority === 'high' ? 'bg-orange-100/70 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400' :
                    'bg-sky-100/70 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400'
                  }`}>
                    {t.priority}
                  </span>
                  
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    t.riskScore > 75 ? 'bg-red-500 animate-pulse' :
                    t.riskScore > 50 ? 'bg-orange-400' : 'bg-emerald-500'
                  }`} title="Deadline Danger" />
                </div>

                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {t.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {t.description || "Active AI context mapping in progress."}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {t.duration}m
                </span>
                <button
                  onClick={() => onStartRescue(t)}
                  className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-0.5 hover:underline"
                >
                  <span>Launch Rescue</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
