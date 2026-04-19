import React from 'react';
import { motion } from 'motion/react';
import { PanchangData } from '../utils/panchang';
import { translations, Language } from '../utils/i18n';
import { Sun, Moon, Clock, Sparkles, Bell, BellOff, ChevronRight, ChevronLeft } from 'lucide-react';

import { getUpcomingEvents } from '../utils/panchang';

interface CalendarPageProps {
  date: Date;
  panchang: PanchangData;
  language: Language;
  insight: string;
  isInsightLoading: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onGoToDate?: (date: Date) => void;
  isReminderSet?: boolean;
  onToggleReminder?: () => void;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({ 
  date, 
  panchang, 
  language, 
  insight,
  isInsightLoading,
  onPrev,
  onNext,
  onGoToDate,
  isReminderSet,
  onToggleReminder
}) => {
  const t = translations[language];
  const upcoming = getUpcomingEvents(date);
  
  const dayName = date.toLocaleDateString(language === 'en' ? 'en-US' : language, { weekday: 'long' });
  const monthName = date.toLocaleDateString(language === 'en' ? 'en-US' : language, { month: 'long' });
  const tamilMonthName = panchang.tamilMonth;
  const dayNumber = date.getDate();
  const yearNumber = date.getFullYear();
  const isSunday = date.getDay() === 0;

  return (
    <div className="w-full max-w-md mx-auto aspect-[1/1.4] bg-[#fffdf5] shadow-2xl rounded-sm overflow-hidden flex flex-col relative border-4 border-double border-black/20">
      {/* Paper texture overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]"></div>
      
      {/* Top Header Section */}
      <div className={`h-24 w-full flex flex-col border-b-2 border-black/10 ${isSunday ? 'bg-tamil-red' : 'bg-[#1a1a1a]'}`}>
         <div className="flex-1 flex items-center justify-between px-4">
            <button onClick={onPrev} className="text-white/40 hover:text-white transition-colors p-2">
              <ChevronLeft size={24} />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-white/60 tracking-[0.3em] uppercase">{yearNumber}</span>
              <h2 className="text-xl font-serif font-bold text-white tracking-widest">{monthName}</h2>
              <span className="text-[8px] font-bold text-white/50 tracking-widest mt-0.5">{tamilMonthName} / 2083</span>
            </div>
            <button onClick={onNext} className="text-white/40 hover:text-white transition-colors p-2">
              <ChevronRight size={24} />
            </button>
         </div>
         {/* Tear effect visual */}
         <div className="h-2 w-full flex overflow-hidden">
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} className="min-w-[12px] h-full bg-white/10 rotate-45 -mt-2"></div>
            ))}
         </div>
      </div>

      {/* Main Grid Content */}
      <div className="flex-1 overflow-auto flex flex-col">
        {/* Row 1: The Big Date and Core Panchang */}
        <div className="grid grid-cols-12 border-b border-black/10">
          <div className="col-span-8 p-6 flex flex-col items-center justify-center border-r border-black/10">
            <h1 className={`text-[11rem] font-display font-black leading-none tracking-tighter ${isSunday ? 'text-tamil-red' : 'text-black'}`}>
              {dayNumber}
            </h1>
            <p className={`text-2xl font-serif italic font-bold uppercase tracking-widest ${isSunday ? 'text-tamil-red' : 'text-black/40'}`}>
              {dayName}
            </p>
          </div>
          <div className="col-span-4 grid grid-rows-3">
             <div className="calendar-grid-cell border-b border-black/10">
                <span className="calendar-label">{t.tithi}</span>
                <span className={`text-xs font-serif font-bold ${panchang.isPurnima || panchang.isAmavasya ? 'text-tamil-gold' : ''}`}>{panchang.tithi}</span>
             </div>
             <div className="calendar-grid-cell border-b border-black/10">
                <span className="calendar-label">{t.nakshatra}</span>
                <span className="calendar-value">{panchang.nakshatra}</span>
             </div>
             <div className="calendar-grid-cell">
                <span className="calendar-label">Moon</span>
                <div className="flex flex-col items-center">
                   {panchang.isPurnima ? (
                     <div className="w-5 h-5 rounded-full bg-white border border-tamil-gold shadow-sm" />
                   ) : panchang.isAmavasya ? (
                     <div className="w-5 h-5 rounded-full bg-black shadow-sm" />
                   ) : (
                     <span className="text-[10px] font-serif italic text-black/40">Waxing</span>
                   )}
                </div>
             </div>
          </div>
        </div>

        {/* Row 2: Nalla Neram (Good Times) - Vital for Tamil Calendar */}
        <div className="grid grid-cols-1 border-b border-black/10 bg-tamil-green/5">
          <div className="calendar-grid-cell py-3">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-2 h-2 rounded-full bg-tamil-green"></div>
              <span className="text-[9px] font-black uppercase text-tamil-green tracking-tighter">Nalla Neram (Beneficial Times)</span>
            </div>
            <span className="text-sm font-mono font-bold text-tamil-green">{panchang.nallaNeram}</span>
          </div>
        </div>

        {/* Row 3: Rahu, Yama, Gulika */}
        <div className="grid grid-cols-3 border-b border-black/10">
          <div className="calendar-grid-cell border-r border-black/10">
            <span className="calendar-label">{t.rahuKalam}</span>
            <span className="text-[10px] font-mono font-bold text-tamil-red/80">{panchang.rahuKalam}</span>
          </div>
          <div className="calendar-grid-cell border-r border-black/10">
            <span className="calendar-label">{t.yamagandam}</span>
            <span className="text-[10px] font-mono font-bold text-black/60">{panchang.yamagandam}</span>
          </div>
          <div className="calendar-grid-cell">
            <span className="calendar-label">{t.gulika}</span>
            <span className="text-[10px] font-mono font-bold text-black/60">{panchang.gulika}</span>
          </div>
        </div>

        {/* Row 4: AI Insight / Palangal */}
        <div className="p-4 border-b border-black/10 bg-tamil-gold/5 relative overflow-hidden flex-1">
          <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none">
            <Sparkles size={40} className="text-tamil-gold" />
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-tamil-gold" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-tamil-gold/80">{t.aiInsight}</span>
          </div>
          <p className="text-sm font-serif italic leading-relaxed text-black/80 text-left">
            {isInsightLoading ? <span className="animate-pulse">Analyzing the cosmic gears...</span> : insight}
          </p>
        </div>

        {/* Row 5: Reminders & Misc */}
        <div className="grid grid-cols-12 border-b border-black/10">
          <div className="col-span-8 p-3 flex items-center justify-between px-4 border-r border-black/10">
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5 text-black/40">
                <Sun size={12} className="text-tamil-gold" />
                <span className="text-[10px] font-bold uppercase">{panchang.sunrise}</span>
              </div>
              <div className="flex items-center gap-1.5 text-black/40">
                <Moon size={12} className="text-indigo-400" />
                <span className="text-[10px] font-bold uppercase">{panchang.sunset}</span>
              </div>
            </div>
            
            <button 
              onClick={onToggleReminder}
              className={`p-2 rounded-full transition-all ${
                isReminderSet ? 'text-tamil-red bg-tamil-red/5' : 'text-black/20 hover:text-black/40'
              }`}
            >
              {isReminderSet ? <Bell size={16} fill="currentColor" /> : <BellOff size={16} />}
            </button>
          </div>
          <div className="col-span-4 calendar-grid-cell bg-black/5">
              <span className="calendar-label">Chandrashtamam</span>
              <span className="text-[10px] font-serif font-black text-black/60">Anuradha</span>
          </div>
        </div>

        {/* Upcoming Section - Foot (Smaller) */}
        {upcoming.length > 0 && (
          <div className="w-full p-2 space-y-1 bg-white">
            <h3 className="text-[8px] uppercase tracking-widest text-black/20 font-black text-left px-2">Upcoming Paksha</h3>
            <div className="flex gap-1.5 overflow-x-auto pb-1 px-1 scrollbar-hide">
              {upcoming.map((ev, i) => (
                <button 
                  key={i} 
                  onClick={() => onGoToDate?.(ev.date)}
                  className="min-w-[80px] flex flex-col items-start p-1.5 rounded-sm bg-black/5 border border-transparent hover:border-tamil-gold/20 transition-all text-left"
                >
                  <span className="text-[7px] font-bold text-black/30 uppercase">{ev.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <span className="text-[9px] font-serif font-black text-black/50 truncate w-full">{ev.tithi}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Traditional Footer Graphic */}
      <div className="h-4 w-full flex overflow-hidden opacity-20 grayscale border-t border-black/10">
         {Array.from({ length: 60 }).map((_, i) => (
           <div key={i} className={`min-w-[10px] h-full ${i % 2 === 0 ? 'bg-tamil-red' : 'bg-transparent'}`}></div>
         ))}
      </div>
    </div>
  );
};
