import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Inbox, HelpCircle, AlertTriangle, Play,
  TrendingUp, Sparkles, Sun, Moon, LogOut, CheckCircle,
  Menu, X
} from 'lucide-react';

import { Task, ScheduleEvent, Forecast, InsightsData, SubTask } from './types';
import LoginScreen from './components/LoginScreen';
import TodayPage from './components/TodayPage';
import InboxPage from './components/InboxPage';
import PlanPage from './components/PlanPage';
import RescuePage from './components/RescuePage';
import InsightsPage from './components/InsightsPage';
import FloatingAssistant from './components/FloatingAssistant';
import Confetti from './components/Confetti';
import DemoController from './components/DemoController';
import ThemeSelector from './components/ThemeSelector';
import { Theme, getThemeById } from './themeConfig';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

// INITIAL DATASETS FOR DEMO SUCCESS
const INITIAL_TASKS: Task[] = [
  {
    id: "t_dbms",
    title: "📚 DBMS Comparative Analysis Assignment",
    description: "Compare indexing mechanisms (B-Trees, Hash indices) across PostgreSQL and MySQL. Benchmark query execution paths and output a formatted benchmarking report comparing pre and post indexed performance.",
    deadline: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(), // due in 18 hours
    priority: "critical",
    duration: 90,
    category: "Academics",
    tags: ["Database", "SQL"],
    completed: false,
    progress: 15,
    riskScore: 82,
    whyThisRecommendation: "Closest deadline and carries a 15% grade contribution.",
    predictionExplanation: "There is an 82% probability that your DBMS assignment may not be completed on time due to conflicting meeting blocks and low evening focus slots tomorrow.",
    subtasks: [
      { id: "s_dbms_1", title: "Open comparative indexing handbook", completed: true, impact: 15 },
      { id: "s_dbms_2", title: "Establish local benchmarking schemas", completed: false, impact: 35 },
      { id: "s_dbms_3", title: "Record EXPLAIN ANALYZE performance query statistics", completed: false, impact: 35 },
      { id: "s_dbms_4", title: "Synthesize comparative report", completed: false, impact: 15 }
    ],
    starterDocs: [
      { 
        title: "DBMS Indexing Report Template", 
        content: "# Comparative Indexing Benchmarking Report\n\n**Author:** Guest Developer  \n**Course:** CS304 Database Management Systems\n\n## 1. Objective\nMeasure query response time before and after indexing.\n\n## 2. Tested Schema\n`CREATE TABLE benchmark_users (id SERIAL, email VARCHAR(255), created_at TIMESTAMP);`\n\n## 3. Comparative Benchmarks\n- PostgreSQL B-Tree search time: \n- MySQL B-Tree search time: " 
      }
    ],
    studyPlan: [
      { phase: "Phase 1: Concepts Review", description: "Read Indexing lecture notes & handbook Section 3.", duration: 20 },
      { phase: "Phase 2: Execution", description: "Establish database instances, run comparative query blocks.", duration: 50 },
      { phase: "Phase 3: Write-up", description: "Synthesize Benchmarking comparative table.", duration: 20 }
    ],
    researchResources: [
      { title: "PostgreSQL Indexing Official Docs", url: "https://www.postgresql.org/docs/current/indexes-types.html", description: "Complete catalog of index architectures in Postgres." },
      { title: "Use The Index Luke Tuning Handbook", url: "https://use-the-index-luke.com", description: "Detailed, developer-friendly guide to database tuning." }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: "t_hack",
    title: "💻 Hackathon Prototype Submission",
    description: "Finalize interactive user screens, configure Express API endpoints, compile production-quality code, and record a video walk-through.",
    deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // due in 2 days
    priority: "high",
    duration: 120,
    category: "Personal",
    tags: ["Development", "AI"],
    completed: false,
    progress: 30,
    riskScore: 48,
    whyThisRecommendation: "High effort requirement that conflicts with upcoming database deadlines.",
    predictionExplanation: "There is a 48% probability of delay unless code outlines are finalized during peak focus slots today.",
    subtasks: [
      { id: "s_hack_1", title: "Configure project dependencies and structure", completed: true, impact: 30 },
      { id: "s_hack_2", title: "Formulate interactive responsive user views", completed: false, impact: 40 },
      { id: "s_hack_3", title: "Integrate server-side proxy route calls", completed: false, impact: 30 }
    ],
    starterDocs: [
      { 
        title: "Hackathon Blueprint Plan", 
        content: "# Clutch AI Hackathon Submission\n\n## Mission\nIntelligent execution companion designed to prevent procrastination via predictive risk maps.\n\n## Stack\n- React, Vite, Tailwind CSS\n- Node, Express, Google GenAI SDK" 
      }
    ],
    studyPlan: [
      { phase: "Preparation", description: "Define system schemas and types bindings.", duration: 30 },
      { phase: "Main Hack", description: "Build React pages and bind express endpoints.", duration: 70 },
      { phase: "Demo Capture", description: "Deploy client build, compile screen record walk-through.", duration: 20 }
    ],
    researchResources: [
      { title: "Vite Production Bundling Guide", url: "https://vitejs.dev", description: "Official documentation on bundle compiling." }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: "t_lab",
    title: "🧪 Chemical Lab Report Writeup",
    description: "Summarize temperature threshold benchmark records.",
    deadline: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(), // due in 4 days
    priority: "medium",
    duration: 45,
    category: "Academics",
    completed: false,
    progress: 0,
    riskScore: 12,
    createdAt: new Date().toISOString()
  },
  {
    id: "t_club",
    title: "🎤 Club Leadership Slides",
    description: "Assemble outline slides showing onboarding stats and upcoming calendar dates.",
    deadline: new Date(Date.now() + 30 * 60 * 60 * 1000).toISOString(), // due tomorrow afternoon
    priority: "medium",
    duration: 60,
    category: "Personal",
    completed: false,
    progress: 0,
    riskScore: 54,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_EVENTS: ScheduleEvent[] = [
  { id: "ev1", title: "✨ Smart Plan Sync & Forecast Review", startTime: "09:00 AM", endTime: "09:15 AM", type: "buffer", completed: true },
  { id: "ev2", title: "🔥 Deep Work: DBMS Analysis", startTime: "09:30 AM", endTime: "11:00 AM", type: "focus_session", taskId: "t_dbms", completed: false },
  { id: "ev3", title: "☕ Mindful Recharging Stretch", startTime: "11:00 AM", endTime: "11:15 AM", type: "break", completed: false },
  { id: "ev4", title: "⚡ Focus Block: Hackathon Setup", startTime: "11:15 AM", endTime: "12:30 PM", type: "focus_session", taskId: "t_hack", completed: false },
  { id: "ev5", title: "Lunch and Cognitive Rest", startTime: "12:30 PM", endTime: "01:30 PM", type: "break", completed: false },
  { id: "ev6", title: "💼 Tactical: Lab Report Writeup", startTime: "01:30 PM", endTime: "02:30 PM", type: "task", taskId: "t_lab", completed: false },
  { id: "ev7", title: "💡 Post-Lunch Admin Buffer Block", startTime: "02:30 PM", endTime: "03:00 PM", type: "buffer", completed: false }
];

const INITIAL_FORECAST: Forecast = {
  focusScore: 82,
  stressLevel: "Medium",
  freeTimeHours: 4,
  mostImportantTask: "DBMS Analysis Review",
  deepWorkSession: "09:30 AM – 11:00 AM",
  recommendedBreak: "11:00 AM",
  riskAlertsCount: 2
};

const INITIAL_INSIGHTS: InsightsData = {
  mostProductiveTime: "09:30 AM – 11:30 AM",
  mostDelayedTaskType: "Comparative Reports",
  averageCompletionRate: 88,
  weeklyMomentum: [
    { day: "Mon", score: 65 },
    { day: "Tue", score: 85 }, // Highlight active Tue
    { day: "Wed", score: 72 },
    { day: "Thu", score: 90 },
    { day: "Fri", score: 55 },
    { day: "Sat", score: 40 },
    { day: "Sun", score: 75 }
  ],
  focusStreak: 6,
  deadlineSuccessRate: 94,
  motivationLevel: "Inspired & Focused",
  personalizedAdvice: [
    "Your afternoon productivity drops 32% if you skip the 11:00 AM break.",
    "Scheduling comparative assignments during morning peaks reduced task latency by 50 mins.",
    "DBMS has a high conflict risk tomorrow due to Club presentation rehearse time."
  ]
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('clutch-theme');
    return getThemeById(saved || 'cosmic-slate');
  });
  const [isDarkMode, setIsDarkMode] = useState(currentTheme.isDark);
  const [activeTab, setActiveTab] = useState<'today' | 'inbox' | 'plan' | 'rescue' | 'insights'>('today');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>(INITIAL_EVENTS);
  const [forecast, setForecast] = useState<Forecast>(INITIAL_FORECAST);
  const [insights, setInsights] = useState<InsightsData>(INITIAL_INSIGHTS);
  
  // Rescue Mode target slot
  const [rescueTask, setRescueTask] = useState<Task | null>(INITIAL_TASKS[0]);
  const [confettiTrigger, setConfettiTrigger] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Synchronize Dark Mode & Theme on root document
  useEffect(() => {
    if (currentTheme.isDark) {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    }
    localStorage.setItem('clutch-theme', currentTheme.id);
  }, [currentTheme]);

  // Listen for Firebase Auth state transitions
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Hook 1: Handle adding tasks
  const handleAddTask = (newTask: Task) => {
    setTasks(prev => [newTask, ...prev]);
    // Smooth transition back to TodayPage to view task
    setActiveTab('today');
    triggerConfetti();
  };

  // Hook 2: Trigger confetti celebration
  const triggerConfetti = () => {
    setConfettiTrigger(true);
    setTimeout(() => setConfettiTrigger(false), 2000);
  };

  // Hook 3: Launch Rescue screen with target task loaded
  const handleLaunchRescue = (targetTask: Task) => {
    setRescueTask(targetTask);
    setActiveTab('rescue');
  };

  // Hook 4: Update task progress (e.g. inside Rescue checklist)
  const handleUpdateTaskProgress = (taskId: string, progress: number, subtasks: SubTask[]) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, progress, subtasks } : t
    ));
    // Also sync the loaded rescueTask to preserve local adjustments
    setRescueTask(prev => prev && prev.id === taskId ? { ...prev, progress, subtasks } : prev);
  };

  // Hook 5: Complete Task
  const handleTaskCompleted = (taskId: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, completed: true, progress: 100 } : t
    ));
    triggerConfetti();
  };

  // Hook 6: Trigger intelligent Replan (Feature 9, 13)
  const handleReplanSchedule = async () => {
    try {
      const activeTasks = tasks.filter(t => !t.completed);
      const res = await fetch("/api/gemini/plan-day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: activeTasks })
      });
      const data = await res.json();
      if (data.success && data.events) {
        setScheduleEvents(data.events);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Hook 7: "I'm Overwhelmed" Panic Trigger
  const handlePanicOverwhelmed = () => {
    // Reprioritizes tasks: Move medium and low priority items to a delayed state, simplify schedule
    setTasks(prev => prev.map(t => {
      if (t.priority === 'low' || t.priority === 'medium') {
        return { ...t, priority: 'low', tags: [...(t.tags || []), 'Shelved-Panic'] };
      }
      return t;
    }));

    // Replan schedule
    handleReplanSchedule();
    
    // Lower stress forecast stats
    setForecast(prev => ({
      ...prev,
      stressLevel: "Low",
      riskAlertsCount: 0,
      freeTimeHours: 6
    }));

    triggerConfetti();
  };

  const handleExcuseKillerTrigger = (excuse: string) => {
    // Handle specific excuse updates in the background scheduler
    if (excuse === 'tired' || excuse === 'too_much') {
      // Create focus session immediately
      setForecast(prev => ({
        ...prev,
        stressLevel: "Low",
        deepWorkSession: "Now: Mindful 8-minute Block"
      }));
    }
  };

  const toggleEventCompleted = (id: string) => {
    setScheduleEvents(prev => prev.map(e => 
      e.id === id ? { ...e, completed: !e.completed } : e
    ));
  };

  // Handle Log out
  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.error("Firebase Signout error:", e);
    }
    setIsLoggedIn(false);
    setRescueTask(INITIAL_TASKS[0]);
    setTasks(INITIAL_TASKS);
    setScheduleEvents(INITIAL_EVENTS);
    setForecast(INITIAL_FORECAST);
  };

  if (!isLoggedIn) {
    return (
      <LoginScreen 
        onLogin={() => setIsLoggedIn(true)} 
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
      />
    );
  }

  return (
    <div className={`min-h-screen ${currentTheme.bgMain} ${currentTheme.textMain} flex flex-col transition-colors duration-300 relative overflow-hidden`}>
      {/* Floating Glassmorphic Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className={`absolute top-[5%] left-[5%] w-[45rem] h-[45rem] rounded-full ${currentTheme.orb1} blur-[130px] animate-pulse`}></div>
        <div className={`absolute bottom-[10%] right-[5%] w-[45rem] h-[45rem] rounded-full ${currentTheme.orb2} blur-[160px]`}></div>
        <div className={`absolute top-[40%] right-[30%] w-[30rem] h-[30rem] rounded-full ${currentTheme.orb3} blur-[120px]`}></div>
      </div>

      <Confetti trigger={confettiTrigger} />

      <DemoController
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        tasks={tasks}
        setTasks={setTasks}
        scheduleEvents={scheduleEvents}
        setScheduleEvents={setScheduleEvents}
        forecast={forecast}
        setForecast={setForecast}
        insights={insights}
        setInsights={setInsights}
        rescueTask={rescueTask}
        setRescueTask={setRescueTask}
        triggerConfetti={triggerConfetti}
        isLoggedIn={isLoggedIn}
        setIsLoggedIn={setIsLoggedIn}
      />

      {/* STICKY MAIN HEADER WITH FROSTED GLASS TRANSITIONS */}
      <header className={`sticky top-0 ${currentTheme.bgHeader} backdrop-blur-xl border-b ${currentTheme.borderClass} z-30 transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative z-10">
          
          <div className="flex items-center gap-2">
            <div className={`w-10 h-10 ${currentTheme.buttonRadius} ${currentTheme.accentBg} flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20`}>
              <div className="w-5 h-5 bg-white rounded-sm rotate-45 flex items-center justify-center">
                <span className={`-rotate-45 text-[10px] font-black ${currentTheme.accentText}`}>
                  {currentTheme.decorativeSymbol || 'C'}
                </span>
              </div>
            </div>
            <div>
              <span className={`font-extrabold text-base tracking-tight ${currentTheme.accentText}`}>Clutch AI</span>
              <span className={`text-[9px] font-bold ${currentTheme.textMuted} block -mt-1 uppercase tracking-widest`}>
                {currentTheme.taglineText || 'Execution partner'}
              </span>
            </div>
          </div>

          {/* Nav Links - Desktop (Frosted glass container) */}
          <nav className={`hidden md:flex items-center gap-1 ${currentTheme.isDark ? 'bg-white/05' : 'bg-white/50'} backdrop-blur-md p-1.5 ${currentTheme.buttonRadius} border ${currentTheme.borderClass}`}>
            <button
              onClick={() => setActiveTab('today')}
              className={`px-4 py-2 ${currentTheme.buttonRadius} text-xs font-bold transition-all ${
                activeTab === 'today' 
                  ? `${currentTheme.isDark ? 'bg-slate-900/80' : 'bg-white/90'} ${currentTheme.accentText} shadow-sm border ${currentTheme.borderClass}` 
                  : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setActiveTab('inbox')}
              className={`px-4 py-2 ${currentTheme.buttonRadius} text-xs font-bold transition-all ${
                activeTab === 'inbox' 
                  ? `${currentTheme.isDark ? 'bg-slate-900/80' : 'bg-white/90'} ${currentTheme.accentText} shadow-sm border ${currentTheme.borderClass}` 
                  : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
              }`}
            >
              Inbox
            </button>
            <button
              onClick={() => setActiveTab('plan')}
              className={`px-4 py-2 ${currentTheme.buttonRadius} text-xs font-bold transition-all ${
                activeTab === 'plan' 
                  ? `${currentTheme.isDark ? 'bg-slate-900/80' : 'bg-white/90'} ${currentTheme.accentText} shadow-sm border ${currentTheme.borderClass}` 
                  : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
              }`}
            >
              Plan
            </button>
            <button
              onClick={() => setActiveTab('rescue')}
              className={`px-4 py-2 ${currentTheme.buttonRadius} text-xs font-bold transition-all relative ${
                activeTab === 'rescue' 
                  ? `${currentTheme.isDark ? 'bg-slate-900/80' : 'bg-white/90'} ${currentTheme.accentText} shadow-sm border ${currentTheme.borderClass}` 
                  : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
              }`}
            >
              Rescue Runway
              {rescueTask && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('insights')}
              className={`px-4 py-2 ${currentTheme.buttonRadius} text-xs font-bold transition-all ${
                activeTab === 'insights' 
                  ? `${currentTheme.isDark ? 'bg-slate-900/80' : 'bg-white/90'} ${currentTheme.accentText} shadow-sm border ${currentTheme.borderClass}` 
                  : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
              }`}
            >
              Insights
            </button>
          </nav>

          {/* Configs (Theme selector, Theme toggle, log out, Mobile Menu toggle) */}
          <div className="flex items-center gap-2">
            <ThemeSelector 
              currentTheme={currentTheme}
              onThemeChange={setCurrentTheme}
            />

            <button
              onClick={() => {
                const nextTheme = currentTheme.id === 'cosmic-slate' ? 'aurora-lavender' : 'cosmic-slate';
                setCurrentTheme(getThemeById(nextTheme));
              }}
              className={`p-2 bg-white/30 dark:bg-slate-900/30 hover:bg-white/50 dark:hover:bg-slate-800/50 ${currentTheme.textMuted} rounded-xl transition-colors border ${currentTheme.borderClass} backdrop-blur-sm`}
              title="Toggle Core Light/Dark Theme"
            >
              {currentTheme.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={handleLogout}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 bg-white/30 hover:bg-red-50/50 dark:bg-slate-900/30 dark:hover:bg-red-950/20 ${currentTheme.textMuted} hover:text-red-600 dark:hover:text-red-400 text-xs font-bold rounded-xl transition-colors border ${currentTheme.borderClass} backdrop-blur-sm`}
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`md:hidden p-2 bg-white/30 dark:bg-slate-900/30 ${currentTheme.textMuted} rounded-xl border ${currentTheme.borderClass}`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Nav Links Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`md:hidden ${currentTheme.isDark ? 'bg-slate-950/95' : 'bg-white/95'} backdrop-blur-xl border-b ${currentTheme.borderClass} px-4 py-4 space-y-2 text-sm font-bold relative z-20`}
            >
              <button
                onClick={() => { setActiveTab('today'); setMenuOpen(false); }}
                className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between ${activeTab === 'today' ? `${currentTheme.accentBg} text-white` : `${currentTheme.textMuted}`}`}
              >
                Today's Mission
              </button>
              <button
                onClick={() => { setActiveTab('inbox'); setMenuOpen(false); }}
                className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between ${activeTab === 'inbox' ? `${currentTheme.accentBg} text-white` : `${currentTheme.textMuted}`}`}
              >
                Inbox Smart Capture
              </button>
              <button
                onClick={() => { setActiveTab('plan'); setMenuOpen(false); }}
                className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between ${activeTab === 'plan' ? `${currentTheme.accentBg} text-white` : `${currentTheme.textMuted}`}`}
              >
                Optimized Planner
              </button>
              <button
                onClick={() => { setActiveTab('rescue'); setMenuOpen(false); }}
                className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between ${activeTab === 'rescue' ? `${currentTheme.accentBg} text-white` : `${currentTheme.textMuted}`}`}
              >
                Rescue Runway
              </button>
              <button
                onClick={() => { setActiveTab('insights'); setMenuOpen(false); }}
                className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between ${activeTab === 'insights' ? `${currentTheme.accentBg} text-white` : `${currentTheme.textMuted}`}`}
              >
                AI Insights & Review
              </button>
              
              <div className={`pt-2 border-t ${currentTheme.borderClass}`}>
                <button
                  onClick={handleLogout}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/20 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Exit Guest Mode</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* PRIMARY VIEWS SWITCHER WITH MOTION TRANSITION */}
      <main className="flex-grow px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'today' && (
              <TodayPage
                tasks={tasks}
                forecast={forecast}
                onStartRescue={handleLaunchRescue}
                onQuickCapture={() => setActiveTab('inbox')}
                onReplanSchedule={handleReplanSchedule}
                currentTheme={currentTheme}
              />
            )}

            {activeTab === 'inbox' && (
              <InboxPage
                onAddTask={handleAddTask}
              />
            )}

            {activeTab === 'plan' && (
              <PlanPage
                tasks={tasks}
                scheduleEvents={scheduleEvents}
                onReplanSchedule={handleReplanSchedule}
                onToggleEvent={toggleEventCompleted}
              />
            )}

            {activeTab === 'rescue' && (
              <RescuePage
                task={rescueTask}
                onUpdateTaskProgress={handleUpdateTaskProgress}
                onTaskCompleted={handleTaskCompleted}
              />
            )}

            {activeTab === 'insights' && (
              <InsightsPage
                insights={insights}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* COMPACT STYLISH FOOTER */}
      <footer className={`py-6 border-t ${currentTheme.borderClass} ${currentTheme.isDark ? 'bg-slate-950/60' : 'bg-white/60'} text-center text-xs ${currentTheme.textMuted}`}>
        <p>Clutch AI — "Don't Remember More. Finish More." Built with Google AI Studio & Gemini.</p>
      </footer>

      {/* FLOATING SUPPORTIVE AI COACH & PANIC SIDEBAR */}
      <FloatingAssistant
        currentTask={rescueTask}
        onPanicOverwhelmed={handlePanicOverwhelmed}
        onExcuseKiller={handleExcuseKillerTrigger}
      />
    </div>
  );
}
