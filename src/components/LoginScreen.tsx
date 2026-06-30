import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, ArrowRight, Zap, Target, ShieldCheck, CheckCircle, 
  HelpCircle, ChevronDown, Landmark, Play, Star, Calendar, 
  UserCheck, Terminal, HeartHandshake, ShieldAlert, FileCode2, Heart,
  Mail, Lock, User, AlertCircle, Eye, EyeOff, Loader2, X
} from 'lucide-react';
import ThemeSelector from './ThemeSelector';
import { Theme } from '../themeConfig';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';

interface LoginScreenProps {
  onLogin: () => void;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export default function LoginScreen({ onLogin, currentTheme, onThemeChange }: LoginScreenProps) {
  // States for interactive sections of the landing page
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Authentication states
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setAuthError(null);
    setEmail('');
    setPassword('');
    setName('');
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    if (!email || !password) {
      setAuthError('Please fill in all required fields.');
      setAuthLoading(false);
      return;
    }

    if (authMode === 'signup' && !name) {
      setAuthError('Please enter your name.');
      setAuthLoading(false);
      return;
    }

    try {
      if (authMode === 'signin') {
        await signInWithEmailAndPassword(auth, email, password);
        onLogin();
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: name
        });
        onLogin();
      }
      setShowAuthModal(false);
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === 'auth/invalid-credential') {
        friendlyMessage = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email address is already registered.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Please enter a valid email address.';
      } else if (err.code === 'auth/operation-not-allowed') {
        friendlyMessage = 'Email & Password login is not yet enabled for this Firebase project. To enable it, navigate to Firebase Console -> Authentication -> Sign-in method, click "Add new provider", and enable "Email/Password". For now, you can sign in instantly with Google Sign-In below!';
      }
      setAuthError(friendlyMessage);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onLogin();
      setShowAuthModal(false);
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === 'auth/operation-not-allowed') {
        friendlyMessage = 'Google Sign-In is not yet enabled for this Firebase project. Go to Firebase Console -> Authentication -> Sign-in method, click "Add new provider", and enable "Google".';
      }
      setAuthError(friendlyMessage || 'An error occurred during Google Sign-In.');
    } finally {
      setAuthLoading(false);
    }
  };

  // FAQ data
  const faqs = [
    {
      question: "How does Clutch AI extract deadlines and grades?",
      answer: "Using advanced Gemini Vision models, Clutch AI analyzes screenshots of course portals, syllabi documents, or email announcements. It automatically parses due dates, point weightage, and rubric instructions, then translates them into scheduled blocks without manual typing."
    },
    {
      question: "What is the 'Excuse Killer' and how does it work?",
      answer: "The Excuse Killer is our proprietary friction-reduction agent. When you attempt to postpone a high-grade task, Clutch AI intercepts and asks what's blocking you. If you choose 'I don't know where to start', it unpacks the complex project into bite-sized micro-subtasks that are easy to start instantly."
    },
    {
      question: "Can I use Clutch AI for free as a student?",
      answer: "Absolutely! The guest demo mode allows students and developers to simulate entire execution cycles for free with full access to the AI's planning and runway capabilities."
    },
    {
      question: "Does Clutch AI integrate with existing calendars?",
      answer: "Yes. Clutch AI syncs with Google Calendar, Canvas, and standard iCal formats to overlay class sessions, deadlines, and personal events on a single, high-contrast visual timeline."
    }
  ];

  // Testimonials
  const testimonials = [
    {
      name: "Sophia Martinez",
      role: "CS Student @ Stanford",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
      text: "The micro-subtask breakdown has completely cured my starting paralysis. I went from late submissions to finishing 2 days early.",
      stars: 5
    },
    {
      name: "Marcus Chen",
      role: "Freelance Full-stack Builder",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
      text: "Risk scoring calculated my stress potential perfectly. The buffer blocks saved my client delivery when I was feeling fatigued.",
      stars: 5
    },
    {
      name: "Elena Rostova",
      role: "Product Designer @ Stripe",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
      text: "Clean, distraction-free environment. Rescue Mode organizes files, notes, and timers so you can just build without tab clutter.",
      stars: 5
    }
  ];

  // Helper to scroll smoothly to sections
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`min-h-screen ${currentTheme.bgMain} flex flex-col font-sans transition-colors duration-500 relative overflow-x-hidden`}>
      
      {/* BACKGROUND GLOWING ORBS */}
      <div className={`absolute top-0 left-1/4 w-[500px] h-[500px] ${currentTheme.orb1} rounded-full blur-[140px] pointer-events-none -z-10 animate-pulse`} style={{ animationDuration: '8s' }}></div>
      <div className={`absolute top-[800px] right-1/4 w-[600px] h-[600px] ${currentTheme.orb2} rounded-full blur-[160px] pointer-events-none -z-10`}></div>
      <div className={`absolute bottom-[400px] left-10 w-[450px] h-[450px] ${currentTheme.orb3} rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse`} style={{ animationDuration: '12s' }}></div>

      {/* HEADER NAVBAR */}
      <header className={`sticky top-0 z-50 ${currentTheme.bgHeader} backdrop-blur-xl px-4 md:px-8 py-4 transition-all duration-300`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className={`w-8 h-8 ${currentTheme.buttonRadius} ${currentTheme.accentBg} flex items-center justify-center shadow-md shadow-indigo-600/20`}>
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className={`text-lg font-black tracking-tight font-display ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>
              CLUTCH <span className={currentTheme.accentText}>AI</span>
            </span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-450 uppercase tracking-widest">
            <button onClick={() => scrollToSection('features')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">How It Works</button>
            <button onClick={() => scrollToSection('pricing')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">Pricing</button>
            <button onClick={() => scrollToSection('faq')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">FAQ</button>
          </nav>

          <div className="flex items-center gap-4">
            {/* Embedded Live Theme Selector */}
            <ThemeSelector currentTheme={currentTheme} onThemeChange={onThemeChange} />

            <button 
              onClick={() => handleOpenAuth('signin')}
              className={`text-xs font-extrabold uppercase tracking-widest ${currentTheme.isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'} transition-colors hidden sm:block`}
            >
              Sign In
            </button>
            <button
              onClick={() => handleOpenAuth('signin')}
              className={`px-5 py-2.5 ${currentTheme.accentBg} ${currentTheme.accentHoverBg} text-white font-extrabold text-xs tracking-wider uppercase ${currentTheme.buttonRadius} transition-all shadow-lg shadow-indigo-500/20 active:scale-95`}
            >
              Enter Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 text-center max-w-7xl mx-auto flex flex-col items-center">
        
        {/* Intro Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`inline-flex items-center gap-2 px-3 py-1.5 ${currentTheme.isDark ? 'bg-white/05 border-white/10' : 'bg-slate-500/05 border-slate-200'} border rounded-full text-[11px] font-extrabold uppercase tracking-widest ${currentTheme.accentText} mb-8`}
        >
          <span className="flex h-2 w-2 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${currentTheme.isDark ? 'bg-indigo-400' : 'bg-rose-400'} opacity-75`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${currentTheme.isDark ? 'bg-indigo-500' : 'bg-rose-500'}`}></span>
          </span>
          <span>Introducing Clutch AI 2.0 Runway {currentTheme.decorativeSymbol}</span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className={`text-4xl sm:text-6xl md:text-7xl font-black tracking-tight ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} max-w-4xl leading-[1.1] font-display`}
        >
          Stop Missing Deadlines.<br />
          <span className={`text-transparent bg-clip-text bg-gradient-to-r ${currentTheme.accentGradient}`}>
            Start Finishing What Matters.
          </span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className={`mt-6 text-base sm:text-xl ${currentTheme.textMuted} max-w-3xl leading-relaxed font-medium`}
        >
          Clutch AI is your intelligent execution partner that helps you plan, prioritize, and complete tasks before deadlines are missed.
        </motion.p>

        {/* Hero CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <button
            onClick={() => handleOpenAuth('signup')}
            className={`w-full sm:w-auto px-8 py-4 ${currentTheme.accentBg} ${currentTheme.accentHoverBg} text-white font-extrabold text-sm tracking-wider uppercase ${currentTheme.buttonRadius} transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 group hover:-translate-y-0.5 active:translate-y-0`}
          >
            <span>Start Free</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => scrollToSection('demo-anchor')}
            className={`w-full sm:w-auto px-8 py-4 ${currentTheme.isDark ? 'bg-slate-900 border-white/10 hover:bg-slate-850 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'} font-extrabold text-sm tracking-wider uppercase ${currentTheme.buttonRadius} border transition-all flex items-center justify-center gap-2 backdrop-blur-sm`}
          >
            <Play className={`w-4 h-4 ${currentTheme.accentText} fill-current`} />
            <span>Watch Demo</span>
          </button>
        </motion.div>

        {/* Dashboard Preview mockup frame */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className={`w-full mt-16 max-w-5xl ${currentTheme.cardRadius} border ${currentTheme.borderClass} ${currentTheme.isDark ? 'bg-slate-900/40' : 'bg-white/80'} p-4 shadow-2xl backdrop-blur-xl relative overflow-hidden group`}
        >
          {/* Top chrome bar */}
          <div className={`flex items-center justify-between pb-3 border-b ${currentTheme.borderClass} text-xs ${currentTheme.textMuted}`}>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
              <span className="ml-2 font-mono text-[10px]">clutch-dashboard.ai</span>
            </div>
            <div className={`flex items-center gap-2 text-[10px] font-extrabold tracking-widest ${currentTheme.accentBadge} px-2 py-0.5 rounded-full`}>
              <span className={`w-1.5 h-1.5 rounded-full ${currentTheme.isDark ? 'bg-indigo-500' : 'bg-rose-500'} animate-ping`}></span>
              <span>LIVE CLUTCH PARTNER</span>
            </div>
          </div>

          {/* Preview inner content */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4 text-left font-sans">
            {/* Left sidebar info */}
            <div className={`md:col-span-4 ${currentTheme.isDark ? 'bg-slate-950/50' : 'bg-slate-50'} p-4 rounded-2xl border ${currentTheme.borderClass} space-y-4`}>
              <div className={`flex justify-between items-center pb-2 border-b ${currentTheme.borderClass}`}>
                <span className={`text-[10px] uppercase font-black tracking-wider ${currentTheme.textMuted}`}>Active Priority Matrix</span>
                <span className="text-[9px] text-emerald-500 font-mono font-bold">+95% Momentum</span>
              </div>
              <div className={`p-3 rounded-xl border ${currentTheme.isDark ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'} space-y-1`}>
                <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-white">
                  <span>📚 CS304 DBMS Project</span>
                  <span className="text-red-500">CRITICAL</span>
                </div>
                <div className={`h-1 w-full ${currentTheme.isDark ? 'bg-slate-800' : 'bg-slate-200'} rounded-full overflow-hidden`}>
                  <div className={`bg-gradient-to-r ${currentTheme.accentGradient} h-full w-[82%]`}></div>
                </div>
                <p className={`text-[9px] ${currentTheme.textMuted} mt-1`}>Grade Impact: 15% overall. Due Friday.</p>
              </div>
              <div className="space-y-1.5">
                <span className={`text-[9px] uppercase font-bold ${currentTheme.textMuted}`}>Generated Micro-Subtasks</span>
                <div className={`p-2 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} rounded-lg border ${currentTheme.borderClass} flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300`}>
                  <CheckCircle className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                  <span>Establish benchmark schema queries</span>
                </div>
                <div className={`p-2 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} rounded-lg border ${currentTheme.borderClass} flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300`}>
                  <CheckCircle className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                  <span>Execute comparative benchmark test run</span>
                </div>
              </div>
            </div>

            {/* Right main area mock timeline */}
            <div className={`md:col-span-8 ${currentTheme.isDark ? 'bg-slate-950/20' : 'bg-slate-50/50'} p-4 rounded-2xl border ${currentTheme.borderClass} space-y-4`}>
              <div className={`flex justify-between items-center pb-2 border-b ${currentTheme.borderClass}`}>
                <span className={`text-[10px] uppercase font-black tracking-wider ${currentTheme.textMuted}`}>Execution Timeline Blocks</span>
                <span className={`text-xs font-bold ${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>Tuesday, June 30</span>
              </div>

              {/* Grid timeline items */}
              <div className="space-y-2">
                <div className={`p-3 ${currentTheme.isDark ? 'bg-indigo-500/15 border-indigo-500/30' : 'bg-indigo-50/70 border-indigo-100'} rounded-xl flex justify-between items-center`}>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold ${currentTheme.accentText}`}>09:30 AM</span>
                    <div>
                      <span className={`text-xs font-bold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} block`}>🔥 Deep Work Arena: Comparative DBMS Report</span>
                      <span className={`text-[10px] ${currentTheme.textMuted}`}>Personal peak performance hour</span>
                    </div>
                  </div>
                  <span className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 ${currentTheme.accentBadge} rounded`}>Focus Block</span>
                </div>

                <div className={`p-3 ${currentTheme.isDark ? 'bg-white/05' : 'bg-white'} border ${currentTheme.borderClass} rounded-xl flex justify-between items-center opacity-65`}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-slate-400">11:00 AM</span>
                    <div>
                      <span className={`text-xs font-semibold ${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'} block`}>☕ Buffer Break & Mindful Recenter</span>
                      <span className={`text-[10px] ${currentTheme.textMuted} font-medium`}>Bypass afternoon cognitive exhaustion</span>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 rounded">Buffer</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* STATS SECTION */}
      <section className={`${currentTheme.isDark ? 'bg-slate-950/40' : 'bg-slate-100/50'} border-y ${currentTheme.borderClass} py-12 px-4 relative`}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <span className={`text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${currentTheme.accentGradient} font-mono block`}>3.5x</span>
            <span className={`text-xs md:text-sm font-bold ${currentTheme.textMuted} mt-2 block uppercase tracking-wider`}>Procrastination Broken</span>
          </div>
          <div>
            <span className={`text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${currentTheme.accentGradient} font-mono block`}>94.2%</span>
            <span className={`text-xs md:text-sm font-bold ${currentTheme.textMuted} mt-2 block uppercase tracking-wider`}>Deadlines Beat</span>
          </div>
          <div>
            <span className={`text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${currentTheme.accentGradient} font-mono block`}>15m+</span>
            <span className={`text-xs md:text-sm font-bold ${currentTheme.textMuted} mt-2 block uppercase tracking-wider`}>Saved On Daily Planning</span>
          </div>
          <div>
            <span className={`text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${currentTheme.accentGradient} font-mono block`}>7-Day</span>
            <span className={`text-xs md:text-sm font-bold ${currentTheme.textMuted} mt-2 block uppercase tracking-wider`}>Average Focus Streak</span>
          </div>
        </div>

        {/* Social Proof */}
        <div className={`text-center mt-8 text-xs ${currentTheme.textMuted} font-bold uppercase tracking-widest`}>
          Trusted by builders, student engineers, and developers from
          <div className={`flex flex-wrap justify-center gap-6 md:gap-12 mt-4 ${currentTheme.isDark ? 'text-slate-400' : 'text-slate-500'} text-sm font-black`}>
            <span className="hover:text-indigo-500 transition-colors cursor-default">STANFORD</span>
            <span className="hover:text-indigo-500 transition-colors cursor-default">MIT</span>
            <span className="hover:text-indigo-500 transition-colors cursor-default">STRIPE</span>
            <span className="hover:text-indigo-500 transition-colors cursor-default">NOTION</span>
            <span className="hover:text-indigo-500 transition-colors cursor-default">BERKELEY</span>
          </div>
        </div>
      </section>

      {/* ANCHOR FOR DEMO SCROLL */}
      <div id="demo-anchor"></div>

      {/* DETAILED FEATURES (BENTO GRID STYLE) */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accentText}`}>Intelligent Architecture</span>
          <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>Engineered to Solve Starting Paralysis</h2>
          <p className={`${currentTheme.textMuted} text-sm sm:text-base font-medium`}>
            Clutch AI doesn't just display lists. It analyzes cognitive friction, structures deliverables, and coaches you to the finish line.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Feature 1 - Inbox screenshot scanning */}
          <div className={`md:col-span-8 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} p-8 flex flex-col justify-between relative overflow-hidden group hover:border-indigo-500/30 transition-all backdrop-blur-md`}>
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/15 transition-all"></div>
            <div className="space-y-4">
              <div className={`w-12 h-12 rounded-2xl ${currentTheme.isDark ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-150'} border flex items-center justify-center ${currentTheme.accentText}`}>
                <Target className="w-6 h-6" />
              </div>
              <h3 className={`text-xl sm:text-2xl font-extrabold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>Zero-Type Screenshot Inbox</h3>
              <p className={`${currentTheme.textMuted} text-xs sm:text-sm leading-relaxed max-w-lg`}>
                Upload a portal screenshot, a PDF syllabus, or write a rough idea. Gemini Vision parses structural criteria, automatically extracting dates, point weightages, and core subtasks.
              </p>
            </div>
            
            {/* Visual demo layout */}
            <div className={`mt-8 p-4 ${currentTheme.isDark ? 'bg-slate-950/70 border-white/05' : 'bg-slate-50 border-slate-100'} border rounded-2xl font-mono text-[11px] ${currentTheme.accentText} flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span>
                <span>syllabus_week_4.png parsed successfully</span>
              </div>
              <span className="text-slate-400 text-[10px]">1200ms</span>
            </div>
          </div>

          {/* Feature 2 - Risk forecaster */}
          <div className={`md:col-span-4 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} p-8 flex flex-col justify-between relative overflow-hidden group hover:border-orange-500/30 transition-all backdrop-blur-md`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/05 rounded-full blur-2xl pointer-events-none"></div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-550 dark:text-orange-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className={`text-xl font-extrabold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>Risk Forecaster</h3>
              <p className={`${currentTheme.textMuted} text-xs leading-relaxed`}>
                Calculates assignment danger scores early, predicting failure zones due to fatigue or overlapping classes, scheduling defensive buffer times automatically.
              </p>
            </div>
            <div className={`mt-6 p-4 ${currentTheme.isDark ? 'bg-orange-500/05 border-orange-500/20' : 'bg-orange-50 border-orange-100'} rounded-2xl text-center border`}>
              <span className="text-2xl font-black text-orange-550 dark:text-orange-400 font-mono">82%</span>
              <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider block mt-1">High Risk of Postponement</span>
            </div>
          </div>

          {/* Feature 3 - Excuse killer */}
          <div className={`md:col-span-4 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} p-8 flex flex-col justify-between relative overflow-hidden group hover:border-sky-500/30 transition-all backdrop-blur-md`}>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-550 dark:text-sky-450">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className={`text-xl font-extrabold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>Active Excuse Killer</h3>
              <p className={`${currentTheme.textMuted} text-xs leading-relaxed`}>
                Postponing tasks blocks your momentum. Clutch AI asks why, and if you're stuck, splits the work into ultra-clear, simple micro-steps that require minimal energy to begin.
              </p>
            </div>
            <div className={`mt-6 p-3 ${currentTheme.isDark ? 'bg-sky-500/05 border-sky-500/20' : 'bg-sky-50 border-sky-100'} border rounded-xl flex items-center justify-between text-xs text-sky-600 dark:text-sky-300`}>
              <span>"I don't know where to start."</span>
              <ArrowRight className="w-4 h-4 text-sky-450 shrink-0" />
            </div>
          </div>

          {/* Feature 4 - Rescue Runway */}
          <div className={`md:col-span-8 ${currentTheme.isDark ? 'bg-slate-900/50' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} p-8 flex flex-col justify-between relative overflow-hidden group hover:border-emerald-500/30 transition-all backdrop-blur-md`}>
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-550 dark:text-emerald-450">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className={`text-xl sm:text-2xl font-extrabold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>The Rescue Runway Sandbox</h3>
              <p className={`${currentTheme.textMuted} text-xs sm:text-sm leading-relaxed max-w-lg`}>
                Enter an immersive, dedicated workspace that compiles resources, timelines, and a fully customizable pre-written starter template inside an editable sandbox. It eliminates starting friction entirely.
              </p>
            </div>
            
            <div className="mt-8 grid grid-cols-3 gap-2.5">
              <div className={`p-3 ${currentTheme.isDark ? 'bg-slate-950/80 border-white/05' : 'bg-slate-50 border-slate-150'} border rounded-xl text-center`}>
                <span className="text-[10px] font-bold block uppercase text-slate-400">1. Checklist</span>
                <span className={`text-xs ${currentTheme.isDark ? 'text-white' : 'text-slate-800'} font-semibold mt-1 block`}>Active</span>
              </div>
              <div className={`p-3 ${currentTheme.isDark ? 'bg-slate-950/80 border-white/05' : 'bg-slate-50 border-slate-150'} border rounded-xl text-center`}>
                <span className="text-[10px] font-bold block uppercase text-slate-400">2. Resources</span>
                <span className={`text-xs ${currentTheme.isDark ? 'text-white' : 'text-slate-800'} font-semibold mt-1 block`}>Compiled</span>
              </div>
              <div className={`p-3 ${currentTheme.isDark ? 'bg-slate-950/80 border-white/05' : 'bg-slate-50 border-slate-150'} border rounded-xl text-center`}>
                <span className="text-[10px] font-bold block uppercase text-slate-400">3. Workspace</span>
                <span className={`text-xs ${currentTheme.isDark ? 'text-white' : 'text-slate-800'} font-semibold mt-1 block`}>Editable</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS SECTION (CHRONOLOGICAL TIMELINE) */}
      <section id="how-it-works" className={`py-24 ${currentTheme.isDark ? 'bg-slate-950/40' : 'bg-slate-100/30'} border-y ${currentTheme.borderClass} px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accentText}`}>Chronological Workflow</span>
            <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>How Clutch AI Restructures Your Day</h2>
            <p className={`${currentTheme.textMuted} text-sm font-medium`}>
              We replace chaotic, unprioritized to-do lists with a structural execution system that predicts and neutralizes friction.
            </p>
          </div>

          {/* Chronological steps with connectors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            
            {/* Step 1 */}
            <div className={`space-y-4 p-6 ${currentTheme.isDark ? 'bg-slate-900/30' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} relative`}>
              <div className={`absolute -top-4 -left-4 w-10 h-10 rounded-full ${currentTheme.isDark ? 'bg-indigo-500' : 'bg-rose-500'} text-white font-black flex items-center justify-center text-sm shadow-md`}>
                1
              </div>
              <h3 className={`text-lg font-bold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} pt-2`}>AI Capture & Vision Extraction</h3>
              <p className={`text-xs ${currentTheme.textMuted} leading-relaxed`}>
                Drop assignment screenshots or course schedules. Clutch AI uses Gemini Vision to instantly extract grading percentages, tasks, and actual due dates automatically.
              </p>
            </div>

            {/* Step 2 */}
            <div className={`space-y-4 p-6 ${currentTheme.isDark ? 'bg-slate-900/30' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} relative`}>
              <div className={`absolute -top-4 -left-4 w-10 h-10 rounded-full ${currentTheme.isDark ? 'bg-purple-500' : 'bg-amber-500'} text-white font-black flex items-center justify-center text-sm shadow-md`}>
                2
              </div>
              <h3 className={`text-lg font-bold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} pt-2`}>Intelligent Risk Scoring</h3>
              <p className={`text-xs ${currentTheme.textMuted} leading-relaxed`}>
                Our Risk engine evaluates danger metrics based on energy curves. If procrastination risk peaks, the coach schedules defensive focus time and buffers proactively.
              </p>
            </div>

            {/* Step 3 */}
            <div className={`space-y-4 p-6 ${currentTheme.isDark ? 'bg-slate-900/30' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} relative`}>
              <div className={`absolute -top-4 -left-4 w-10 h-10 rounded-full bg-sky-500 text-white font-black flex items-center justify-center text-sm shadow-md`}>
                3
              </div>
              <h3 className={`text-lg font-bold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} pt-2`}>Immersive Rescue Sandbox</h3>
              <p className={`text-xs ${currentTheme.textMuted} leading-relaxed`}>
                Feeling stuck? The Runway provides instant subtasks, documentation templates, and references in an distraction-free sandbox. Complete the goal, boost your momentum.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accentText}`}>Validated Outcomes</span>
          <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>Conquering Procrastination Everyday</h2>
          <p className={`${currentTheme.textMuted} text-sm font-medium`}>
            Read stories from student developers and modern professionals who use Clutch AI to keep their focus intact.
          </p>
        </div>

        {/* Grid cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test, index) => (
            <div key={index} className={`p-6 ${currentTheme.isDark ? 'bg-slate-900/40' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} space-y-4 flex flex-col justify-between backdrop-blur-md hover:border-indigo-500/20 transition-all`}>
              <div className="space-y-3">
                {/* Stars */}
                <div className="flex gap-1">
                  {[...Array(test.stars)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className={`text-xs sm:text-sm ${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'} italic leading-relaxed`}>
                  "{test.text}"
                </p>
              </div>

              {/* Author */}
              <div className={`flex items-center gap-3 pt-4 border-t ${currentTheme.borderClass}`}>
                <img 
                  src={test.avatar} 
                  alt={test.name} 
                  referrerPolicy="no-referrer" 
                  className={`w-10 h-10 rounded-full ${currentTheme.isDark ? 'bg-slate-800' : 'bg-slate-200'} object-cover border ${currentTheme.borderClass}`} 
                />
                <div>
                  <span className={`text-xs font-extrabold ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} block`}>{test.name}</span>
                  <span className={`text-[10px] ${currentTheme.textMuted} font-bold tracking-tight block`}>{test.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING SECTION (DEMO ONLY) */}
      <section id="pricing" className={`py-24 ${currentTheme.isDark ? 'bg-slate-950/40' : 'bg-slate-100/30'} border-y ${currentTheme.borderClass} px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-7xl mx-auto space-y-16">
          
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accentText} font-mono`}>Fair Subscription</span>
            <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>Transparent Pricing Built for Builders</h2>
            <p className={`${currentTheme.textMuted} text-sm font-medium`}>
              Choose the level of focus you need. Unlock unlimited AI Vision uploads, stress forecasts, and sandbox files.
            </p>

            {/* Billing period toggle */}
            <div className={`inline-flex items-center gap-1.5 p-1 ${currentTheme.isDark ? 'bg-white/05' : 'bg-white'} border ${currentTheme.borderClass} rounded-xl mt-4`}>
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-extrabold tracking-wide uppercase transition-all ${
                  billingPeriod === 'monthly' ? `${currentTheme.accentBg} text-white shadow` : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod('yearly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-extrabold tracking-wide uppercase transition-all flex items-center gap-1 ${
                  billingPeriod === 'yearly' ? `${currentTheme.accentBg} text-white shadow` : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
                }`}
              >
                <span>Yearly</span>
                <span className="text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded font-black font-sans uppercase">Save 20%</span>
              </button>
            </div>
          </div>

          {/* Pricing cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            
            {/* Plan 1 */}
            <div className={`p-8 ${currentTheme.isDark ? 'bg-slate-900/40' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} flex flex-col justify-between backdrop-blur-md hover:border-indigo-500/10 transition-all`}>
              <div className="space-y-4">
                <span className={`text-xs font-extrabold uppercase tracking-widest ${currentTheme.textMuted}`}>Starter Core</span>
                <h3 className={`text-2xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>Free Forever</h3>
                <p className={`${currentTheme.textMuted} text-xs leading-relaxed`}>
                  Basic sync and 5 vision-screenshot uploads a month to test core task prioritization workflows.
                </p>
                <div className={`pt-4 space-y-2.5 text-xs ${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>5 vision screenshot scans/mo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>Focus session timers</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.isDark ? 'text-slate-800' : 'text-slate-200'} shrink-0`} />
                    <span className="line-through">Intelligent risk predictions</span>
                  </div>
                </div>
              </div>
              <button onClick={() => handleOpenAuth('signup')} className={`w-full mt-8 py-3 ${currentTheme.isDark ? 'bg-white/05 hover:bg-white/10 text-slate-300' : 'bg-slate-150 hover:bg-slate-200 text-slate-800'} hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-xl border ${currentTheme.borderClass} transition-colors`}>
                Start Free Core
              </button>
            </div>

            {/* Plan 2 - Highlighted */}
            <div className={`p-8 ${currentTheme.isDark ? 'bg-slate-900' : 'bg-white'} border-2 ${currentTheme.isDark ? 'border-indigo-500/40' : 'border-pink-500/40'} ${currentTheme.cardRadius} flex flex-col justify-between relative shadow-2xl shadow-indigo-600/10`}>
              <div className={`absolute -top-3.5 left-1/2 transform -translate-x-1/2 ${currentTheme.accentBg} text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full shadow-md`}>
                ⭐ Most Popular Focus Plan
              </div>
              <div className="space-y-4 pt-2">
                <span className={`text-xs font-extrabold uppercase tracking-widest ${currentTheme.accentText}`}>Pro Runner</span>
                <h3 className={`text-2xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>
                  ${billingPeriod === 'monthly' ? '12' : '9'}<span className="text-xs font-medium text-slate-400"> / mo</span>
                </h3>
                <p className={`${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'} text-xs leading-relaxed font-medium`}>
                  Unlimited visions, advanced excuse killer support, predictive danger metrics, and editable rescue templates.
                </p>
                <div className={`pt-4 space-y-2.5 text-xs ${currentTheme.isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span><strong>Unlimited</strong> AI Vision extractions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>Real-time Risk Forecaster</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>Excuse Killer subtasks generator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>Rescue template sandboxes</span>
                  </div>
                </div>
              </div>
              <button onClick={() => handleOpenAuth('signup')} className={`w-full mt-8 py-3 ${currentTheme.accentBg} ${currentTheme.accentHoverBg} text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-md shadow-indigo-500/20`}>
                Go Pro Instant Access
              </button>
            </div>

            {/* Plan 3 */}
            <div className={`p-8 ${currentTheme.isDark ? 'bg-slate-900/40' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} flex flex-col justify-between backdrop-blur-md hover:border-indigo-500/10 transition-all`}>
              <div className="space-y-4">
                <span className={`text-xs font-extrabold uppercase tracking-widest ${currentTheme.textMuted}`}>Enterprise Team</span>
                <h3 className={`text-2xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'}`}>
                  ${billingPeriod === 'monthly' ? '49' : '39'}<span className="text-xs font-medium text-slate-400"> / mo</span>
                </h3>
                <p className={`${currentTheme.textMuted} text-xs leading-relaxed`}>
                  Connect multiple calendars, share focus rooms, custom LMS integrations, and advanced executive coach assistance.
                </p>
                <div className={`pt-4 space-y-2.5 text-xs ${currentTheme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>All Pro Runner features</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>LMS Canvas / Portal Sync</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${currentTheme.accentText} shrink-0`} />
                    <span>Shared focus visualizer maps</span>
                  </div>
                </div>
              </div>
              <button onClick={() => handleOpenAuth('signup')} className={`w-full mt-8 py-3 ${currentTheme.isDark ? 'bg-white/05 hover:bg-white/10 text-slate-300' : 'bg-slate-150 hover:bg-slate-200 text-slate-800'} hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-xl border ${currentTheme.borderClass} transition-colors`}>
                Contact Enterprise
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accentText}`}>Common Questions</span>
          <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>Clutch FAQ</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className={`${currentTheme.isDark ? 'bg-slate-900/30' : 'bg-white'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} overflow-hidden transition-all duration-300`}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className={`w-full p-5 text-left flex items-center justify-between font-bold text-xs sm:text-sm ${currentTheme.isDark ? 'text-white hover:bg-white/02' : 'text-slate-800 hover:bg-slate-50'} transition-colors uppercase tracking-wider`}
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 ${currentTheme.accentText} transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className={`p-5 pt-0 border-t ${currentTheme.borderClass} text-xs sm:text-sm ${currentTheme.textMuted} leading-relaxed font-medium`}>
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CALL TO ACTION (CTA) HERO */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative overflow-hidden">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none`}></div>
        <div className={`p-12 md:p-16 ${currentTheme.isDark ? 'bg-slate-900/40' : 'bg-white/90 shadow-xl'} border ${currentTheme.borderClass} ${currentTheme.cardRadius} space-y-8 max-w-4xl mx-auto backdrop-blur-xl relative`}>
          <h2 className={`text-3xl sm:text-5xl font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} leading-tight font-display`}>
            Conquer Your Overwhelm.<br />
            Sign in to Clutch AI today.
          </h2>
          <p className={`${currentTheme.textMuted} text-sm max-w-lg mx-auto font-medium`}>
            Join thousands of student developers, computer engineers, and high-performance freelancers completing projects with absolute flow momentum.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => handleOpenAuth('signup')}
              className={`w-full sm:w-auto px-8 py-4 ${currentTheme.accentBg} ${currentTheme.accentHoverBg} text-white font-extrabold text-xs tracking-wider uppercase ${currentTheme.buttonRadius} transition-all shadow-xl shadow-indigo-600/20`}
            >
              Start Free Core Trial
            </button>
            <button
              onClick={onLogin}
              className={`w-full sm:w-auto px-8 py-4 ${currentTheme.isDark ? 'bg-white/05 hover:bg-white/10 text-slate-300' : 'bg-slate-150 hover:bg-slate-200 text-slate-800'} font-extrabold text-xs tracking-wider uppercase ${currentTheme.buttonRadius} border ${currentTheme.borderClass} transition-colors`}
            >
              Guest Demo Mode
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={`border-t ${currentTheme.borderClass} ${currentTheme.isDark ? 'bg-slate-950' : 'bg-slate-50'} px-4 md:px-8 py-12 text-center text-xs text-slate-500 space-y-6`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-6 h-6 ${currentTheme.buttonRadius} ${currentTheme.accentBg} flex items-center justify-center`}>
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className={`text-sm font-black ${currentTheme.isDark ? 'text-white' : 'text-slate-900'} font-display`}>
              CLUTCH <span className={currentTheme.accentText}>AI</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-6 text-slate-400 font-bold uppercase tracking-widest text-[10px]">
            <button onClick={() => scrollToSection('features')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">How It Works</button>
            <button onClick={() => scrollToSection('pricing')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">Pricing</button>
            <button onClick={() => scrollToSection('faq')} className="hover:text-indigo-500 dark:hover:text-white transition-colors">FAQ</button>
          </div>

          <p>© {new Date().getFullYear()} Clutch AI Inc. All rights reserved.</p>
        </div>
      </footer>

      {/* AUTHENTICATION MODAL */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-md p-8 ${currentTheme.isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} border ${currentTheme.cardRadius} shadow-2xl z-10 overflow-hidden backdrop-blur-xl`}
            >
              {/* Glowing Background Orbs inside modal */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                <div className={`absolute top-[-10%] right-[-10%] w-48 h-48 rounded-full ${currentTheme.orb1} blur-[60px] opacity-40`} />
                <div className={`absolute bottom-[-10%] left-[-10%] w-48 h-48 rounded-full ${currentTheme.orb2} blur-[60px] opacity-40`} />
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowAuthModal(false)}
                className={`absolute top-4 right-4 p-2 ${currentTheme.isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-950'} rounded-lg transition-colors`}
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title & Header */}
              <div className="text-center space-y-2 mb-6">
                <div className="inline-flex items-center gap-1.5 justify-center">
                  <div className={`w-6 h-6 rounded-lg ${currentTheme.accentBg} flex items-center justify-center`}>
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="font-black text-sm tracking-widest uppercase font-display">Clutch AI</span>
                </div>
                <h3 className="text-xl font-black tracking-tight font-display">
                  {authMode === 'signin' ? 'Welcome Back' : 'Create Student Account'}
                </h3>
                <p className={`text-xs ${currentTheme.textMuted}`}>
                  {authMode === 'signin' ? 'Log in to sync your intelligent runway schedule' : 'Sign up to rescue your high-grade projects'}
                </p>
              </div>

              {/* Tabs */}
              <div className={`flex p-1 mb-6 rounded-xl ${currentTheme.isDark ? 'bg-white/05 border-white/05' : 'bg-slate-100 border-slate-200/50'} border`}>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setAuthError(null); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    authMode === 'signin'
                      ? `${currentTheme.isDark ? 'bg-slate-850 text-white' : 'bg-white text-slate-900 shadow-sm'}`
                      : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signup'); setAuthError(null); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    authMode === 'signup'
                      ? `${currentTheme.isDark ? 'bg-slate-850 text-white' : 'bg-white text-slate-900 shadow-sm'}`
                      : `${currentTheme.textMuted} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Error Notice */}
              {authError && (
                <div className="flex items-start gap-2 p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium">{authError}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'signup' && (
                  <div className="space-y-1">
                    <label className={`text-[10px] font-black uppercase tracking-wider ${currentTheme.textMuted}`}>Full Name</label>
                    <div className="relative">
                      <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${currentTheme.textMuted}`} />
                      <input
                        type="text"
                        placeholder="Sophia Martinez"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs font-medium border transition-all outline-none ${
                          currentTheme.isDark
                            ? 'bg-white/03 border-white/10 text-white focus:border-indigo-500 focus:bg-white/05'
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 focus:bg-white'
                        }`}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className={`text-[10px] font-black uppercase tracking-wider ${currentTheme.textMuted}`}>Email Address</label>
                  <div className="relative">
                    <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${currentTheme.textMuted}`} />
                    <input
                      type="email"
                      placeholder="sophia@stanford.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs font-medium border transition-all outline-none ${
                        currentTheme.isDark
                          ? 'bg-white/03 border-white/10 text-white focus:border-indigo-500 focus:bg-white/05'
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 focus:bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className={`text-[10px] font-black uppercase tracking-wider ${currentTheme.textMuted}`}>Password</label>
                  <div className="relative">
                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${currentTheme.textMuted}`} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-10 pr-10 py-3 rounded-xl text-xs font-medium border transition-all outline-none ${
                        currentTheme.isDark
                          ? 'bg-white/03 border-white/10 text-white focus:border-indigo-500 focus:bg-white/05'
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors`}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className={`w-full py-3.5 ${currentTheme.accentBg} ${currentTheme.accentHoverBg} text-white font-extrabold text-xs tracking-wider uppercase ${currentTheme.buttonRadius} transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2`}
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>{authMode === 'signin' ? 'Sign In to Dashboard' : 'Create Free Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Or divider for Google Sign In */}
              <div className="relative my-4 text-center">
                <hr className={currentTheme.isDark ? 'border-white/05' : 'border-slate-100'} />
                <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 text-[9px] font-bold uppercase tracking-widest ${currentTheme.isDark ? 'bg-slate-900 text-slate-500' : 'bg-white text-slate-400'}`}>
                  Or continue with
                </span>
              </div>

              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className={`w-full py-3 flex items-center justify-center gap-2.5 font-extrabold text-xs tracking-wider uppercase border transition-all ${currentTheme.buttonRadius} ${
                  currentTheme.isDark 
                    ? 'bg-white/03 hover:bg-white/08 text-slate-200 border-white/08 hover:text-white' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
                }`}
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.92-2.77 3.51-4.51 6.76-4.51z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.28 1.48-1.12 2.74-2.38 3.58l3.7 2.87c2.16-1.99 3.41-4.91 3.41-8.6z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.24 14.55c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3L1.39 7.56C.5 9.36 0 11.4 0 12.5s.5 3.14 1.39 4.94l3.85-2.89z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.25 0-5.84-1.74-6.76-4.51L1.39 16.8c1.98 3.89 5.96 6.56 10.61 6.56z"
                  />
                </svg>
                <span>Google Sign In</span>
              </button>

              {/* Divider */}
              <div className="relative my-6 text-center">
                <hr className={currentTheme.isDark ? 'border-white/10' : 'border-slate-200'} />
                <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 text-[10px] font-bold uppercase tracking-widest ${currentTheme.isDark ? 'bg-slate-900 text-slate-500' : 'bg-white text-slate-400'}`}>
                  Or Sandbox Mode
                </span>
              </div>

              {/* Guest Login Bypass */}
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  onLogin();
                }}
                className={`w-full py-3 ${currentTheme.isDark ? 'bg-white/05 hover:bg-white/10 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'} border ${currentTheme.borderClass} font-extrabold text-xs tracking-wider uppercase ${currentTheme.buttonRadius} transition-colors`}
              >
                Continue as Guest (Simulated Demo)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
