import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, Sparkles, CheckSquare, RefreshCw, Calendar, 
  HelpCircle, AlertTriangle, ArrowRight, Compass, ShieldAlert,
  PlayCircle
} from 'lucide-react';
import { Task, ScheduleEvent } from '../types';

interface PlanPageProps {
  tasks: Task[];
  scheduleEvents: ScheduleEvent[];
  onReplanSchedule: () => void;
  onToggleEvent: (id: string) => void;
}

export default function PlanPage({ 
  tasks, 
  scheduleEvents, 
  onReplanSchedule, 
  onToggleEvent 
}: PlanPageProps) {
  const [planning, setPlanning] = useState(false);
  const [selectedTaskForWhatIf, setSelectedTaskForWhatIf] = useState<string>(tasks[0]?.id || '');
  const [whatIfScenario, setWhatIfScenario] = useState('postpone');
  const [whatIfLoading, setWhatIfLoading] = useState(false);
  
  // What-If response container
  const [whatIfResult, setWhatIfResult] = useState<{
    currentProbability: number;
    projectedProbability: number;
    riskLevel: string;
    explanation: string;
    recommendation: string;
  } | null>(null);

  const handlePlanMyDay = () => {
    setPlanning(true);
    setTimeout(() => {
      onReplanSchedule();
      setPlanning(false);
    }, 1500);
  };

  const handleWhatIfSubmit = async () => {
    const task = tasks.find(t => t.id === selectedTaskForWhatIf);
    if (!task) return;

    setWhatIfLoading(true);
    setWhatIfResult(null);

    const scenarioText = whatIfScenario === 'postpone' 
      ? 'Postpone the task until tomorrow evening.'
      : whatIfScenario === 'skip_breaks'
      ? 'Skip all scheduled breaks to work continuously.'
      : 'Move task to morning peak hours (09:00 AM).';

    try {
      const res = await fetch("/api/gemini/what-if", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskTitle: task.title,
          scenario: scenarioText
        })
      });
      const data = await res.json();
      if (data.success) {
        setWhatIfResult(data);
      }
    } catch (e) {
      console.error("What If error:", e);
    } finally {
      setWhatIfLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Intelligent Planner</span>
            <span className="p-1.5 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-lg text-xs font-bold">
              Feature 3 & 4
            </span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Timeline scheduler with reverse-planning built from deadline limits backward to optimize deep-work allocation.
          </p>
        </div>

        <button
          onClick={handlePlanMyDay}
          disabled={planning}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-950/20 text-xs tracking-wider transition-all flex items-center justify-center gap-2"
        >
          {planning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>AI Optimizing Schedule...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
              <span>✨ Re-Plan My Day</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Timeline View Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-3xl p-6 shadow-sm">
            
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
                Today's Timeline Blocks
              </span>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Live schedule map
              </span>
            </div>

            {/* Vertical timeline line */}
            <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 space-y-6 py-2">
              
              <AnimatePresence mode="popLayout">
                {scheduleEvents.map((event) => (
                  <motion.div 
                    key={event.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="relative pl-6 group"
                  >
                    {/* Timeline node */}
                    <button 
                      onClick={() => onToggleEvent(event.id)}
                      className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 bg-white dark:bg-slate-900 transition-all ${
                        event.completed 
                          ? 'border-emerald-500 bg-emerald-500' 
                          : event.type === 'focus_session' 
                          ? 'border-indigo-600' 
                          : 'border-slate-300'
                      }`}
                    />

                    <div className={`p-4 rounded-2xl border transition-all ${
                      event.completed
                        ? 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-100 dark:border-slate-850/50 opacity-60'
                        : event.type === 'focus_session'
                        ? 'bg-indigo-50/40 dark:bg-indigo-950/15 border-indigo-100/50 dark:border-indigo-900/30 shadow-sm'
                        : event.type === 'break'
                        ? 'bg-emerald-50/30 dark:bg-emerald-950/10 border-emerald-100/50 dark:border-emerald-900/20'
                        : 'bg-white/30 dark:bg-slate-900/30 border-white/40 dark:border-white/10'
                    }`}>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-bold tracking-tight">
                          {event.startTime} – {event.endTime}
                        </span>
                        
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                          event.type === 'focus_session' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400' :
                          event.type === 'break' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' :
                          'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {event.type.replace('_', ' ')}
                        </span>
                      </div>

                      <h4 className={`font-bold text-sm mt-1.5 text-slate-800 dark:text-slate-100 ${event.completed ? 'line-through text-slate-400' : ''}`}>
                        {event.title}
                      </h4>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

          </div>
        </div>

        {/* WHAT IF SIMULATOR SIDEBAR (FEATURE 13) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-3xl p-6 shadow-sm space-y-6">
            
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-indigo-500" />
                <span>What-If Simulator</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Simulate the quantitative impact of planning adjustments before executing them.
              </p>
            </div>

            {/* Selector Fields */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Select Task</label>
                <select
                  value={selectedTaskForWhatIf}
                  onChange={(e) => setSelectedTaskForWhatIf(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/30 dark:border-white/10 bg-white/40 dark:bg-slate-950/45 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {tasks.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Select Scenario Choice</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    whatIfScenario === 'postpone' 
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20' 
                      : 'border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-950/30'
                  }`}>
                    <input 
                      type="radio" 
                      name="scenario" 
                      value="postpone" 
                      checked={whatIfScenario === 'postpone'} 
                      onChange={() => setWhatIfScenario('postpone')} 
                      className="accent-indigo-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Postpone until tomorrow</span>
                      <span className="text-[10px] text-slate-400">Delay start block, saving energy for tonight.</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    whatIfScenario === 'skip_breaks' 
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20' 
                      : 'border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-950/30'
                  }`}>
                    <input 
                      type="radio" 
                      name="scenario" 
                      value="skip_breaks" 
                      checked={whatIfScenario === 'skip_breaks'} 
                      onChange={() => setWhatIfScenario('skip_breaks')} 
                      className="accent-indigo-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Skip rest breaks</span>
                      <span className="text-[10px] text-slate-400">Squeeze timelines together to speed up delivery.</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    whatIfScenario === 'optimize_peak' 
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20' 
                      : 'border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-950/30'
                  }`}>
                    <input 
                      type="radio" 
                      name="scenario" 
                      value="optimize_peak" 
                      checked={whatIfScenario === 'optimize_peak'} 
                      onChange={() => setWhatIfScenario('optimize_peak')} 
                      className="accent-indigo-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Shift to peak focus hour</span>
                      <span className="text-[10px] text-slate-400">Move session to 09:30 AM tomorrow.</span>
                    </div>
                  </label>
                </div>
              </div>

              <button
                onClick={handleWhatIfSubmit}
                disabled={whatIfLoading || !selectedTaskForWhatIf}
                className="w-full py-2.5 bg-slate-900/80 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 backdrop-blur-sm"
              >
                {whatIfLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>AI Calculating Projections...</span>
                  </>
                ) : (
                  <span>Calculate Risk Probability</span>
                )}
              </button>
            </div>

            {/* WHAT IF RESULTS */}
            <AnimatePresence mode="wait">
              {whatIfResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-4 rounded-2xl border border-orange-200 dark:border-orange-900/50 bg-orange-50/40 dark:bg-orange-950/10 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Projected Probability</span>
                    <span className={`text-sm font-extrabold px-2 py-0.5 rounded ${
                      whatIfResult.projectedProbability < 50 ? 'text-red-700 bg-red-100 dark:bg-red-950/50 dark:text-red-400' : 'text-emerald-700 bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-400'
                    }`}>
                      {whatIfResult.projectedProbability}% Chance
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div className="p-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-slate-400 block uppercase text-[8px]">Current Odds</span>
                      <span className="text-slate-700 dark:text-slate-200">{whatIfResult.currentProbability}%</span>
                    </div>
                    <div className="p-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-slate-400 block uppercase text-[8px]">New Risk Level</span>
                      <span className={`font-bold ${
                        whatIfResult.riskLevel.toLowerCase() === 'high' ? 'text-orange-500' : 'text-emerald-500'
                      }`}>{whatIfResult.riskLevel}</span>
                    </div>
                  </div>

                  {/* Factual reasons list */}
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 space-y-1 bg-white/60 dark:bg-slate-950/40 p-2.5 rounded-xl">
                    <span className="font-bold text-slate-500 block uppercase text-[8px] mb-1">AI Confidence Audit:</span>
                    {whatIfResult.explanation.split('\n').map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>

                  {/* Recommendation banner */}
                  <div className="p-3.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold flex items-start gap-1.5 shadow-sm shadow-indigo-600/25">
                    <Sparkles className="w-4 h-4 shrink-0 text-indigo-200" />
                    <span>{whatIfResult.recommendation}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>

    </div>
  );
}
