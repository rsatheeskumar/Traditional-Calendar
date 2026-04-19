import React from 'react';
import { motion } from 'motion/react';
import { getPanchang } from '../utils/panchang';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface MonthGridProps {
  currentDate: Date;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
  language: string;
}

export const MonthGrid: React.FC<MonthGridProps> = ({ currentDate, onSelectDate, onClose, language }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = Array.from({ length: 42 }, (_, i) => {
    const day = i - firstDayOfMonth + 1;
    if (day > 0 && day <= daysInMonth) {
      return new Date(year, month, day);
    }
    return null;
  });

  const monthName = currentDate.toLocaleDateString(language, { month: 'long', year: 'numeric' });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[100] bg-[#f7f3f0]/95 backdrop-blur-xl flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white shadow-2xl rounded-3xl overflow-hidden border border-black/5 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-black/5 flex justify-between items-center bg-white">
          <h2 className="font-serif text-2xl text-black/80">{monthName}</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center transition-colors"
          >
            <X size={20} className="text-black/40" />
          </button>
        </div>

        {/* Grid */}
        <div className="p-6 bg-white">
          <div className="grid grid-cols-7 mb-4">
            {weekDays.map(d => (
              <div key={d} className={`text-center text-[10px] uppercase font-bold tracking-widest ${d === 'Sun' ? 'text-red-500' : 'text-black/30'}`}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2">
            {days.map((d, i) => {
              if (!d) return <div key={i} />;
              
              const p = getPanchang(d);
              const isToday = d.toDateString() === new Date().toDateString();
              const isSelected = d.toDateString() === currentDate.toDateString();

              return (
                <button
                  key={i}
                  onClick={() => onSelectDate(d)}
                  className={`relative aspect-square flex flex-col items-center justify-center rounded-xl transition-all group ${
                    isSelected ? 'bg-black text-white shadow-lg scale-110 z-10' : 'hover:bg-black/5'
                  }`}
                >
                  <span className={`text-sm font-medium ${
                    isSelected ? 'text-white' : 
                    d.getDay() === 0 ? 'text-red-500' : 'text-black/70'
                  }`}>
                    {d.getDate()}
                  </span>
                  
                  {/* Indicators */}
                  <div className="absolute bottom-1.5 flex gap-1">
                    {p.isPurnima && (
                      <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-[#d4af37]'}`}></div>
                    )}
                    {p.isAmavasya && (
                      <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-black/40'}`}></div>
                    )}
                  </div>

                  {isToday && !isSelected && (
                    <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#d4af37]"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="p-4 bg-black/5 border-t border-black/5 flex justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#d4af37]"></div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">Full Moon</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-black/40"></div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">Dark Moon</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
