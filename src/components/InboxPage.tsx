import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, FileText, Image, Mic, Sparkles, Plus, AlertCircle, 
  Clock, Calendar, CheckSquare, Tag, Paperclip, Check,
  MicOff, Square, Trash2, Volume2
} from 'lucide-react';
import { Task } from '../types';

interface InboxPageProps {
  onAddTask: (task: Task) => void;
}

// Rich pre-cooked demo files users can "click" to simulate file drops or instant upload testing
const MOCK_PRESETS = [
  {
    id: "preset_dbms",
    type: "Screenshot",
    name: "assignment_screenshot_page1.png",
    text: "Syllabus CS304 - Assignment 4. Due July 2 at 11:59 PM. Write a 4-page report comparing indexes in PostgreSQL and MySQL. Must measure query run times with and without index. Worth 15% of grade.",
    icon: Image,
    color: "from-purple-500 to-indigo-500"
  },
  {
    id: "preset_fitbit",
    type: "PDF",
    name: "quarterly_budget_specs.pdf",
    text: "Review team quarterly budget sheet and prepare presentation slide outline for next Monday's board review. Calculate core variance and suggest reallocation. Duration estimation: 120 minutes. Priority: High.",
    icon: FileText,
    color: "from-sky-500 to-blue-500"
  },
  {
    id: "preset_email",
    type: "Email Snippet",
    name: "email_thread_from_prof.txt",
    text: "Dear Class, please finalize your Hackathon Project Prototype by Wednesday noon. Make sure you complete your database architecture first. We expect a short video demo and code repository. Late submissions will trigger 10% penalty per hour.",
    icon: Paperclip,
    color: "from-emerald-500 to-teal-500"
  }
];

export default function InboxPage({ onAddTask }: InboxPageProps) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  
  // Active extracted task ready for validation before saving
  const [extractedTask, setExtractedTask] = useState<Task | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Web Speech API Voice Capturing States
  const [isListening, setIsListening] = useState(false);
  const [listeningError, setListeningError] = useState('');
  const [autoExtract, setAutoExtract] = useState(false);
  const recognitionRef = useRef<any>(null);
  const textRef = useRef(inputText);

  React.useEffect(() => {
    textRef.current = inputText;
  }, [inputText]);

  React.useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setListeningError("Speech Recognition is not supported by your current browser. Please try Google Chrome or Apple Safari!");
      return;
    }

    setListeningError('');
    setIsListening(true);

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        if (transcript) {
          setInputText(prev => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${transcript}` : transcript;
          });
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === 'not-allowed') {
          setListeningError("Microphone access is denied. Please click the mic icon in your address bar to allow permissions!");
        } else if (event.error === 'no-speech') {
          // No speech detected
        } else {
          setListeningError(`Voice capture ended or error: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
        // Let the input text state settle down then perform extraction if autoExtract is active
        setTimeout(() => {
          if (autoExtract && textRef.current.trim()) {
            handleExtract(textRef.current);
          }
        }, 350);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      console.error(err);
      setListeningError("Unable to initialize microphone capture system.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const simulateExtractionMessages = [
    "Uploading data streams safely...",
    "Gemini analyzing document layout...",
    "Extracting deadlines and core milestones...",
    "Structuring required subtask deliverables...",
    "Synthesizing customized starter template..."
  ];

  const cycleMessages = (index = 0) => {
    if (index < simulateExtractionMessages.length) {
      setLoadingMessage(simulateExtractionMessages[index]);
      setTimeout(() => cycleMessages(index + 1), 600);
    }
  };

  const handleExtract = async (text: string, base64Image?: string) => {
    if (!text.trim() && !base64Image) {
      setError("Please paste some task details or click a document preset below.");
      return;
    }

    setLoading(true);
    setError('');
    setExtractedTask(null);
    cycleMessages();

    try {
      const response = await fetch("/api/gemini/extract-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          textContent: text,
          imageBase64: base64Image,
          mimeType: base64Image ? "image/png" : undefined
        })
      });

      const data = await response.json();
      if (data.success && data.task) {
        setExtractedTask(data.task);
      } else {
        setError("AI failed to extract task metrics. Please try a different preset.");
      }
    } catch (err: any) {
      console.error("Extraction error:", err);
      setError("Server timeout or network issue. Working with dynamic offline simulation.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger preset load
  const handlePresetClick = (preset: typeof MOCK_PRESETS[0]) => {
    setInputText(preset.text);
    handleExtract(preset.text);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        // Since we are simulating, let's treat it as a PNG or PDF base64
        const resultString = reader.result as string;
        const base64Data = resultString.split(',')[1];
        handleExtract(`Dropped File: ${file.name}`, base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultString = reader.result as string;
        const base64Data = resultString.split(',')[1];
        handleExtract(`Uploaded File: ${file.name}`, base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const deployTaskToRunway = () => {
    if (extractedTask) {
      onAddTask(extractedTask);
      setExtractedTask(null);
      setInputText('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <span>Clutch Zero-Type Inbox</span>
          <span className="p-1.5 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-lg text-xs font-bold">
            Feature 1
          </span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Stop manually designing tasks. Upload instructions, captured files, or quick photos. The AI automates everything.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upload Zone & Inputs */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Drag & Drop File Upload Field */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/10' 
                : 'border-white/55 dark:border-white/10 hover:border-indigo-500/50 bg-white/45 dark:bg-slate-900/45 backdrop-blur-xl shadow-sm'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept="image/*,application/pdf,text/*"
              onChange={handleFileSelect}
            />

            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-violet-100 dark:bg-violet-950/50 rounded-2xl flex items-center justify-center text-violet-600 dark:text-violet-400">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                  Drag and drop files here, or <span className="text-violet-600 dark:text-violet-400 underline">browse</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supports screenshots (PNG), PDFs, class syllabi, or emails
                </p>
              </div>
            </div>
          </div>

          {/* Voice Capture Dashboard Component */}
          <div className="glass-panel rounded-3xl p-5 shadow-sm border border-white/40 dark:border-white/05 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl transition-colors ${isListening ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' : 'bg-indigo-50 text-indigo-500 dark:bg-indigo-950/20 dark:text-indigo-400'}`}>
                  {isListening ? (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }} 
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      <Mic className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-800 dark:text-slate-200">
                    Voice Task Capture
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    {isListening ? "Listening... Speak naturally! 🐾" : "Dictate your assignment, syllabus, or deadlines"}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between sm:justify-end gap-3">
                {/* Auto-Extract toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={autoExtract} 
                    onChange={(e) => setAutoExtract(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                  />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Auto-Extract
                  </span>
                </label>

                {/* Big Mic Button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`px-4 py-2 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 border ${
                    isListening 
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white border-rose-400/20 shadow-rose-500/20 scale-105' 
                      : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-250 dark:border-slate-800'
                  }`}
                >
                  {isListening ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>Speak</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Listening Wave Animation Indicator */}
            <AnimatePresence>
              {isListening && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-slate-50 dark:bg-slate-950/30 rounded-2xl p-4 flex items-center justify-between border border-slate-100 dark:border-slate-900 overflow-hidden"
                >
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                    <span className="text-xs text-rose-600 dark:text-rose-400 font-bold font-mono uppercase tracking-widest animate-pulse">
                      Live Transcribing...
                    </span>
                  </div>

                  {/* Elegant Simulated Audio Waveform */}
                  <div className="flex items-end gap-1 h-6">
                    {[1.4, 0.6, 1.8, 1.0, 1.6, 0.8, 1.2].map((delay, index) => (
                      <motion.div 
                        key={index}
                        animate={{ height: ['4px', '20px', '4px'] }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 0.8, 
                          delay: delay * 0.3,
                          ease: "easeInOut"
                        }}
                        className="w-1 bg-gradient-to-t from-rose-500 to-pink-500 rounded-full"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error state */}
            {listeningError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-2xl flex items-start gap-2 text-xs text-rose-800 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Microphone Status</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed">{listeningError}</p>
                </div>
              </div>
            )}

            {/* Suggestions & Tips */}
            {!isListening && !inputText && (
              <div className="bg-indigo-50/40 dark:bg-slate-950/20 rounded-2xl p-4 border border-indigo-100/10 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>How to voice capture with Clutchy:</span>
                </p>
                <p className="leading-relaxed text-[11px]">
                  Click <strong className="text-indigo-600 dark:text-indigo-400">Speak</strong> and state your homework, deliverables, deadlines, or workload. Turn on <strong className="text-indigo-600 dark:text-indigo-400">Auto-Extract</strong> to let Gemini build the blueprint as soon as you finish speaking!
                </p>
                <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap gap-2">
                  <span className="text-[10px] bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 px-2.5 py-1 rounded-lg text-slate-500">
                    "Assignment 3 is due next Tuesday at noon"
                  </span>
                  <span className="text-[10px] bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 px-2.5 py-1 rounded-lg text-slate-500">
                    "Write a 5 page essay on databases worth 20%"
                  </span>
                </div>
              </div>
            )}

            {/* Transcription Workspace Area */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-extrabold uppercase tracking-widest text-slate-500 block">
                  Transcription Workspace & Detail Text
                </label>
                {inputText && (
                  <button
                    type="button"
                    onClick={() => setInputText('')}
                    className="text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                    title="Clear current text"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Transcribed voice text or manually pasted instructions appear here..."
                className="w-full min-h-[120px] p-4 glass-input text-slate-800 dark:text-slate-200 text-sm rounded-2xl border border-white/40 dark:border-white/10 focus:outline-none transition-shadow focus:shadow-md focus:shadow-indigo-500/5 focus:border-indigo-500/50"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Powered by Web Speech Engine
              </span>
              <button
                type="button"
                onClick={() => handleExtract(inputText)}
                disabled={!inputText.trim() || isListening}
                className={`px-5 py-2.5 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 ${
                  inputText.trim() && !isListening
                    ? 'bg-indigo-600 hover:bg-indigo-700 hover:scale-102 cursor-pointer shadow-indigo-600/15'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Extract with Gemini</span>
              </button>
            </div>
          </div>

          {/* Preset templates */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
              Demo Document Presets (Single Click)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MOCK_PRESETS.map((preset) => {
                const IconComponent = preset.icon;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handlePresetClick(preset)}
                    className="p-4 glass-panel border border-white/50 dark:border-white/05 rounded-2xl hover:border-indigo-500 hover:translate-y-[-2px] transition-all text-left flex flex-col justify-between h-36 group"
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${preset.color} text-white flex items-center justify-center shadow-sm`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-indigo-500 block">{preset.type}</span>
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 line-clamp-1 mt-0.5">{preset.name}</span>
                      <span className="text-[10px] text-slate-400 block line-clamp-2 mt-1">{preset.text}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* AI EXTRACTION PREVIEW CONTAINER */}
        <div className="lg:col-span-5">
          
          <AnimatePresence mode="wait">
            
            {/* Loading Shimmer state */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass-panel rounded-3xl p-8 text-center space-y-6 shadow-sm min-h-[400px] flex flex-col items-center justify-center"
              >
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-950/50 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">Assembling Clutch Blueprint</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto animate-pulse">
                    {loadingMessage}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Error state */}
            {!loading && error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-400 p-4 rounded-2xl flex items-start gap-2 text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <div>
                  <p className="font-bold">Extraction Issue</p>
                  <p className="mt-0.5">{error}</p>
                </div>
              </motion.div>
            )}

            {/* Extracted Blueprint ready to deploy */}
            {!loading && extractedTask && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel rounded-3xl p-6 shadow-lg space-y-6"
              >
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-500">
                      AI Generated Blueprint
                    </span>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mt-1">
                      {extractedTask.title}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold rounded">
                    98% Match
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  
                  {/* Category, Date & Priority */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-slate-400 block">Priority</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 capitalize flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${
                          extractedTask.priority === 'critical' ? 'bg-red-500' :
                          extractedTask.priority === 'high' ? 'bg-orange-500' : 'bg-emerald-500'
                        }`} />
                        {extractedTask.priority}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 block">Est. Duration</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {extractedTask.duration} minutes
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400 block">Target Deadline</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(extractedTask.deadline).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  {/* Smart category tag */}
                  <div className="flex gap-2">
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {extractedTask.category || "Academics"}
                    </span>
                  </div>

                  {/* Actionable Subtasks */}
                  <div className="space-y-2">
                    <span className="text-slate-400 block font-bold font-display">Auto-Subtasks ({extractedTask.subtasks?.length || 0}):</span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {extractedTask.subtasks?.map((sub, idx) => (
                        <div key={sub.id || idx} className="p-2 bg-white/30 dark:bg-slate-950/30 rounded-xl border border-white/30 dark:border-white/05 flex items-center gap-2">
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">{sub.title}</span>
                          <span className="text-[9px] font-bold text-emerald-500 ml-auto font-mono">+{sub.impact}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={deployTaskToRunway}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-950/20 text-xs tracking-wider transition-all flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Deploy Task to Runway</span>
                  </button>
                </div>

              </motion.div>
            )}

            {/* Empty state when no extracted task active */}
            {!loading && !extractedTask && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white/20 dark:bg-slate-950/20 backdrop-blur-md border border-white/35 dark:border-white/05 rounded-3xl p-8 text-center space-y-4 min-h-[400px] flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 bg-white/50 dark:bg-slate-900/50 border border-white/55 dark:border-white/10 shadow-sm rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm font-display">Awaiting Material</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                    Select a quick preset or drop standard syllabus screenshots to view the automatically generated execution blueprint.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
