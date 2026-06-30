import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, ChevronRight, RotateCcw, Sparkles, CheckCircle, 
  Clock, AlertTriangle, ArrowRight, Zap, ShieldAlert, FileText, 
  CheckSquare, ThumbsUp, HelpCircle, Activity, Award
} from 'lucide-react';
import { Task, ScheduleEvent, Forecast, InsightsData, SubTask } from '../types';

interface DemoControllerProps {
  activeTab: 'today' | 'inbox' | 'plan' | 'rescue' | 'insights';
  setActiveTab: (tab: 'today' | 'inbox' | 'plan' | 'rescue' | 'insights') => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  scheduleEvents: ScheduleEvent[];
  setScheduleEvents: React.Dispatch<React.SetStateAction<ScheduleEvent[]>>;
  forecast: Forecast;
  setForecast: React.Dispatch<React.SetStateAction<Forecast>>;
  insights: InsightsData;
  setInsights: React.Dispatch<React.SetStateAction<InsightsData>>;
  rescueTask: Task | null;
  setRescueTask: React.Dispatch<React.SetStateAction<Task | null>>;
  triggerConfetti: () => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (login: boolean) => void;
}

export default function DemoController({
  activeTab,
  setActiveTab,
  tasks,
  setTasks,
  scheduleEvents,
  setScheduleEvents,
  forecast,
  setForecast,
  insights,
  setInsights,
  rescueTask,
  setRescueTask,
  triggerConfetti,
  isLoggedIn,
  setIsLoggedIn
}: DemoControllerProps) {
  const [demoActive, setDemoActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulatedTime, setSimulatedTime] = useState("08:00 AM");
  const [postponeModalOpen, setPostponeModalOpen] = useState(false);
  const [screenshotPreview, setScreenshotPreview] = useState(false);
  const [loadingExtraction, setLoadingExtraction] = useState(false);
  const [momentumToast, setMomentumToast] = useState<string | null>(null);

  // Steps configuration
  const steps = [
    {
      title: "1. Day Starts: 8:00 AM",
      time: "08:00 AM",
      description: "Welcome! Your day begins at 8:00 AM. In the inbox page, we will simulate the AI auto-capturing an assignment screenshot directly from your course portal.",
      actionLabel: "Capture Screenshot",
      onEnter: () => {
        setIsLoggedIn(true);
        setActiveTab('inbox');
        setScreenshotPreview(true);
        setSimulatedTime("08:00 AM");
      }
    },
    {
      title: "2. Extract Information",
      time: "08:15 AM",
      description: "Clutch AI scans the assignment screenshot using Gemini vision, extracting complex requirements, deadlines, weightage, and core themes automatically.",
      actionLabel: "Extract with Gemini",
      onEnter: () => {
        setActiveTab('inbox');
        setScreenshotPreview(true);
        setLoadingExtraction(true);
        setSimulatedTime("08:15 AM");
        // Simulate extracting
        setTimeout(() => {
          setLoadingExtraction(false);
        }, 1500);
      }
    },
    {
      title: "3. Generate & Prioritize Task",
      time: "08:20 AM",
      description: "Clutch AI compiles the extracted parameters into a concrete assignment task, marking it as CRITICAL because it contributes 15% to your overall grade.",
      actionLabel: "View Generated Task",
      onEnter: () => {
        setScreenshotPreview(false);
        setLoadingExtraction(false);
        setSimulatedTime("08:20 AM");
        
        // Add DBMS Task with high risk
        const dbmsExist = tasks.some(t => t.id === "t_dbms_demo");
        if (!dbmsExist) {
          const newTask: Task = {
            id: "t_dbms_demo",
            title: "📚 DBMS Comparative Analysis",
            description: "Write a 4-page benchmarking report comparing B-Tree indexing vs hash index structures. Measures query performance EXPLAIN ANALYZE on PostgreSQL vs MySQL. Worth 15% of CS304 grade.",
            deadline: new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString(), // Due in 14 hours
            priority: "critical",
            duration: 90,
            completed: false,
            progress: 15,
            riskScore: 82,
            whyThisRecommendation: "Tightest deadline and highest grade contribution (15%).",
            predictionExplanation: "There is an 82% risk of delay due to afternoon lectures and low energy tonight.",
            createdAt: new Date().toISOString(),
            subtasks: [] // starts empty
          };
          setTasks(prev => [newTask, ...prev.filter(t => t.id !== "t_dbms_demo")]);
        }
        setActiveTab('today');
      }
    },
    {
      title: "4. Schedule Deep Work",
      time: "08:30 AM",
      description: "The AI automatically slots the assignment into your timeline block. See it booked during your peak mental performance hour (09:30 AM).",
      actionLabel: "Inspect Schedule Map",
      onEnter: () => {
        setSimulatedTime("08:30 AM");
        // Ensure scheduled
        const demoEventExist = scheduleEvents.some(e => e.id === "ev_dbms_demo");
        if (!demoEventExist) {
          const demoEvent: ScheduleEvent = {
            id: "ev_dbms_demo",
            title: "🔥 Deep Work: DBMS Indexing Analysis",
            startTime: "09:30 AM",
            endTime: "11:00 AM",
            type: "focus_session",
            taskId: "t_dbms_demo",
            completed: false
          };
          setScheduleEvents(prev => [
            { id: "ev1", title: "✨ Smart Plan Sync & Forecast Review", startTime: "09:00 AM", endTime: "09:15 AM", type: "buffer", completed: true },
            demoEvent,
            ...prev.filter(e => e.id !== "ev_dbms_demo" && e.id !== "ev1")
          ]);
        }
        setActiveTab('plan');
      }
    },
    {
      title: "5. User Procrastinates: Postpone",
      time: "09:00 AM",
      description: "At 9:00 AM, you feel overwhelmed and try to postpone the task. Clutch AI intercepts this and asks a friendly supportive question to identify the blocker.",
      actionLabel: "Attempt Postponement",
      onEnter: () => {
        setSimulatedTime("09:00 AM");
        setActiveTab('plan');
        setPostponeModalOpen(true);
      }
    },
    {
      title: "6. Generate Micro-Subtasks",
      time: "09:05 AM",
      description: "When you select 'I don't know where to start', the AI bypasses the cold start friction by breaking the complex assignment down into 4 clear bite-sized steps.",
      actionLabel: "Unpack Into Subtasks",
      onEnter: () => {
        setPostponeModalOpen(false);
        setSimulatedTime("09:05 AM");
        
        // Add subtasks to task
        setTasks(prev => prev.map(t => {
          if (t.id === "t_dbms_demo" || t.id === "t_dbms") {
            return {
              ...t,
              subtasks: [
                { id: "s_demo_1", title: "Open comparative indexing handbook", completed: false, impact: 15 },
                { id: "s_demo_2", title: "Establish local benchmarking schemas", completed: false, impact: 35 },
                { id: "s_demo_3", title: "Record EXPLAIN ANALYZE execution times", completed: false, impact: 35 },
                { id: "s_demo_4", title: "Synthesize report template outline", completed: false, impact: 15 }
              ]
            };
          }
          return t;
        }));
        
        // Set rescue target
        const activeDbms = tasks.find(t => t.id === "t_dbms_demo" || t.id === "t_dbms");
        if (activeDbms) {
          setRescueTask({
            ...activeDbms,
            subtasks: [
              { id: "s_demo_1", title: "Open comparative indexing handbook", completed: false, impact: 15 },
              { id: "s_demo_2", title: "Establish local benchmarking schemas", completed: false, impact: 35 },
              { id: "s_demo_3", title: "Record EXPLAIN ANALYZE execution times", completed: false, impact: 35 },
              { id: "s_demo_4", title: "Synthesize report template outline", completed: false, impact: 15 }
            ]
          });
        }
        setActiveTab('today');
      }
    },
    {
      title: "7. Start Working & Surge Momentum",
      time: "09:30 AM",
      description: "Your session starts. You tick off the first micro-subtask ('Open handbook'). Instantly, your Momentum Score increases, reducing delay friction.",
      actionLabel: "Check First Subtask",
      onEnter: () => {
        setSimulatedTime("09:30 AM");
        setActiveTab('today');
        
        // Complete first subtask
        setTasks(prev => prev.map(t => {
          if (t.id === "t_dbms_demo" || t.id === "t_dbms") {
            const updatedSub = t.subtasks?.map(sub => 
              sub.id === "s_demo_1" ? { ...sub, completed: true } : sub
            ) || [];
            return {
              ...t,
              progress: 30,
              subtasks: updatedSub
            };
          }
          return t;
        }));

        setRescueTask(prev => {
          if (prev) {
            const updatedSub = prev.subtasks?.map(sub => 
              sub.id === "s_demo_1" ? { ...sub, completed: true } : sub
            ) || [];
            return {
              ...prev,
              progress: 30,
              subtasks: updatedSub
            };
          }
          return null;
        });

        // Trigger toast
        setMomentumToast("+15% Momentum Earned! Procrastination broken.");
        setTimeout(() => setMomentumToast(null), 3000);
      }
    },
    {
      title: "8. Deadline Nears: Rescue Mode!",
      time: "10:15 AM",
      description: "At 10:15 AM, the deadline is rapidly approaching. Clutch AI automatically activates 'Rescue Mode' — opening a dedicated frictionless execution interface.",
      actionLabel: "Activate Rescue Runway",
      onEnter: () => {
        setSimulatedTime("10:15 AM");
        
        // Load target and go to rescue
        const demoTask = tasks.find(t => t.id === "t_dbms_demo") || tasks[0];
        setRescueTask({
          ...demoTask,
          studyPlan: [
            { phase: "Phase 1: Concepts Review", description: "Read Indexing lecture notes & handbook Section 3.", duration: 20 },
            { phase: "Phase 2: Execution", description: "Establish database instances, run comparative query blocks.", duration: 50 },
            { phase: "Phase 3: Write-up", description: "Synthesize Benchmarking comparative table.", duration: 20 }
          ],
          researchResources: [
            { title: "PostgreSQL Indexing Official Docs", url: "https://www.postgresql.org/docs/current/indexes-types.html", description: "Complete catalog of index architectures in Postgres." },
            { title: "Use The Index Luke Tuning Handbook", url: "https://use-the-index-luke.com", description: "Detailed, developer-friendly guide to database tuning." }
          ],
          starterDocs: [
            { 
              title: "DBMS Indexing Report Template", 
              content: "# Comparative Indexing Benchmarking Report\n\n**Author:** Guest Developer  \n**Course:** CS304 Database Management Systems\n\n## 1. Objective\nMeasure query response time before and after indexing.\n\n## 2. Tested Schema\n`CREATE TABLE benchmark_users (id SERIAL, email VARCHAR(255), created_at TIMESTAMP);`\n\n## 3. Comparative Benchmarks\n- PostgreSQL B-Tree search time: \n- MySQL B-Tree search time: " 
            }
          ]
        });
        setActiveTab('rescue');
      }
    },
    {
      title: "9. Frictionless Materials Ready",
      time: "10:30 AM",
      description: "Look at the screen! Clutch AI provides the exact study plan checklist, references, and a pre-written starter template inside an editable workspace sandbox so you have zero starting friction.",
      actionLabel: "Review Resources & Work",
      onEnter: () => {
        setSimulatedTime("10:30 AM");
        setActiveTab('rescue');
      }
    },
    {
      title: "10. Task Completed & Celebrated!",
      time: "10:45 AM",
      description: "You completed all benchmarks and finished the comparative report! Let's mark the task complete and celebrate this critical win.",
      actionLabel: "Complete Task & Celebrate",
      onEnter: () => {
        setSimulatedTime("10:45 AM");
        setActiveTab('rescue');
        
        // Finish all subtasks
        setTasks(prev => prev.map(t => {
          if (t.id === "t_dbms_demo" || t.id === "t_dbms") {
            const updatedSub = t.subtasks?.map(sub => ({ ...sub, completed: true })) || [];
            return {
              ...t,
              progress: 100,
              completed: true,
              subtasks: updatedSub
            };
          }
          return t;
        }));

        setRescueTask(prev => {
          if (prev) {
            const updatedSub = prev.subtasks?.map(sub => ({ ...sub, completed: true })) || [];
            return {
              ...prev,
              progress: 100,
              completed: true,
              subtasks: updatedSub
            };
          }
          return null;
        });

        triggerConfetti();
      }
    },
    {
      title: "11. Update Insights",
      time: "11:00 AM",
      description: "We navigate to Insights. Your Weekly Momentum score shoots up. Your average completion rate increases, and focus streak rolls over to a perfect 7-day run.",
      actionLabel: "View Live Insights",
      onEnter: () => {
        setSimulatedTime("11:00 AM");
        setActiveTab('insights');
        
        // Update insights data
        setInsights(prev => ({
          ...prev,
          averageCompletionRate: 92,
          focusStreak: 7,
          weeklyMomentum: [
            { day: "Mon", score: 65 },
            { day: "Tue", score: 95 }, // Up from 85 to 95!
            { day: "Wed", score: 72 },
            { day: "Thu", score: 90 },
            { day: "Fri", score: 55 },
            { day: "Sat", score: 40 },
            { day: "Sun", score: 75 }
          ]
        }));
      }
    },
    {
      title: "12. End-of-Day Summary Report",
      time: "11:15 AM",
      description: "At the end of the simulation, Clutch AI generates a personalized performance summary, showing exactly how procrastination was tackled using subtask breakdown support.",
      actionLabel: "Read Coach Summary",
      onEnter: () => {
        setSimulatedTime("11:15 AM");
        setActiveTab('insights');
        
        // Inject custom coach summary
        setInsights(prev => ({
          ...prev,
          personalizedAdvice: [
            "🏆 DEMO SUCCESS: You successfully conquered cold start friction on DBMS Indexing Comparative Analysis!",
            "⚡ By breaking the assignment into micro-subtasks, you bypassed 90 minutes of active procrastination.",
            "📊 Your focus potential peaked at 96% today, and your weekly momentum is now a solid 95 points.",
            "💡 Practice suggestion: Continue using Rescue Mode checklists whenever facing high-risk items."
          ]
        }));
      }
    }
  ];

  // Auto-play timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && demoActive) {
      interval = setInterval(() => {
        if (currentStep < steps.length - 1) {
          const next = currentStep + 1;
          setCurrentStep(next);
          steps[next].onEnter();
        } else {
          setIsPlaying(false);
        }
      }, 5500); // 5.5s per step for comfortable reading
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, demoActive]);

  // Handle manual steps
  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      steps[next].onEnter();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      steps[prevStep].onEnter();
    }
  };

  const startDemo = () => {
    setDemoActive(true);
    setCurrentStep(0);
    steps[0].onEnter();
    setIsPlaying(true);
  };

  const resetDemo = () => {
    setDemoActive(false);
    setCurrentStep(0);
    setIsPlaying(false);
    setScreenshotPreview(false);
    setLoadingExtraction(false);
    setPostponeModalOpen(false);
    setSimulatedTime("08:00 AM");
    
    // Reset tasks
    setTasks(prev => prev.filter(t => t.id !== "t_dbms_demo"));
    setRescueTask(null);
    setActiveTab('today');
  };

  return (
    <>
      {/* Top Banner indicating Demo is available */}
      {!demoActive && isLoggedIn && (
        <div className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 text-white text-xs font-bold py-3 px-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md z-40 relative">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-200 animate-pulse shrink-0" />
            <span><strong>Explore Clutch AI instantly!</strong> Simulate a full student day from 8 AM to completed DBMS report with high momentum.</span>
          </div>
          <button
            onClick={startDemo}
            className="px-4 py-1.5 bg-white text-indigo-700 hover:bg-slate-100 transition-all rounded-full text-[11px] font-extrabold shadow-sm flex items-center gap-1 shrink-0"
          >
            <Play className="w-3 h-3 fill-indigo-700" />
            <span>Launch Day Simulation</span>
          </button>
        </div>
      )}

      {/* Main Floating Controller Panel when Demo is active */}
      <AnimatePresence>
        {demoActive && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed right-6 bottom-6 md:right-8 md:bottom-8 w-full max-w-[380px] bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-2xl text-white rounded-3xl p-5 border border-white/10 shadow-2xl z-50 overflow-hidden flex flex-col space-y-4"
          >
            {/* Visual gradient accent */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-400"></div>

            {/* Simulated Clock and Header */}
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-extrabold font-mono tracking-widest">{simulatedTime}</span>
              </div>
              <button 
                onClick={resetDemo}
                className="text-xs text-slate-400 hover:text-white font-bold bg-white/5 px-2 py-1 rounded"
              >
                Exit Demo
              </button>
            </div>

            {/* Current Step Tracker & Progress Info */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-black text-indigo-400 tracking-wider">
                Step {currentStep + 1} of {steps.length}
              </span>
              <h3 className="font-extrabold text-base tracking-tight text-white leading-tight">
                {steps[currentStep].title}
              </h3>
            </div>

            {/* Instructions */}
            <p className="text-xs text-slate-300 leading-relaxed font-medium bg-white/05 p-3 rounded-2xl border border-white/05">
              {steps[currentStep].description}
            </p>

            {/* Simulation Controls */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                  isPlaying 
                    ? 'bg-amber-600 text-white hover:bg-amber-700' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                <span>{isPlaying ? "Pause Sim" : "Auto-Play"}</span>
              </button>

              <button
                onClick={steps[currentStep].onEnter}
                className="py-2 px-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Re-Trigger</span>
              </button>
            </div>

            {/* Manual Navigation */}
            <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
              <button
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="text-slate-400 hover:text-white font-semibold disabled:opacity-30 disabled:pointer-events-none flex items-center gap-0.5"
              >
                ← Prev
              </button>

              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentStep ? 'w-4 bg-indigo-400' : 'w-1.5 bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                disabled={currentStep === steps.length - 1}
                className="text-indigo-400 hover:text-indigo-300 font-extrabold flex items-center gap-0.5 disabled:opacity-30 disabled:pointer-events-none"
              >
                Next →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INBOX SCREENSHOT CAPTURE PREVIEW INJECTION */}
      <AnimatePresence>
        {screenshotPreview && activeTab === 'inbox' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl relative pointer-events-auto space-y-4">
              <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
              
              <div className="flex items-center gap-2 text-indigo-400">
                <Sparkles className="w-5 h-5" />
                <span className="text-xs font-black uppercase tracking-widest">AI Capture Simulation</span>
              </div>

              <div className="border-2 border-dashed border-indigo-500/20 bg-indigo-950/20 p-4 rounded-2xl text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-pulse" style={{ animationDuration: '2s' }}></div>
                <div className="text-3xl mb-2">📸</div>
                <h4 className="font-extrabold text-xs text-white">Syllabus Snapshot Detected</h4>
                <p className="text-[10px] text-slate-400 mt-1">"CS304 DBMS Assignment 4 - Indexing comparison. Due 11:59 PM. Worth 15%."</p>
              </div>

              {loadingExtraction ? (
                <div className="space-y-3 pt-2">
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full w-1/2 rounded-full animate-pulse" style={{ animationDuration: '1s' }}></div>
                  </div>
                  <div className="text-[11px] text-indigo-300 text-center font-bold font-mono animate-pulse">
                    Gemini extracting metadata rules...
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setLoadingExtraction(true);
                    setTimeout(() => {
                      setLoadingExtraction(false);
                      setCurrentStep(2); // advance to Task generation
                      steps[2].onEnter();
                    }, 1200);
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs tracking-wide transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                  <span>Extract CS304 Assignment Details</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POSTPONEMENT WHY INTERACTIVE MODAL */}
      <AnimatePresence>
        {postponeModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider">Intercepting Postponement</span>
                  <h3 className="font-extrabold text-base text-white">Why are we pushing this back?</h3>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Clutch AI noticed you are trying to reschedule <strong className="text-white">DBMS Indexing Analysis</strong>. Identifying your specific obstacle is key to conquering procrastination.
              </p>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setPostponeModalOpen(false);
                    setCurrentStep(5); // Advance to Subtask Breakdown
                    steps[5].onEnter();
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-indigo-600/20 border border-indigo-500/50 text-white hover:bg-indigo-600/30 transition-all flex items-start gap-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-indigo-500/10 to-transparent"></div>
                  <span className="text-base text-indigo-400">⭐</span>
                  <div>
                    <span className="text-xs font-black block">"I don't know where to start."</span>
                    <span className="text-[10px] text-indigo-300 block">AI triggers automated micro-subtasks to start easily.</span>
                  </div>
                </button>

                <button
                  disabled
                  className="w-full text-left p-3.5 rounded-2xl bg-white/05 border border-white/05 text-slate-500 flex items-start gap-3 opacity-50 cursor-not-allowed"
                >
                  <span className="text-base">💤</span>
                  <div>
                    <span className="text-xs font-extrabold block">"I'm feeling too tired."</span>
                    <span className="text-[10px] text-slate-500 block">AI suggests a restorative break schedule (Disabled in Demo).</span>
                  </div>
                </button>

                <button
                  disabled
                  className="w-full text-left p-3.5 rounded-2xl bg-white/05 border border-white/05 text-slate-500 flex items-start gap-3 opacity-50 cursor-not-allowed"
                >
                  <span className="text-base">📅</span>
                  <div>
                    <span className="text-xs font-extrabold block">"I have a meeting conflict."</span>
                    <span className="text-[10px] text-slate-500 block">AI schedules around it (Disabled in Demo).</span>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOMENTUM CHANGE FLOATING TOAST */}
      <AnimatePresence>
        {momentumToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-32 left-1/2 transform -translate-x-1/2 z-50 bg-emerald-500 text-white px-5 py-3 rounded-full shadow-lg font-bold text-xs tracking-wide flex items-center gap-2 border border-emerald-400"
          >
            <Award className="w-4 h-4 shrink-0 animate-bounce" />
            <span>{momentumToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
