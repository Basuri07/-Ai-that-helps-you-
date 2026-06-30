export interface Theme {
  id: string;
  name: string;
  type: 'professional' | 'cute';
  isDark: boolean;
  emoji: string;
  description: string;
  
  // Layout BGs
  bgMain: string;
  bgCard: string;
  bgCardHover: string;
  bgHeader: string;
  borderClass: string;
  
  // Typography
  textMain: string;
  textMuted: string;
  accentText: string;
  accentGradient: string;
  
  // Accents and buttons
  accentBg: string;
  accentHoverBg: string;
  accentBorder: string;
  accentBadge: string;
  buttonRadius: string;
  cardRadius: string;
  
  // Background Glowing Orbs
  orb1: string;
  orb2: string;
  orb3: string;

  // Custom visual flourishes
  decorativeSymbol?: string; // '🌸' for Sakura, '🐝' for Honey, '✦' for Professional
  taglineText?: string;
}

export const THEMES: Theme[] = [
  {
    id: 'cosmic-slate',
    name: 'Cosmic Slate',
    type: 'professional',
    isDark: true,
    emoji: '🌌',
    description: 'Immersive dark space. Slate colors with intelligent neon indigo and sky blue.',
    bgMain: 'bg-slate-950 text-slate-100',
    bgCard: 'bg-slate-900/50 backdrop-blur-md border border-white/05',
    bgCardHover: 'hover:border-white/10 transition-all duration-300',
    bgHeader: 'bg-slate-950/70 border-b border-white/05',
    borderClass: 'border-white/05',
    textMain: 'text-slate-100',
    textMuted: 'text-slate-400',
    accentText: 'text-indigo-400',
    accentGradient: 'from-indigo-400 via-purple-400 to-sky-400',
    accentBg: 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500',
    accentHoverBg: 'hover:from-indigo-700 hover:via-indigo-600 hover:to-sky-600',
    accentBorder: 'border-indigo-500/20',
    accentBadge: 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20',
    buttonRadius: 'rounded-xl',
    cardRadius: 'rounded-3xl',
    orb1: 'bg-indigo-900/15',
    orb2: 'bg-purple-900/10',
    orb3: 'bg-sky-900/10',
    decorativeSymbol: '✦',
    taglineText: 'Don\'t Remember More. Finish More.'
  },
  {
    id: 'aurora-lavender',
    name: 'Aurora Lavender',
    type: 'professional',
    isDark: false,
    emoji: '🪻',
    description: 'Calming lavender morning. Soft light purple with polished emerald and slate accents.',
    bgMain: 'bg-[#F9FAFC] text-slate-800',
    bgCard: 'bg-white/90 backdrop-blur-md border border-violet-100 shadow-sm shadow-violet-100/30',
    bgCardHover: 'hover:border-violet-300 hover:shadow-md transition-all duration-300',
    bgHeader: 'bg-white/80 border-b border-violet-100',
    borderClass: 'border-violet-100',
    textMain: 'text-slate-800',
    textMuted: 'text-slate-500',
    accentText: 'text-violet-600',
    accentGradient: 'from-violet-600 to-indigo-500',
    accentBg: 'bg-gradient-to-r from-violet-600 to-indigo-500',
    accentHoverBg: 'hover:from-violet-700 hover:to-indigo-600',
    accentBorder: 'border-violet-200',
    accentBadge: 'bg-violet-50 text-violet-700 border border-violet-200',
    buttonRadius: 'rounded-xl',
    cardRadius: 'rounded-3xl',
    orb1: 'bg-violet-100/50',
    orb2: 'bg-emerald-50/40',
    orb3: 'bg-indigo-50/50',
    decorativeSymbol: '◇',
    taglineText: 'Serene execution. Perfect clarity.'
  },
  {
    id: 'nordic-forest',
    name: 'Nordic Forest',
    type: 'professional',
    isDark: true,
    emoji: '🌲',
    description: 'Organic minimalist evergreen. Deep pine greens with soft brass and sandstone.',
    bgMain: 'bg-[#0B1512] text-stone-100',
    bgCard: 'bg-[#12231E]/40 backdrop-blur-md border border-emerald-950/40',
    bgCardHover: 'hover:border-emerald-800/60 transition-all duration-300',
    bgHeader: 'bg-[#0B1512]/80 border-b border-emerald-950/40',
    borderClass: 'border-emerald-950/40',
    textMain: 'text-stone-100',
    textMuted: 'text-stone-400',
    accentText: 'text-emerald-400',
    accentGradient: 'from-emerald-400 to-amber-300',
    accentBg: 'bg-gradient-to-r from-emerald-600 to-emerald-500',
    accentHoverBg: 'hover:from-emerald-700 hover:to-emerald-600',
    accentBorder: 'border-emerald-800/20',
    accentBadge: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
    buttonRadius: 'rounded-xl',
    cardRadius: 'rounded-3xl',
    orb1: 'bg-emerald-950/30',
    orb2: 'bg-amber-950/15',
    orb3: 'bg-teal-950/20',
    decorativeSymbol: '↟',
    taglineText: 'Rooted focus. Natural rhythm.'
  },
  {
    id: 'sakura-sweetheart',
    name: 'Sakura Sweetheart',
    type: 'cute',
    isDark: false,
    emoji: '🌸',
    description: 'Cute strawberry milk & cherry blossoms. Dreamy pink with soft cloud shapes.',
    bgMain: 'bg-[#FFF5F6] text-rose-800',
    bgCard: 'bg-white/95 backdrop-blur-sm border-2 border-rose-100 shadow-sm shadow-rose-200/20',
    bgCardHover: 'hover:border-rose-300 hover:scale-[1.01] transition-all duration-300 hover:shadow-lg hover:shadow-rose-100/50',
    bgHeader: 'bg-white/90 border-b-2 border-rose-100',
    borderClass: 'border-rose-100',
    textMain: 'text-rose-800',
    textMuted: 'text-rose-400',
    accentText: 'text-rose-500 font-black',
    accentGradient: 'from-rose-400 to-pink-400',
    accentBg: 'bg-gradient-to-r from-rose-400 to-pink-400',
    accentHoverBg: 'hover:from-rose-500 hover:to-pink-500 shadow-rose-300/40',
    accentBorder: 'border-rose-200',
    accentBadge: 'bg-rose-50 text-rose-500 border border-rose-200 font-bold',
    buttonRadius: 'rounded-3xl hover:scale-105 active:scale-95 duration-200',
    cardRadius: 'rounded-3xl',
    orb1: 'bg-pink-100/70',
    orb2: 'bg-rose-100/60',
    orb3: 'bg-amber-100/40',
    decorativeSymbol: '🌸',
    taglineText: 'Let\'s do our absolute best together! ✨'
  },
  {
    id: 'honey-bumblebee',
    name: 'Honey Bumblebee',
    type: 'cute',
    isDark: false,
    emoji: '🐝',
    description: 'Sweet, cozy golden honey. Soft amber tones with cheerful bee details.',
    bgMain: 'bg-[#FFFDF0] text-amber-900',
    bgCard: 'bg-white/95 backdrop-blur-sm border-2 border-amber-150 shadow-sm shadow-amber-200/20',
    bgCardHover: 'hover:border-amber-400 hover:scale-[1.01] transition-all duration-300 hover:shadow-lg hover:shadow-amber-100/50',
    bgHeader: 'bg-white/90 border-b-2 border-amber-100',
    borderClass: 'border-amber-100',
    textMain: 'text-amber-900',
    textMuted: 'text-amber-600/70',
    accentText: 'text-amber-600 font-black',
    accentGradient: 'from-amber-400 to-yellow-400',
    accentBg: 'bg-gradient-to-r from-amber-400 to-yellow-400',
    accentHoverBg: 'hover:from-amber-500 hover:to-yellow-500 shadow-amber-300/40',
    accentBorder: 'border-amber-200',
    accentBadge: 'bg-amber-50 text-amber-700 border border-amber-200 font-bold',
    buttonRadius: 'rounded-3xl hover:scale-105 active:scale-95 duration-200',
    cardRadius: 'rounded-3xl',
    orb1: 'bg-amber-100/70',
    orb2: 'bg-yellow-100/60',
    orb3: 'bg-orange-100/40',
    decorativeSymbol: '🐝',
    taglineText: 'Busy little bee, you got this! 🍯'
  }
];

export const getThemeById = (id: string): Theme => {
  return THEMES.find(t => t.id === id) || THEMES[0];
};
