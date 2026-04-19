import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { CalendarPage } from './components/CalendarPage';
import { getPanchang, PanchangData } from './utils/panchang';
import { Language, translations } from './utils/i18n';
import { getDailyInsight } from './services/gemini';
import { MonthGrid } from './components/MonthGrid';
import { Calendar as CalendarIcon, Globe, RefreshCw, Grid } from 'lucide-react';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [isTorn, setIsTorn] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [panchang, setPanchang] = useState<PanchangData | null>(null);
  const [insight, setInsight] = useState('');
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [reminders, setReminders] = useState<Record<string, boolean>>({});
  const [showMonthView, setShowMonthView] = useState(false);

  // ... rest of the state/hooks ...
  const dragY = useMotionValue(0);
  const rotate = useTransform(dragY, [0, 500], [0, -15]);
  const opacity = useTransform(dragY, [0, 400], [1, 0]);

  // For "Peek" effect (dragging up)
  const peekY = useMotionValue(0);
  const peekScale = useTransform(peekY, [0, -100], [1, 1.05]);

  const updatePanchang = useCallback(async (date: Date, lang: Language) => {
    const data = getPanchang(date);
    setPanchang(data);
    
    setIsInsightLoading(true);
    const dailyInsight = await getDailyInsight(date, data, lang);
    setInsight(dailyInsight);
    setIsInsightLoading(false);
  }, []);

  useEffect(() => {
    updatePanchang(currentDate, language);
  }, [currentDate, language, updatePanchang]);

  const handleTear = () => {
    setIsTorn(true);
  };

  const navigateDate = (days: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const toggleReminder = (date: Date) => {
    const key = date.toISOString().split('T')[0];
    setReminders(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const cycleLanguage = () => {
    const langs: Language[] = ['en', 'hi', 'ta', 'mr'];
    const nextIndex = (langs.indexOf(language) + 1) % langs.length;
    setLanguage(langs[nextIndex]);
  };

  if (!panchang) return null;

  const dateKey = currentDate.toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-[#f7f3f0] flex flex-col items-center justify-center p-4 selection:bg-[#d4af37]/20 overflow-hidden">
      {/* Top Navigation */}
      <div className="fixed top-6 w-full max-w-md flex justify-between items-center px-4 z-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-black/80">
              <h2 className="font-serif font-bold text-sm">N</h2>
            </div>
            <span className="font-display font-medium text-[10px] uppercase tracking-[0.2em] text-black/60 pt-1">Nitya</span>
          </div>

          {isTorn && (
            <button 
              onClick={() => setShowMonthView(true)}
              className="p-1.5 rounded-full hover:bg-black/5 text-black/40 transition-colors"
            >
              <Grid size={18} />
            </button>
          )}
        </div>
        
        <button 
          onClick={cycleLanguage}
          className="flex items-center gap-2 bg-white/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-black/5 hover:bg-white transition-all group"
        >
          <Globe size={14} className="text-black/60 group-hover:rotate-12 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            {language}
          </span>
        </button>
      </div>

      {/* Stacked Pages Visual Base */}
      <div className="relative w-full max-w-md aspect-[3/4] flex items-center justify-center">
        {/* Layered effect for future days */}
        <div className="absolute top-1 left-1 w-full h-[85vh] bg-white rounded-sm shadow-sm -z-10 border border-black/5"></div>
        <div className="absolute top-2 left-2 w-full h-[85vh] bg-white/70 rounded-sm shadow-sm -z-20 border border-black/5"></div>

        <AnimatePresence mode="wait">
          {!isTorn ? (
            <motion.div
              key="cover"
              drag="y"
              dragConstraints={{ top: -50, bottom: 1000 }}
              dragElastic={0.1}
              style={{ y: dragY, rotate, opacity }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 150) {
                  handleTear();
                } else {
                  dragY.set(0);
                }
              }}
              className="absolute inset-0 z-40 touch-none"
            >
              {/* Peek Hint Layer under the cover */}
              <motion.div style={{ scale: peekScale }} className="absolute inset-0 pointer-events-none">
                 <div className="w-full h-[85vh] bg-white/50 blur-[2px] rounded-sm"></div>
              </motion.div>

              <div className="w-full h-[85vh] bg-[#fdfcfb] shadow-2xl rounded-sm flex flex-col items-center justify-center p-8 text-center relative border border-black/5 group cursor-grab active:cursor-grabbing">
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]"></div>
                
                <div className="space-y-4">
                  <div className="relative">
                    <div className="w-20 h-20 bg-[#d4af37]/5 rounded-full mx-auto flex items-center justify-center mb-6 border border-[#d4af37]/10">
                      <RefreshCw size={32} className="text-[#d4af37]/30" />
                    </div>
                    {/* Tiny Moon Preview on Cover */}
                    {panchang.isPurnima && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white border border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.4)] animate-pulse"></div>
                    )}
                    {panchang.isAmavasya && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-black border border-white/20 animate-pulse"></div>
                    )}
                  </div>
                  <h2 className="font-serif text-3xl text-black/80">{translations[language].tearPrompt}</h2>
                  <div className="flex flex-col items-center">
                    <p className="text-[10px] font-display uppercase tracking-widest text-black/30 pt-2 transition-opacity group-active:opacity-0">
                      {panchang.isPurnima ? 'A Full Moon awaits' : panchang.isAmavasya ? 'A Dark Moon awaits' : 'Pull down to begin your journey'}
                    </p>
                    <span className="text-[9px] font-serif italic text-black/20 mt-1">{panchang.tithi}</span>
                  </div>
                </div>

                {/* Jagged Bottom Detail */}
                <div className="absolute bottom-0 left-0 w-full h-10 overflow-hidden flex grayscale opacity-[0.05]">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="min-w-[25px] h-full rotate-45 border-l border-b border-black"></div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={currentDate.toISOString()}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full h-full"
            >
              <CalendarPage 
                date={currentDate} 
                panchang={panchang} 
                language={language} 
                insight={insight}
                isInsightLoading={isInsightLoading}
                onPrev={() => navigateDate(-1)}
                onNext={() => navigateDate(1)}
                onGoToDate={(d) => setCurrentDate(d)}
                isReminderSet={reminders[dateKey]}
                onToggleReminder={() => toggleReminder(currentDate)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>


      {/* Footer Info */}
      <div className="mt-12 text-center space-y-2 opacity-40 hover:opacity-100 transition-opacity">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-black">
          Nitya • Your Daily Orbit
        </p>
        <p className="text-[10px] italic font-serif text-black/60">
          Wisdom of the ancients, intelligence of the future.
        </p>
      </div>

      <AnimatePresence>
        {showMonthView && (
          <MonthGrid 
            currentDate={currentDate}
            onSelectDate={(d) => {
              setCurrentDate(d);
              setShowMonthView(false);
            }}
            onClose={() => setShowMonthView(false)}
            language={language}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
