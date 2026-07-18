import React, { useState } from 'react';
import { BABY_WEEKS, getWeeksFromDueDate, getTrimester } from '../data/babyData';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft, ChevronRight, Ruler, Scale, Heart, Calendar, Eye, Compass, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BabyScreenProps {
  onBack?: () => void;
}

const TRIMESTER_INFO = {
  1: {
    label: '1st Trimester',
    range: 'Weeks 1–12',
    bg: 'bg-[#FFF8F7]',
    border: 'border-[#FFE7EC]',
    text: 'text-[#F58FA6]',
    desc: "Your baby's major organs and structures are developing. This is the foundation of your baby's neural and physiological development.",
  },
  2: {
    label: '2nd Trimester',
    range: 'Weeks 13–27',
    bg: 'bg-[#FFF8F7]',
    border: 'border-[#FFE7EC]',
    text: 'text-[#8E7D9E]',
    desc: 'Commonly known as the golden period. Your energy increases, baby begins movement patterns, and initial flutters (quickening) begin.',
  },
  3: {
    label: '3rd Trimester',
    range: 'Weeks 28–40',
    bg: 'bg-[#FFF8F7]',
    border: 'border-[#FFE7EC]',
    text: 'text-[#8BCF9D]',
    desc: 'The final stretch! Your baby is growing rapidly, developing fat layers, practicing breathing, and preparing for birth.',
  },
};

export default function BabyScreen({ onBack }: BabyScreenProps) {
  const { profile } = useAppStore();
  const currentWeek = getWeeksFromDueDate(profile.dueDate) || 28; // Default 28 weeks as requested
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [view, setView] = useState<'week' | 'timeline'>('week');

  const weekData = BABY_WEEKS[selectedWeek - 1] || BABY_WEEKS[27];
  const trimester = getTrimester(selectedWeek);
  const trimesterInfo = TRIMESTER_INFO[trimester as 1 | 2 | 3];

  const goToWeek = (w: number) => {
    const clamped = Math.max(1, Math.min(40, w));
    setSelectedWeek(clamped);
  };

  return (
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header Panel */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <div className="flex items-center gap-3.5 mb-6">
          {onBack && (
            <button 
              onClick={onBack} 
              className="w-9 h-9 rounded-full bg-white border border-[#FFE7EC] hover:scale-105 transition-transform flex items-center justify-center text-[#2D2A32]"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <span className="text-2xl filter drop-shadow-sm select-none">🤰</span>
          <div>
            <h1 className="font-serif text-xl font-bold text-[#2D2A32]">Baby Growth Tracker</h1>
            <p className="text-[10px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5">Explore weekly fetal milestones</p>
          </div>
        </div>

        {/* Dynamic Week Selector Dial */}
        <div className="flex items-center justify-between px-2">
          <button
            onClick={() => goToWeek(selectedWeek - 1)}
            disabled={selectedWeek <= 1}
            className="w-10 h-10 bg-white hover:bg-gray-50 border border-[#FFE7EC] rounded-full flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none shadow-xs active:scale-95 transition-transform"
          >
            <ChevronLeft size={18} className="text-[#2D2A32]" />
          </button>

          <div className="text-center relative">
            <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block">Week</span>
            <span className="font-serif text-5xl font-black text-[#2D2A32] block leading-none my-1 select-none">{selectedWeek}</span>
            {selectedWeek === currentWeek && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E8F6ED] border border-[#8BCF9D]/40 rounded-full">
                <span className="w-1.5 h-1.5 bg-[#8BCF9D] rounded-full animate-pulse" />
                <span className="text-[8px] text-[#8BCF9D] font-extrabold tracking-widest uppercase">Current Week</span>
              </div>
            )}
          </div>

          <button
            onClick={() => goToWeek(selectedWeek + 1)}
            disabled={selectedWeek >= 40}
            className="w-10 h-10 bg-white hover:bg-gray-50 border border-[#FFE7EC] rounded-full flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none shadow-xs active:scale-95 transition-transform"
          >
            <ChevronRight size={18} className="text-[#2D2A32]" />
          </button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
        <button
          onClick={() => setView('week')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            view === 'week' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          🔍 Weekly Overview
        </button>
        <button
          onClick={() => setView('timeline')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            view === 'timeline' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          📅 Complete Timeline
        </button>
      </div>

      {/* Main Switchable Contents */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'week' ? (
            <motion.div
              key="week-details"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Size visual box - Large Rounded Card */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl flex items-center justify-center text-4xl animate-float shadow-xs select-none">
                    {weekData.emoji}
                  </div>
                  <div>
                    <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block">Size Comparison</span>
                    <h2 className="font-serif text-xl font-bold text-[#2D2A32] mt-0.5">{weekData.size}</h2>
                    <span className={`inline-block text-[8px] font-extrabold tracking-widest uppercase mt-2 px-2.5 py-0.5 rounded-full ${trimesterInfo.text} bg-[#FFF8F7] border border-[#FFE7EC]`}>
                      {trimesterInfo.label}
                    </span>
                  </div>
                </div>

                {/* Growth stats */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-[#FFF8F7] rounded-2xl p-4 flex items-center gap-3.5 border border-[#FFE7EC]">
                    <div className="w-9 h-9 bg-white border border-[#FFE7EC] rounded-xl flex items-center justify-center text-[#2D2A32]">
                      <Scale size={15} />
                    </div>
                    <div>
                      <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider block">Est. Weight</span>
                      <span className="text-sm font-extrabold text-[#2D2A32]">
                        {weekData.weightGrams < 1000
                          ? `${weekData.weightGrams} g`
                          : `${(weekData.weightGrams / 1000).toFixed(2)} kg`}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#FFF8F7] rounded-2xl p-4 flex items-center gap-3.5 border border-[#FFE7EC]">
                    <div className="w-9 h-9 bg-white border border-[#FFE7EC] rounded-xl flex items-center justify-center text-[#2D2A32]">
                      <Ruler size={15} />
                    </div>
                    <div>
                      <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider block">Est. Length</span>
                      <span className="text-sm font-extrabold text-[#2D2A32]">{weekData.lengthCm} cm</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Milestone panel */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <Heart size={16} className="text-[#F58FA6] fill-[#FFE7EC]" />
                  <h3 className="font-serif text-sm font-bold text-[#2D2A32]">Weekly Milestone</h3>
                </div>
                <p className="text-xs font-semibold text-[#77738A] leading-relaxed">{weekData.milestone}</p>
              </div>

              {/* Fetal development list */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <div className="flex items-center gap-2 mb-4.5">
                  <Eye size={16} className="text-[#8E7D9E]" />
                  <h3 className="font-serif text-sm font-bold text-[#2D2A32]">Fetal Anatomical Development</h3>
                </div>
                
                <div className="space-y-4">
                  {weekData.development.map((item, i) => (
                    <div key={i} className="flex items-start gap-3.5">
                      <div className="w-5.5 h-5.5 rounded-full bg-[#FFE7EC]/60 border border-[#FFE7EC] flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-[9px] font-bold text-[#2D2A32]">{i + 1}</span>
                      </div>
                      <p className="text-xs font-semibold text-[#77738A] leading-relaxed mt-0.5">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-[#F3EFFF] border border-[#EBE6FB] rounded-[32px] p-5 flex items-start gap-4 shadow-xs">
                <span className="text-2xl filter drop-shadow-sm select-none">💡</span>
                <div>
                  <h4 className="text-[10px] font-bold text-[#8E7D9E] uppercase tracking-widest">Mama Care Note</h4>
                  <p className="text-xs font-semibold text-[#77738A] mt-1 italic leading-relaxed">
                    "{weekData.motherTip}"
                  </p>
                </div>
              </div>

              {/* Trimester overview */}
              <div className="bg-[#FFF8F7] rounded-[32px] p-5 border border-[#FFE7EC] text-xs">
                <span className={`text-[9px] font-extrabold tracking-widest uppercase ${trimesterInfo.text}`}>
                  {trimesterInfo.label} · {trimesterInfo.range}
                </span>
                <p className="text-[#77738A] font-semibold leading-relaxed mt-2">{trimesterInfo.desc}</p>
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="week-timeline"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="space-y-3 pb-8"
            >
              {BABY_WEEKS.map(w => {
                const isCurrent = w.week === currentWeek;
                const isPast = w.week < currentWeek;

                return (
                  <button
                    key={w.week}
                    onClick={() => { setSelectedWeek(w.week); setView('week'); }}
                    className={`w-full text-left rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 border ${
                      isCurrent
                        ? 'bg-[#F58FA6] text-white border-[#F58FA6] shadow-md scale-101'
                        : isPast
                        ? 'bg-white/40 border-[#FFE7EC] opacity-70'
                        : 'bg-[#FFFDFB] border-[#FFE7EC] hover:bg-[#FFF8F7]'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 select-none ${
                      isCurrent ? 'bg-white/20' : 'bg-[#FFF8F7] border border-[#FFE7EC]'
                    }`}>
                      {w.emoji}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-extrabold uppercase tracking-wide ${isCurrent ? 'text-white' : 'text-[#2D2A32]'}`}>
                          Week {w.week}
                        </span>
                        {isCurrent && (
                          <span className="bg-white/30 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">
                            You are here
                          </span>
                        )}
                      </div>
                      <p className={`text-[11px] truncate mt-0.5 font-bold ${isCurrent ? 'text-white/80' : 'text-[#77738A]'}`}>
                        Size: {w.size} · {w.milestone}
                      </p>
                    </div>
                    <ChevronRight size={14} className={isCurrent ? 'text-white/60' : 'text-gray-300'} />
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
