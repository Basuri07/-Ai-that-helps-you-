import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Sparkles, ShieldAlert, Zap, 
  Smile, RefreshCw, EyeOff, Clipboard
} from 'lucide-react';
import { AssistantMessage, Task } from '../types';

interface FloatingAssistantProps {
  currentTask: Task | null;
  onPanicOverwhelmed: () => void;
  onExcuseKiller: (excuse: string) => void;
}

export default function FloatingAssistant({ 
  currentTask, 
  onPanicOverwhelmed,
  onExcuseKiller
}: FloatingAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [panicActive, setPanicActive] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "m_init",
      sender: "ai",
      text: "Hey! I'm your Clutch coach. Procrastinating or feeling blocked on something? Don't stress—let's break down the friction together. What is stopping you from starting?",
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: AssistantMessage = {
      id: "u_" + Date.now(),
      sender: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          currentTask
        })
      });
      const data = await response.json();
      if (data.success && data.reply) {
        setMessages(prev => [...prev, {
          id: "ai_" + Date.now(),
          sender: 'ai',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      console.error("Chat error:", e);
      // Fallback
      setMessages(prev => [...prev, {
        id: "ai_err",
        sender: 'ai',
        text: "I'm experiencing heavy traffic, but let's stick together! If you are tired, let's agree to work for exactly 8 minutes. No pressure. How does that sound?",
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const triggerPanic = () => {
    setPanicActive(true);
    onPanicOverwhelmed();
    
    // Add AI message comforting user
    setMessages(prev => [...prev, {
      id: "panic_" + Date.now(),
      sender: 'ai',
      text: "🚨 PANIC MODE ACTIVATED! Breathe in... I've temporarily shelved your low-priority tasks, pushed non-urgent events to tomorrow, and protected your core focus time. Your schedule is simplified. Let's tackle only step 1.",
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }]);

    setTimeout(() => {
      setPanicActive(false);
    }, 2000);
  };

  const handleExcuseSelect = (excuse: string, label: string) => {
    // Add user message
    const userMsg: AssistantMessage = {
      id: "exc_u_" + Date.now(),
      sender: 'user',
      text: `I'm struggling because: ${label}`,
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    
    onExcuseKiller(excuse);

    // AI customized answer instantly
    setLoading(true);
    setTimeout(() => {
      let aiText = "Let's work for only 8 minutes total. If you want to quit then, you have full permission.";
      if (excuse === 'tired') {
        aiText = "⚡ Tiredness is real. Let's make an 8-minute pact. Open the document, read just one line. If you want to sleep after 8 minutes, you can do so with zero guilt. Ready?";
      } else if (excuse === 'too_much') {
        aiText = "📦 Overwhelmed by volume? I've sliced your task into 4 tiny sub-steps. You are only allowed to work on Step 1 right now. Forget the rest.";
      } else if (excuse === 'no_clue') {
        aiText = "🔍 Don't know where to start? I've already populated your draft sandbox on the Rescue page with a step-by-step layout. Go write just the heading and save.";
      } else if (excuse === 'busy') {
        aiText = "📅 Super packed? No problem. I've automatically isolated a free 25-minute pocket in your schedule tomorrow morning. Rest tonight guilt-free.";
      }

      setMessages(prev => [...prev, {
        id: "exc_ai_" + Date.now(),
        sender: 'ai',
        text: aiText,
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      }]);
      setLoading(false);
    }, 1000);
  };

  return (
    <>
      {/* Floating Buttons in Bottom Right */}
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-3 z-40 pointer-events-none">
        
        {/* Panic Button */}
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={triggerPanic}
            className="pointer-events-auto px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full shadow-lg hover:shadow-red-950/20 text-xs tracking-wider flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5"
          >
            {panicActive ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            <span>I'm Overwhelmed</span>
          </motion.button>
        )}

        {/* Primary Coach Trigger Button */}
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="pointer-events-auto w-14 h-14 bg-gradient-to-tr from-violet-600 to-sky-500 hover:from-violet-700 hover:to-sky-600 text-white rounded-full flex items-center justify-center shadow-xl hover:shadow-violet-600/30 transition-all transform hover:scale-105 active:scale-95"
          whileHover={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.5 }}
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </motion.button>
      </div>

      {/* CHAT PANEL SLIDEOUT DRAWER */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-full max-w-sm h-[500px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-40"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-violet-200 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-black">Clutch Supportive Coach</h4>
                  <p className="text-[9px] text-violet-100">"Finish More. Stress Less."</p>
                </div>
              </div>

              {/* Overwhelmed trigger inside header too */}
              <button
                onClick={triggerPanic}
                className="px-2.5 py-1 bg-red-600/40 hover:bg-red-600/60 text-white text-[9px] font-black rounded border border-red-400/20 uppercase tracking-widest transition-colors"
              >
                Panic
              </button>
            </div>

            {/* Chat message arena */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-950/20">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`p-3.5 max-w-[85%] rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'user' 
                      ? 'bg-violet-600 text-white rounded-tr-none shadow-sm' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm'
                  }`}>
                    {m.text}
                  </div>
                  <span className="text-[8px] text-slate-400 mt-1 px-1 font-mono">{m.timestamp}</span>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-1.5 p-2 text-xs text-slate-400">
                  <span className="w-2 h-2 bg-violet-600 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-violet-600 rounded-full animate-bounce delay-100"></span>
                  <span className="w-2 h-2 bg-violet-600 rounded-full animate-bounce delay-200"></span>
                  <span className="text-[9px] italic">Coach is listening...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* EXCUSE KILLER BAR (FEATURE 8) */}
            <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-1.5">
              <span className="text-[8px] uppercase font-extrabold tracking-widest text-slate-500">
                ⚡ Excuse Killer Diagnostic Panel
              </span>
              <div className="flex flex-wrap gap-1">
                <button 
                  onClick={() => handleExcuseSelect('tired', 'Too tired')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-lg text-[10px] font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  💤 Too tired
                </button>
                <button 
                  onClick={() => handleExcuseSelect('too_much', 'Too much work')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-lg text-[10px] font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  📦 Too much work
                </button>
                <button 
                  onClick={() => handleExcuseSelect('no_clue', "Don't know where to start")}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-lg text-[10px] font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  🔍 Clueless where to start
                </button>
                <button 
                  onClick={() => handleExcuseSelect('busy', 'Busy right now')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-lg text-[10px] font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  📅 Busy
                </button>
              </div>
            </div>

            {/* Input Form Footer */}
            <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask your Clutch coach..."
                className="flex-grow p-2.5 bg-slate-50 dark:bg-slate-950 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-500 text-slate-800 dark:text-slate-200"
              />
              <button
                onClick={handleSend}
                className="p-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
