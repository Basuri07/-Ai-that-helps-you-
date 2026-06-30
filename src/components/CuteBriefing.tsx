import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Smile, RefreshCw, Coffee, Star, MessageCircle, Wifi, ShieldAlert } from 'lucide-react';
import { Task } from '../types';
import { Theme } from '../themeConfig';

interface CuteBriefingProps {
  tasks: Task[];
  currentTheme: Theme;
}

export default function CuteBriefing({ tasks, currentTheme }: CuteBriefingProps) {
  const [briefingText, setBriefingText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [heartsCount, setHeartsCount] = useState<number>(0);
  const [isBouncing, setIsBouncing] = useState<boolean>(false);
  const [clutchyExpression, setClutchyExpression] = useState<'happy' | 'excited' | 'sleepy' | 'hearteyes'>('happy');
  const [briefingSource, setBriefingSource] = useState<'gemini' | 'offline'>('offline');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  useEffect(() => {
    // Keep date updated every minute in case the user leaves the tab open overnight
    const dateInterval = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);
    return () => clearInterval(dateInterval);
  }, []);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
  const dayNumber = currentDate.toLocaleDateString('en-US', { day: 'numeric' });
  const fullDateString = currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // Compute a task signature to only trigger API requests when the tasks actually change
  const activeTasks = (tasks || []).filter(t => !t.completed);
  const taskSignature = activeTasks.map(t => `${t.id}-${t.title}`).join('|');

  const fetchBriefing = async (forceRefresh = false) => {
    setLoading(true);
    setIsBouncing(true);
    setClutchyExpression('excited');

    // 1. Check local cache first
    try {
      const cached = localStorage.getItem('clutchy_briefing_cache');
      if (cached && !forceRefresh) {
        const parsed = JSON.parse(cached);
        // Only use cache if the task signature matches and it's less than 15 minutes old
        const isFresh = Date.now() - parsed.timestamp < 15 * 60 * 1000;
        if (parsed.signature === taskSignature && isFresh) {
          setBriefingText(parsed.text);
          setBriefingSource(parsed.source || 'gemini');
          setLoading(false);
          setTimeout(() => {
            setIsBouncing(false);
            setClutchyExpression('happy');
          }, 400);
          return;
        }
      }
    } catch (cacheError) {
      console.warn('Cache read error:', cacheError);
    }

    // 2. Fetch from server
    try {
      const response = await fetch('/api/gemini/cute-briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, formattedDate: fullDateString }),
      });
      const data = await response.json();
      if (data.success && data.briefing) {
        setBriefingText(data.briefing);
        const sourceVal = (data.source === 'gemini') ? 'gemini' : 'offline';
        setBriefingSource(sourceVal);

        // Write to cache
        try {
          localStorage.setItem('clutchy_briefing_cache', JSON.stringify({
            signature: taskSignature,
            text: data.briefing,
            source: sourceVal,
            timestamp: Date.now()
          }));
        } catch (cacheWriteErr) {
          console.warn('Cache write error:', cacheWriteErr);
        }
      } else {
        throw new Error('Fallback required');
      }
    } catch (e) {
      console.warn('Cute Briefing API fetch failed or rate-limited, using local simulated generator:', e);
      setBriefingSource('offline');
      // Fallback generator locally
      if (activeTasks.length === 0) {
        setBriefingText(`Hewwo, my sweet sunshine! Clutchy here, your cute lil' execution helper! 🐾 Happy ${dayName}! *yawns and stretches* Yay, your inbox is completely empty! 💖 That is so pawsome, my precious superstar! Let's take a cute little nap together, or add a shiny new goal to get ahead! You're doing amazing! 🌸✨`);
      } else {
        const top = activeTasks[0];
        const count = activeTasks.length;
        const templates = [
          `Hewwo, my sweet sunshine! Clutchy here on this lovely ${dayName}! 🐾 *boops your nose* We have ${count} super-important goals to crush today, my lovely star! My ultra-pawsome sensors show that **${top.title}** is our absolute golden task of the day! 🌟 Let's agree to work on it for just 10 tiny minutes, okay? Clutchy is cheering with shiny pink pom-poms for you! You got this! 📣💖`,
          `Hiya, my darling cupcake! Happy ${dayName}! *purrs softly and offers a tiny warm cookie* 🍪 Clutchy has analyzed our runway and we have ${count} missions, precious buddy! Let's tackle **${top.title}** first! It feels a bit big, but if we slice it into tiny mouse-sized pieces, we'll devour it in no time! *happy tail wiggles* Let's start now and make today super-duper productive! 🌈✨`,
          `Oh, hewwo, my lovely honeybee! 😸 Happy ${dayName}! Clutchy is so happy to see you back on the runway! ✈️ We have ${count} goals, but let's focus all our laser cat-toy energy on **${top.title}** right now, my sweet marshmallow! *bounces enthusiastically* Just start with writing the first line or opening the file. Clutchy is sitting right here on your keyboard cheering you on! 🌸⚡`
        ];
        const index = (top.title.length) % templates.length;
        setBriefingText(templates[index]);
      }
    } finally {
      setLoading(false);
      setTimeout(() => {
        setIsBouncing(false);
        setClutchyExpression('happy');
      }, 800);
    }
  };

  useEffect(() => {
    fetchBriefing();
  }, [taskSignature]);

  const handlePetClutchy = () => {
    setHeartsCount(prev => prev + 1);
    setIsBouncing(true);
    setClutchyExpression('hearteyes');
    setTimeout(() => {
      setIsBouncing(false);
      setClutchyExpression('happy');
    }, 600);
  };

  const handleOfferCookie = () => {
    setIsBouncing(true);
    setClutchyExpression('excited');
    setHeartsCount(prev => prev + 3);
    setTimeout(() => {
      setIsBouncing(false);
      setClutchyExpression('happy');
    }, 800);
  };

  // Render a lovely custom SVG character for Clutchy based on expression
  const renderClutchyAvatar = () => {
    let eyes = (
      <g>
        <circle cx="35" cy="45" r="4" fill="currentColor" />
        <circle cx="65" cy="45" r="4" fill="currentColor" />
        {/* Adorable blush */}
        <ellipse cx="28" cy="50" rx="4" ry="2" fill="#FFAEC9" />
        <ellipse cx="72" cy="50" rx="4" ry="2" fill="#FFAEC9" />
      </g>
    );

    if (clutchyExpression === 'excited') {
      eyes = (
        <g>
          {/* Sparkly squint eyes */}
          <path d="M 31 42 L 35 46 L 31 50" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M 69 42 L 65 46 L 69 50" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="28" cy="50" rx="5" ry="2.5" fill="#FFAEC9" />
          <ellipse cx="72" cy="50" rx="5" ry="2.5" fill="#FFAEC9" />
        </g>
      );
    } else if (clutchyExpression === 'hearteyes') {
      eyes = (
        <g>
          {/* Cute hearts for eyes */}
          <path d="M 35 48 C 30 40 40 40 35 48 M 35 48 C 40 40 30 40 35 48" fill="#FF4B72" />
          <text x="28" y="48" fontSize="12" fill="#FF4B72">❤️</text>
          <text x="58" y="48" fontSize="12" fill="#FF4B72">❤️</text>
          <ellipse cx="28" cy="52" rx="4" ry="2" fill="#FFAEC9" />
          <ellipse cx="72" cy="52" rx="4" ry="2" fill="#FFAEC9" />
        </g>
      );
    } else if (clutchyExpression === 'sleepy') {
      eyes = (
        <g>
          {/* Sleepy curved lines */}
          <path d="M 30 46 Q 35 50 40 46" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 60 46 Q 65 50 70 46" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    }

    return (
      <svg viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-md">
        {/* Ears */}
        <path d="M 15 30 L 35 15 L 40 35 Z" fill={currentTheme.isDark ? '#4338CA' : '#6366F1'} />
        <path d="M 85 30 L 65 15 L 60 35 Z" fill={currentTheme.isDark ? '#4338CA' : '#6366F1'} />
        {/* Inner Ears */}
        <path d="M 20 28 L 32 18 L 35 31 Z" fill="#FFAEC9" />
        <path d="M 80 28 L 68 18 L 65 31 Z" fill="#FFAEC9" />
        {/* Head */}
        <circle cx="50" cy="50" r="35" fill={currentTheme.isDark ? '#312E81' : '#E0E7FF'} stroke={currentTheme.isDark ? '#4338CA' : '#C7D2FE'} strokeWidth="3" />
        {/* Eyes & Blush */}
        {eyes}
        {/* Cute Kitty Mouth */}
        <path d="M 46 56 Q 50 59 54 56 Q 58 59 62 56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        {/* Tiny nose */}
        <polygon points="48,53 52,53 50,55" fill="#FFAEC9" />
        {/* Cheerful Collar with golden bell */}
        <rect x="35" y="80" width="30" height="6" rx="3" fill="#EF4444" />
        <circle cx="50" cy="85" r="5" fill="#FBBF24" />
      </svg>
    );
  };

  // Helper to highlight markdown-like bold text inside briefing text
  const formatBriefingText = (text: string) => {
    if (!text) return '';
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="text-indigo-600 dark:text-indigo-400 font-extrabold px-1 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`relative p-5 md:p-6 ${
        currentTheme.isDark 
          ? 'bg-slate-900/60 border-white/05 shadow-indigo-950/20' 
          : 'bg-indigo-50/20 border-indigo-100/50 shadow-indigo-100/10'
      } border ${currentTheme.cardRadius} shadow-lg backdrop-blur-md overflow-hidden`}
    >
      {/* Sparkly decorative floating elements */}
      <div className="absolute top-2 right-2 flex gap-1 pointer-events-none opacity-40">
        <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
        <Star className="w-3.5 h-3.5 text-yellow-400 animate-bounce" />
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 md:gap-6 relative z-10">
        {/* Mascot Column */}
        <div className="flex flex-col items-center shrink-0">
          <motion.div
            animate={isBouncing ? { y: [-10, 0, -5, 0] } : { y: [0, -3, 0] }}
            transition={isBouncing ? { duration: 0.6 } : { repeat: Infinity, duration: 4, ease: "easeInOut" }}
            onClick={handlePetClutchy}
            className="cursor-pointer relative group"
            title="Tap to pet Clutchy! 🐾"
          >
            {renderClutchyAvatar()}
            
            {/* Hover tooltip */}
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] py-0.5 px-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              Pet me! 🐾
            </span>
          </motion.div>

          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-100/80 dark:bg-indigo-950/60 dark:text-indigo-300 px-2.5 py-0.5 rounded-full">
              CLUTCHY AI
            </span>
          </div>

          {/* Adorable Mini Tear-off Calendar */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`mt-2.5 w-16 h-18 rounded-xl border overflow-hidden flex flex-col text-center shadow-md hover:shadow-indigo-500/10 hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              currentTheme.isDark 
                ? 'bg-slate-950/80 border-white/10 shadow-indigo-950/40' 
                : 'bg-white border-indigo-100/60 shadow-indigo-100/30'
            }`}
            title={`Today is ${fullDateString}! 🌸`}
          >
            <div className="bg-red-500 text-white text-[8px] font-black uppercase py-0.5 tracking-widest select-none">
              {monthName}
            </div>
            <div className="flex-1 flex flex-col justify-center leading-none p-1">
              <span className={`text-xl font-black tracking-tight ${currentTheme.isDark ? 'text-white' : 'text-slate-800'}`}>
                {dayNumber}
              </span>
              <span className={`text-[8px] font-black uppercase tracking-wider mt-0.5 ${currentTheme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {dayName.slice(0, 3)}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Conversation / Briefing bubble */}
        <div className="flex-1 space-y-3.5 w-full">
          <div className="relative">
            {/* Bubble arrow pointing left on desktop, top on mobile */}
            <div className={`hidden sm:block absolute left-[-10px] top-7 w-4 h-4 rotate-45 border-l border-b ${
              currentTheme.isDark ? 'bg-slate-950/40 border-white/05' : 'bg-white border-indigo-100/30'
            }`} />

            <div className={`p-4 md:p-5 rounded-2xl ${
              currentTheme.isDark 
                ? 'bg-slate-950/40 border-white/05 text-slate-200' 
                : 'bg-white border-indigo-100/40 text-slate-700 shadow-sm'
            } border text-xs md:text-sm font-medium leading-relaxed`}>
              
              <div className="flex items-center gap-1.5 mb-2 text-indigo-600 dark:text-indigo-400 font-black uppercase text-[10px] tracking-wider">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Mascot Morning Briefing</span>

                {/* Live connection badge */}
                {!loading && (
                  briefingSource === 'gemini' ? (
                    <span className="ml-auto text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 dark:bg-indigo-500/20 flex items-center gap-1 select-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                      Gemini Live ✨
                    </span>
                  ) : (
                    <span className="ml-auto text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20 flex items-center gap-1 select-none" title="Running smoothly on Clutchy's local core logic.">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Offline Buddy Mode 🐾
                    </span>
                  )
                )}
              </div>

              {loading ? (
                <div className="flex items-center gap-2.5 py-2 text-slate-400 dark:text-slate-500">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                  <span className="font-semibold italic">Clutchy is analyzing your runway tasks... 🐾</span>
                </div>
              ) : (
                <p className="whitespace-pre-line leading-relaxed">
                  {formatBriefingText(briefingText)}
                </p>
              )}
            </div>
          </div>

          {/* Interaction Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-indigo-100/20 dark:border-white/05">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePetClutchy}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white/50 hover:bg-pink-50 hover:text-pink-600 dark:bg-slate-950/30 dark:hover:bg-pink-950/10 dark:hover:text-pink-400 border border-slate-200/50 dark:border-white/05 transition-all flex items-center gap-1"
                title="Gives affection to Clutchy"
              >
                <Smile className="w-3.5 h-3.5 text-pink-500" />
                <span>Pet Clutchy</span>
              </button>

              <button
                onClick={handleOfferCookie}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white/50 hover:bg-amber-50 hover:text-amber-700 dark:bg-slate-950/30 dark:hover:bg-amber-950/10 dark:hover:text-amber-400 border border-slate-200/50 dark:border-white/05 transition-all flex items-center gap-1"
                title="Feed Clutchy a treat!"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-500" />
                <span>Give Cookie 🍪</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              {heartsCount > 0 && (
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-1 text-[11px] font-extrabold text-pink-500 bg-pink-100/50 dark:bg-pink-950/30 px-2 py-1 rounded-lg"
                >
                  <Heart className="w-3 h-3 fill-pink-500" />
                  <span>+{heartsCount} Happiness!</span>
                </motion.div>
              )}

              <button
                onClick={() => fetchBriefing(true)}
                disabled={loading}
                className="p-1.5 hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-lg transition-colors border border-transparent hover:border-slate-200/50 dark:hover:border-white/05"
                title="Get another daily cheer briefing"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

