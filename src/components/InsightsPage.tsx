import React from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, Award, Flame, CalendarCheck, TrendingUp, CheckCircle, 
  Hourglass, AlertCircle, Quote, ThumbsUp, Clock
} from 'lucide-react';
import { InsightsData } from '../types';

interface InsightsPageProps {
  insights: InsightsData;
}

export default function InsightsPage({ insights }: InsightsPageProps) {
  // Find highest score day for visual highlight
  const maxScore = Math.max(...insights.weeklyMomentum.map(d => d.score), 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <span>AI Coach Insights</span>
          <span className="p-1.5 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-lg text-xs font-bold">
            Feature 11
          </span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Supportive diagnostic audits evaluating execution history, energy focus peak hours, and procrastination barriers.
        </p>
      </div>

      {/* EVENING ACCOUNTABILITY CARD (FEATURE 11) */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden border border-violet-500/20"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-white/20 text-white rounded-lg">
                <Award className="w-4 h-4" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-widest text-violet-100">
                Daily AI Accountability Review
              </span>
            </div>
            <h3 className="text-2xl font-bold">"You completed 4 of 5 actions today!"</h3>
            <p className="text-sm text-violet-100/90 leading-relaxed">
              Your overall momentum increased by <strong className="text-emerald-300">17%</strong>, reducing overall schedule pressure. Tomorrow's biggest priority is your <strong>DBMS assignment compare-and-contrast analysis</strong>. Let's sit down and nail Section 1 before lunch!
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 p-5 rounded-2xl flex flex-col items-center justify-center min-w-[150px] shrink-0 text-center backdrop-blur-sm">
            <span className="text-[10px] uppercase font-bold text-violet-200">Current Status</span>
            <span className="text-3xl font-black text-white mt-1">Clutch</span>
            <span className="text-[10px] text-emerald-300 font-bold mt-1.5 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              {insights.focusStreak} Day Streak
            </span>
          </div>
        </div>
      </motion.div>

      {/* METRIC CARD GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 glass-panel rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Prime Focus Window</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{insights.mostProductiveTime}</span>
          </div>
        </div>

        <div className="p-5 glass-panel rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
            <Hourglass className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Friction Point</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{insights.mostDelayedTaskType}</span>
          </div>
        </div>

        <div className="p-5 glass-panel rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">On-Time Deliveries</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{insights.deadlineSuccessRate}% Rate</span>
          </div>
        </div>

        <div className="p-5 glass-panel rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950/50 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Energy Sentiment</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{insights.motivationLevel}</span>
          </div>
        </div>

      </div>

      {/* DUAL ZONE: WEEKLY MOMENTUM CHART & PERSONAL ADVICE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Momentum bar graph */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <span>Weekly Momentum Score</span>
            </h3>
            <span className="text-xs text-slate-400">Target: 80+ Daily</span>
          </div>

          {/* Render the custom high-fidelity SVG/CSS graph */}
          <div className="pt-4 flex items-end justify-between h-64 gap-2 md:gap-4 px-2">
            {insights.weeklyMomentum.map((dayData, idx) => {
              const barHeight = `${(dayData.score / maxScore) * 100}%`;
              const isToday = idx === 1; // Highlight today (Tue)
              return (
                <div key={idx} className="flex-grow flex flex-col items-center group h-full justify-end">
                  
                  {/* Tooltip value */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded font-mono shadow">
                    {dayData.score}
                  </div>

                  {/* Gradient bar block */}
                  <div className="w-full max-w-[40px] bg-white/20 dark:bg-slate-800/40 rounded-t-xl overflow-hidden h-full flex items-end">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: barHeight }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className={`w-full rounded-t-xl bg-gradient-to-t ${
                        isToday 
                          ? 'from-indigo-600 via-indigo-500 to-sky-400' 
                          : 'from-slate-400 via-slate-400/80 to-slate-300 dark:from-slate-800 dark:to-slate-700'
                      }`}
                    />
                  </div>

                  <span className={`text-[10px] font-bold mt-3 uppercase tracking-wider ${
                    isToday ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'text-slate-400'
                  }`}>
                    {dayData.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Support Coach suggestions sidebar */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <Quote className="w-4 h-4 text-indigo-500" />
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Coach Suggestions
              </h3>
            </div>

            <div className="space-y-4">
              {insights.personalizedAdvice.map((advice, idx) => (
                <div 
                  key={idx} 
                  className="p-3 bg-indigo-50/40 dark:bg-indigo-950/15 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span>{advice}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-500" />
              <span>You're closer than you think!</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
