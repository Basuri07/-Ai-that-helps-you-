import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, RotateCcw, CheckSquare, FileText, Compass, 
  Clock, Sparkles, BookOpen, ExternalLink, RefreshCw, CheckCircle2,
  Copy, Check
} from 'lucide-react';
import { Task, SubTask } from '../types';

interface RescuePageProps {
  task: Task | null;
  onUpdateTaskProgress: (taskId: string, progress: number, subtasks: SubTask[]) => void;
  onTaskCompleted: (taskId: string) => void;
}

export default function RescuePage({ 
  task, 
  onUpdateTaskProgress,
  onTaskCompleted
}: RescuePageProps) {
  const [copied, setCopied] = useState(false);
  const [timerPlaying, setTimerPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes default
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [sandboxDoc, setSandboxDoc] = useState('');
  const [regenerating, setRegenerating] = useState(false);

  // Synchronize timer and sandbox whenever task changes
  useEffect(() => {
    if (task) {
      const minutes = task.focusTimerDuration || 25;
      setTimeLeft(minutes * 60);
      setInitialTime(minutes * 60);
      setTimerPlaying(false);
      
      // Load starter doc content
      const firstDoc = task.starterDocs?.[0]?.content || '';
      setSandboxDoc(firstDoc);
    }
  }, [task]);

  // Count down effect
  useEffect(() => {
    let interval: any = null;
    if (timerPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerPlaying) {
      setTimerPlaying(false);
      // Trigger completed
      if (task) {
        alert(`🎉 Awesome! You completed your Focus session for: ${task.title}! Your momentum is flying.`);
      }
    }
    return () => clearInterval(interval);
  }, [timerPlaying, timeLeft]);

  if (!task) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-800">
          <Sparkles className="w-8 h-8 text-violet-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Select an Action to Rescue</h2>
        <p className="text-xs text-slate-400">
          Go to the "Today" page or "Inbox" page, and click "Rescue & Start" on any priority item to deploy its outline resources here instantly.
        </p>
      </div>
    );
  }

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle subtask completion
  const handleToggleSubtask = (subId: string) => {
    if (!task.subtasks) return;
    
    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subId ? { ...s, completed: !s.completed } : s
    );

    // Calculate new progress based on subtasks weights (or count if weights aren't proportional)
    const completedWeight = updatedSubtasks
      .filter(s => s.completed)
      .reduce((sum, s) => sum + (s.impact || 25), 0);
    
    const finalProgress = Math.min(completedWeight, 100);

    onUpdateTaskProgress(task.id, finalProgress, updatedSubtasks);

    if (finalProgress >= 100) {
      onTaskCompleted(task.id);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(sandboxDoc);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerateRescue = async () => {
    setRegenerating(true);
    try {
      const res = await fetch("/api/gemini/rescue-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task })
      });
      const data = await res.json();
      if (data.success) {
        // Feed updated data in parent state
        onUpdateTaskProgress(task.id, task.progress, data.subtasks || task.subtasks);
        if (data.starterDocs?.[0]?.content) {
          setSandboxDoc(data.starterDocs[0].content);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      
      {/* Header with Title and Quick summary */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-[10px] font-bold rounded uppercase tracking-wider">
              Emergency Rescue Mode
            </span>
            <span className="p-1 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-lg text-[10px] font-bold">
              Feature 8 & 9
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
            Rescuing: {task.title}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Everything you need to finish is pre-cooked. Block out the world, focus on subtask 1, and let's submit early.
          </p>
        </div>

        <button
          onClick={handleRegenerateRescue}
          disabled={regenerating}
          className="px-4 py-2 bg-white/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-white/40 dark:border-white/10 shadow-sm hover:bg-white/80 transition-all flex items-center gap-1.5 backdrop-blur-sm"
        >
          {regenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />}
          <span>Re-cook Rescue Kit</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Hand: Interactive Checklist & Focus Timer (Pomodoro style) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* POMODORO CHRONO */}
          <div className="bg-slate-950/80 backdrop-blur-xl text-white rounded-3xl p-6 shadow-xl border border-white/10 text-center relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600/20 rounded-full blur-2xl"></div>
            
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
              Active Focus Arena
            </span>

            {/* Large countdown clock */}
            <div className="my-6">
              <span className="text-5xl md:text-6xl font-black tracking-tight font-mono text-emerald-400 drop-shadow">
                {formatTime(timeLeft)}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Estimated task remaining: <strong>{task.duration} mins</strong>
              </p>
            </div>

            {/* Timer controls */}
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={() => setTimerPlaying(!timerPlaying)}
                className={`p-3.5 rounded-full shadow-lg transition-all flex items-center justify-center ${
                  timerPlaying 
                    ? 'bg-amber-500 hover:bg-amber-600' 
                    : 'bg-emerald-500 hover:bg-emerald-600'
                }`}
              >
                {timerPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white fill-white ml-0.5" />}
              </button>

              <button
                onClick={() => {
                  setTimerPlaying(false);
                  setTimeLeft(initialTime);
                }}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full border border-slate-700 transition-colors"
                title="Reset Focus Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* ProgressBar */}
            <div className="mt-6 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-300" 
                style={{ width: `${(timeLeft / initialTime) * 100}%` }}
              />
            </div>
          </div>

          {/* CHECKLIST (SUBTASKS) WITH DYNAMIC MOMENTUM INCREMENTS */}
          <div className="glass-panel rounded-3xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Actionable Checklist
              </h3>
              <p className="text-[11px] text-slate-400">
                Ticking items increases your dynamic momentum and confidence ratings.
              </p>
            </div>

            <div className="space-y-2.5">
              {task.subtasks?.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => handleToggleSubtask(sub.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    sub.completed
                      ? 'bg-slate-50/30 dark:bg-slate-950/20 border-white/20 dark:border-white/05 text-slate-400 opacity-70'
                      : 'bg-white/40 dark:bg-slate-900/40 border-white/40 dark:border-white/08 hover:border-indigo-400 text-slate-800 dark:text-slate-200 shadow-sm backdrop-blur-sm'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                    sub.completed ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'
                  }`}>
                    {sub.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <span className={`text-xs font-semibold block ${sub.completed ? 'line-through text-slate-400' : ''}`}>
                      {sub.title}
                    </span>
                    <span className="text-[10px] text-emerald-500 font-bold block mt-0.5">
                      {sub.completed ? '✓ Added +'+sub.impact+'% momentum' : 'Earn +'+sub.impact+'% momentum'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Momentum Overall Progress Track */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-400">Momentum Progress</span>
              <span className="text-emerald-500">{task.progress}%</span>
            </div>
          </div>

        </div>

        {/* Right Hand: Interactive Sandbox Starter Document and Study Timelines */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STARTER DOCUMENT SANDBOX */}
          <div className="glass-panel rounded-3xl p-6 shadow-sm space-y-4">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-500" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Starter Draft Sandbox
                </h3>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-[10px] font-bold rounded-xl flex items-center gap-1 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Template'}</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              An outline outline has been generated to kill the blank-page syndrome. View and edit the text outline draft directly.
            </p>

            <textarea
              value={sandboxDoc}
              onChange={(e) => setSandboxDoc(e.target.value)}
              className="w-full min-h-[300px] p-5 font-mono text-xs text-slate-800 dark:text-slate-200 glass-input rounded-2xl border border-white/45 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* SPRINT STUDY PLAN & RESOURCES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* STUDY PLAN */}
            <div className="glass-panel rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-indigo-500" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Sprint Execution Plan
                </h3>
              </div>

              <div className="space-y-3.5">
                {task.studyPlan?.map((item, idx) => (
                  <div key={idx} className="relative pl-6 border-l border-slate-100 dark:border-slate-800/80 pb-1.5 last:pb-0">
                    <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 bg-indigo-500 rounded-full" />
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.phase}</span>
                      <span className="text-[10px] text-slate-400 font-bold">{item.duration}m</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* RESEARCH RESOURCES */}
            <div className="glass-panel rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Frictionless Resources
                </h3>
              </div>

              <div className="space-y-3">
                {task.researchResources?.map((res, idx) => (
                  <a
                    key={idx}
                    href={res.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-white/20 dark:bg-slate-950/20 border border-white/30 dark:border-white/05 rounded-2xl block hover:border-indigo-400 hover:bg-white/40 dark:hover:bg-slate-900/40 transition-all group backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {res.title}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {res.description}
                    </p>
                  </a>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
