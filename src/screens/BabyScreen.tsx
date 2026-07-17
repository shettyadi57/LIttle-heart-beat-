import React, { useState } from 'react';
import { BABY_WEEKS, getWeeksFromDueDate, getTrimester } from '../data/babyData';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft, ChevronRight, Ruler, Scale, Heart, Calendar, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BabyScreenProps {
  onBack?: () => void;
}

const TRIMESTER_INFO = {
  1: {
    label: '1st Trimester',
    range: 'Weeks 1–12',
    color: 'from-[#506072] to-[#9babc0]',
    bg: 'bg-[#faf2ed]',
    border: 'border-[#e8e1dc]',
    text: 'text-[#506072]',
    desc: "Your baby's major organs and structures are developing. Most critical period for fetal development.",
  },
  2: {
    label: '2nd Trimester',
    range: 'Weeks 13–27',
    color: 'from-[#665a6f] to-[#ebdaf4]',
    bg: 'bg-[#faf2ed]',
    border: 'border-[#e8e1dc]',
    text: 'text-[#665a6f]',
    desc: 'Often the most comfortable trimester. Baby is growing rapidly and you may feel movements!',
  },
  3: {
    label: '3rd Trimester',
    range: 'Weeks 28–40',
    color: 'from-[#556257] to-[#bccabd]',
    bg: 'bg-[#faf2ed]',
    border: 'border-[#bccabd]/35',
    text: 'text-[#556257]',
    desc: 'Final stretch! Baby is preparing for life outside the womb. Getting ready for birth.',
  },
};

export default function BabyScreen({ onBack }: BabyScreenProps) {
  const { profile } = useAppStore();
  const currentWeek = getWeeksFromDueDate(profile.dueDate) || 24;
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [view, setView] = useState<'week' | 'timeline'>('week');

  const weekData = BABY_WEEKS[selectedWeek - 1] || BABY_WEEKS[23];
  const trimester = getTrimester(selectedWeek);
  const trimesterInfo = TRIMESTER_INFO[trimester as 1 | 2 | 3];

  const goToWeek = (w: number) => {
    const clamped = Math.max(1, Math.min(40, w));
    setSelectedWeek(clamped);
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <div className="flex items-center gap-3 mb-6">
          {onBack && (
            <button 
              onClick={onBack} 
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#506072] border border-[#e8e1dc] shadow-sm transition-transform active:scale-95"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <span className="text-xl">🤰</span>
          <h1 className="font-serif text-xl font-bold text-[#1e1b18]">Baby Development</h1>
        </div>

        {/* Week Selector */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => goToWeek(selectedWeek - 1)}
            disabled={selectedWeek <= 1}
            className="w-10 h-10 bg-white hover:bg-gray-50 rounded-full flex items-center justify-center border border-[#e8e1dc] disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-transform active:scale-95"
          >
            <ChevronLeft size={18} className="text-[#506072]" />
          </button>

          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Gestational Week</p>
            <p className="font-serif text-5xl font-bold text-[#1e1b18] mt-1">{selectedWeek}</p>
            {selectedWeek === currentWeek && (
              <div className="inline-flex items-center gap-1.5 mt-2 bg-[#d8e6d8] px-3 py-1 rounded-full border border-[#bccabd]/40">
                <div className="w-1.5 h-1.5 bg-[#556257] rounded-full animate-pulse" />
                <span className="text-[9px] text-[#3d4a40] font-bold uppercase tracking-wider">Current Week</span>
              </div>
            )}
          </div>

          <button
            onClick={() => goToWeek(selectedWeek + 1)}
            disabled={selectedWeek >= 40}
            className="w-10 h-10 bg-white hover:bg-gray-50 rounded-full flex items-center justify-center border border-[#e8e1dc] disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-transform active:scale-95"
          >
            <ChevronRight size={18} className="text-[#506072]" />
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-[#faf2ed] rounded-2xl p-1.5 border border-[#e8e1dc] mb-6">
        <button
          onClick={() => setView('week')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            view === 'week' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          🔍 Week Details
        </button>
        <button
          onClick={() => setView('timeline')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            view === 'timeline' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          📅 Full Timeline
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'week' ? (
            <motion.div
              key="week"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              {/* Baby Size Visual Representation */}
              <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-[#faf2ed] border border-[#e8e1dc] rounded-2xl flex items-center justify-center text-5xl animate-float">
                    {weekData.emoji}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Size Comparison</p>
                    <h2 className="font-serif text-xl font-bold text-[#1e1b18] mt-0.5">{weekData.size}</h2>
                    <span className={`inline-block text-[9px] font-bold uppercase tracking-wider ${trimesterInfo.text} mt-1.5`}>
                      {trimesterInfo.label}
                    </span>
                  </div>
                </div>

                {/* Measurements */}
                <div className="grid grid-cols-2 gap-3 mt-5">
                  <div className="bg-[#faf2ed] rounded-2xl p-3.5 flex items-center gap-3 border border-[#e8e1dc]">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#506072] border border-[#e8e1dc]">
                      <Scale size={14} />
                    </div>
                    <div>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Weight</p>
                      <p className="text-base font-bold text-gray-800 mt-0.5">
                        {weekData.weightGrams < 1000
                          ? `${weekData.weightGrams}g`
                          : `${(weekData.weightGrams / 1000).toFixed(2)}kg`}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#faf2ed] rounded-2xl p-3.5 flex items-center gap-3 border border-[#e8e1dc]">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#506072] border border-[#e8e1dc]">
                      <Ruler size={14} />
                    </div>
                    <div>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Length</p>
                      <p className="text-base font-bold text-gray-800 mt-0.5">{weekData.lengthCm} cm</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Milestone */}
              <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Heart size={16} className="text-[#506072] fill-[#faf2ed]" />
                  <h3 className="font-serif text-base font-bold text-gray-800">Weekly Milestone</h3>
                </div>
                <p className="text-gray-600 text-xs font-semibold leading-relaxed">{weekData.milestone}</p>
              </div>

              {/* Baby's Development Details */}
              <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Eye size={16} className="text-[#665a6f]" />
                  <h3 className="font-serif text-base font-bold text-gray-800">Fetal Development</h3>
                </div>
                <div className="space-y-3">
                  {weekData.development.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#f4ede7] border border-[#e8e1dc] flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-[9px] font-bold text-[#506072]">{i + 1}</span>
                      </div>
                      <p className="text-gray-600 text-xs font-semibold leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tip for Mother */}
              <div className="bg-[#faf2ed] border border-[#e8e1dc] rounded-3xl p-5 flex items-start gap-4">
                <span className="text-2xl">💡</span>
                <div>
                  <h4 className="text-[10px] font-bold text-[#506072] uppercase tracking-wider">Tip for Mama</h4>
                  <p className="text-gray-600 text-xs font-medium mt-1 leading-relaxed italic">
                    "{weekData.motherTip}"
                  </p>
                </div>
              </div>

              {/* Trimester Description */}
              <div className="bg-[#faf2ed] rounded-3xl p-5 border border-[#e8e1dc] text-xs">
                <h4 className="font-bold text-[#506072] uppercase tracking-widest text-[9px]">{trimesterInfo.label} · {trimesterInfo.range}</h4>
                <p className="text-gray-500 font-medium leading-relaxed mt-1.5">{trimesterInfo.desc}</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2.5 pb-12"
            >
              {BABY_WEEKS.map(w => {
                const wTrimester = getTrimester(w.week);
                const wInfo = TRIMESTER_INFO[wTrimester as 1 | 2 | 3];
                const isCurrent = w.week === currentWeek;
                const isPast = w.week < currentWeek;

                return (
                  <button
                    key={w.week}
                    onClick={() => { setSelectedWeek(w.week); setView('week'); }}
                    className={`w-full text-left rounded-2xl p-4 flex items-center gap-4 transition-all border ${
                      isCurrent
                        ? 'bg-[#506072] text-white border-[#506072] shadow-md scale-102'
                        : isPast
                        ? 'bg-[#faf2ed]/55 border-[#e8e1dc]/50 opacity-65'
                        : 'bg-white hover:bg-gray-50 border-[#e8e1dc]'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                      isCurrent ? 'bg-white/20' : 'bg-[#faf2ed] border border-[#e8e1dc]'
                    }`}>
                      {w.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${isCurrent ? 'text-white' : 'text-gray-800'}`}>
                          Week {w.week}
                        </span>
                        {isCurrent && (
                          <span className="bg-white/25 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            You are here
                          </span>
                        )}
                      </div>
                      <p className={`text-xs truncate mt-0.5 font-medium ${isCurrent ? 'text-white/80' : 'text-gray-400'}`}>
                        {w.size} comparison · {w.milestone}
                      </p>
                    </div>
                    <ChevronRight size={14} className={isCurrent ? 'text-white/70' : 'text-gray-300'} />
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
