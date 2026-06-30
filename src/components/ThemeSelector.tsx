import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Palette, ChevronDown, Check, Sparkles, Heart } from 'lucide-react';
import { Theme, THEMES } from '../themeConfig';

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export default function ThemeSelector({ currentTheme, onThemeChange }: ThemeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Close dropdown on clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.theme-selector-container')) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const professionalThemes = THEMES.filter(t => t.type === 'professional');
  const cuteThemes = THEMES.filter(t => t.type === 'cute');

  const handleSelectTheme = (theme: Theme) => {
    onThemeChange(theme);
    setIsOpen(false);
  };

  return (
    <div className="relative theme-selector-container z-50">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 bg-white/30 dark:bg-slate-900/30 hover:bg-white/50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-white/40 dark:border-white/05 backdrop-blur-sm transition-all shadow-sm select-none`}
        id="theme-selector-trigger"
      >
        <span className="text-sm">{currentTheme.emoji}</span>
        <span className="hidden sm:inline">{currentTheme.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 mt-2 w-72 max-w-[90vw] rounded-2xl p-3 shadow-xl backdrop-blur-xl border ${
              currentTheme.isDark 
                ? 'bg-slate-900/95 border-white/10 text-slate-100 shadow-slate-950/50' 
                : 'bg-white/95 border-slate-200 text-slate-800 shadow-slate-200/50'
            }`}
          >
            {/* Header */}
            <div className="flex items-center gap-2 px-2 pb-2 mb-2 border-b border-white/05 dark:border-slate-800">
              <Palette className="w-4 h-4 text-indigo-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Personalize Workspace
              </span>
            </div>

            <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
              
              {/* SECTION: PROFESSIONAL */}
              <div className="space-y-1.5">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 block px-2">
                  💼 Professional Layouts
                </span>
                
                <div className="space-y-1">
                  {professionalThemes.map(theme => {
                    const isSelected = theme.id === currentTheme.id;
                    return (
                      <button
                        key={theme.id}
                        onClick={() => handleSelectTheme(theme)}
                        className={`w-full text-left p-2 rounded-xl flex items-center justify-between gap-3 transition-all ${
                          isSelected 
                            ? 'bg-indigo-500/15 text-indigo-400' 
                            : 'hover:bg-slate-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base shrink-0">{theme.emoji}</span>
                          <div>
                            <span className="text-xs font-bold block">{theme.name}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-tight font-medium">
                              {theme.description}
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SECTION: CUTE */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[9px] font-black uppercase tracking-widest text-pink-400 block px-2 flex items-center gap-1">
                  <span>🌸 Cute & Playful</span>
                  <Heart className="w-3 h-3 animate-pulse text-pink-400 fill-pink-400" />
                </span>
                
                <div className="space-y-1">
                  {cuteThemes.map(theme => {
                    const isSelected = theme.id === currentTheme.id;
                    return (
                      <button
                        key={theme.id}
                        onClick={() => handleSelectTheme(theme)}
                        className={`w-full text-left p-2 rounded-xl flex items-center justify-between gap-3 transition-all ${
                          isSelected 
                            ? 'bg-pink-500/15 text-pink-500 font-extrabold' 
                            : 'hover:bg-slate-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base shrink-0 animate-bounce" style={{ animationDuration: '3s' }}>{theme.emoji}</span>
                          <div>
                            <span className="text-xs font-extrabold block">{theme.name}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-tight font-medium">
                              {theme.description}
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
