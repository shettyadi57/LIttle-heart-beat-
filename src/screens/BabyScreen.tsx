import React, { useState } from 'react';
import { BABY_WEEKS, getWeeksFromDueDate, getTrimester, WeekData } from '../data/babyData';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft, ChevronRight, Baby, Heart, Ruler, Weight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BabyScreenProps {
  onBack?: () => void;
}

const TRIMESTER_INFO = {
  1: {
    label: '1st Trimester',
    range: 'Weeks 1–12',
    color: 'from-[#FF7AA2] to-[#FFD6E5]',
    bg: 'bg-pink-50',
    text: 'text-[#FF7AA2]',
    desc: 'Your baby\'s major organs and structures are developing. Most critical period for fetal development.',
  },
  2: {
    label: '2nd Trimester',
    range: 'Weeks 13–27',
    color: 'from-[#8F6AFF] to-[#D5C7FF]',
    bg: 'bg-violet-50',
    text: 'text-[#8F6AFF]',
    desc: 'Often the most comfortable trimester. Baby is growing rapidly and you may feel movements!',
  },
  3: {
    label: '3rd Trimester',
    range: 'Weeks 28–40',
    color: 'from-[#74C69D] to-[#B2E2C8]',
    bg: 'bg-green-50',
    text: 'text-[#74C69D]',
    desc: 'Final stretch! Baby is preparing for life outside the womb. Getting ready for birth.',
  },
};

export default function BabyScreen({ onBack }: BabyScreenProps) {
  const { profile } = useAppStore();
  const currentWeek = getWeeksFromDueDate(profile.dueDate) || 20;
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [view, setView] = useState<'week' | 'timeline'>('week');

  const weekData = BABY_WEEKS[selectedWeek - 1];
  const trimester = getTrimester(selectedWeek);
  const trimesterInfo = TRIMESTER_INFO[trimester];

  const goToWeek = (w: number) => {
    const clamped = Math.max(1, Math.min(40, w));
    setSelectedWeek(clamped);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className={`bg-gradient-to-br ${trimesterInfo.color} px-5 pt-12 pb-6 text-white relative overflow-hidden`}>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-white opacity-10 rounded-full" />

        <div className="flex items-center gap-3 mb-4 relative z-10">
          {onBack && (
            <button onClick={onBack} className="text-white opacity-80">
              <ChevronLeft size={26} />
            </button>
          )}
          <Baby size={22} />
          <h1 className="text-xl font-bold">Baby Development</h1>
        </div>

        {/* Week selector */}
        <div className="flex items-center justify-between relative z-10">
          <button
            onClick={() => goToWeek(selectedWeek - 1)}
            disabled={selectedWeek <= 1}
            className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center disabled:opacity-40"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="text-center">
            <p className="text-white text-opacity-70 text-xs font-semibold uppercase tracking-wider">Week</p>
            <p className="text-5xl font-black">{selectedWeek}</p>
            {selectedWeek === currentWeek && (
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" />
                <span className="text-[11px] text-green-200 font-semibold">Your current week</span>
              </div>
            )}
          </div>

          <button
            onClick={() => goToWeek(selectedWeek + 1)}
            disabled={selectedWeek >= 40}
            className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center disabled:opacity-40"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex bg-white border-b border-gray-100 px-5">
        {['week', 'timeline'].map(v => (
          <button
            key={v}
            onClick={() => setView(v as 'week' | 'timeline')}
            className={`flex-1 py-3 text-sm font-bold capitalize transition-colors border-b-2 ${
              view === v ? 'border-[#FF7AA2] text-[#FF7AA2]' : 'border-transparent text-gray-400'
            }`}
          >
            {v === 'week' ? '🔍 Week Details' : '📅 Full Timeline'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {view === 'week' && (
            <motion.div
              key="week"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-5 space-y-4"
            >
              {/* Baby size card */}
              <div className="bg-white rounded-[28px] p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={`w-20 h-20 ${trimesterInfo.bg} rounded-3xl flex items-center justify-center text-5xl`}>
                    {weekData.emoji}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Size comparison</p>
                    <h2 className="text-2xl font-black text-gray-800">{weekData.size}</h2>
                    <p className={`text-sm font-bold ${trimesterInfo.text} mt-1`}>{trimesterInfo.label}</p>
                  </div>
                </div>

                {/* Measurements */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className={`${trimesterInfo.bg} rounded-2xl p-3 flex items-center gap-2`}>
                    <Weight size={16} className={trimesterInfo.text} />
                    <div>
                      <p className="text-[10px] text-gray-500 font-medium">Weight</p>
                      <p className={`text-base font-black ${trimesterInfo.text}`}>
                        {weekData.weightGrams < 1000
                          ? `${weekData.weightGrams}g`
                          : `${(weekData.weightGrams / 1000).toFixed(1)}kg`}
                      </p>
                    </div>
                  </div>
                  <div className={`${trimesterInfo.bg} rounded-2xl p-3 flex items-center gap-2`}>
                    <Ruler size={16} className={trimesterInfo.text} />
                    <div>
                      <p className="text-[10px] text-gray-500 font-medium">Length</p>
                      <p className={`text-base font-black ${trimesterInfo.text}`}>{weekData.lengthCm} cm</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Milestone */}
              <div className="bg-white rounded-[28px] p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Heart size={18} className="text-[#FF7AA2] fill-pink-100" />
                  <h3 className="text-base font-bold text-gray-800">This Week's Milestone</h3>
                </div>
                <p className="text-gray-700 font-semibold">{weekData.milestone}</p>
              </div>

              {/* Development details */}
              <div className="bg-white rounded-[28px] p-5 shadow-sm">
                <h3 className="text-base font-bold text-gray-800 mb-4">🧬 Baby's Development</h3>
                <div className="space-y-3">
                  {weekData.development.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-6 h-6 ${trimesterInfo.bg} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <span className={`text-xs font-bold ${trimesterInfo.text}`}>{i + 1}</span>
                      </div>
                      <p className="text-gray-700 text-sm font-medium leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mother's tip */}
              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-[28px] p-5 border border-amber-100">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">💡</span>
                  <h3 className="text-base font-bold text-amber-800">Tip for Mama</h3>
                </div>
                <p className="text-amber-700 text-sm leading-relaxed">{weekData.motherTip}</p>
              </div>

              {/* Trimester info */}
              <div className={`${trimesterInfo.bg} rounded-[28px] p-5 border border-opacity-30`}>
                <h3 className={`font-bold text-sm mb-1 ${trimesterInfo.text}`}>{trimesterInfo.label} · {trimesterInfo.range}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{trimesterInfo.desc}</p>
              </div>
            </motion.div>
          )}

          {view === 'timeline' && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-5"
            >
              <div className="space-y-2">
                {BABY_WEEKS.map((w, i) => {
                  const wTrimester = getTrimester(w.week);
                  const wInfo = TRIMESTER_INFO[wTrimester];
                  const isCurrentWeek = w.week === currentWeek;
                  const isPast = w.week < currentWeek;

                  return (
                    <button
                      key={w.week}
                      onClick={() => { setSelectedWeek(w.week); setView('week'); }}
                      className={`w-full text-left rounded-[20px] p-4 flex items-center gap-3 transition-all ${
                        isCurrentWeek
                          ? `bg-gradient-to-r ${wInfo.color} text-white shadow-md`
                          : isPast
                          ? 'bg-gray-50 opacity-60'
                          : 'bg-white shadow-sm'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${
                        isCurrentWeek ? 'bg-white bg-opacity-20' : wInfo.bg
                      }`}>
                        {w.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${isCurrentWeek ? 'text-white' : 'text-gray-800'}`}>
                            Week {w.week}
                          </span>
                          {isCurrentWeek && (
                            <span className="bg-white bg-opacity-20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              You are here
                            </span>
                          )}
                        </div>
                        <p className={`text-xs truncate ${isCurrentWeek ? 'text-white text-opacity-80' : 'text-gray-500'}`}>
                          {w.size} · {w.milestone}
                        </p>
                      </div>
                      <ChevronRight size={14} className={isCurrentWeek ? 'text-white opacity-60' : 'text-gray-300'} />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
