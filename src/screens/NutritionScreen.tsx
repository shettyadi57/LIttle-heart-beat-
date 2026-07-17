import React, { useState } from 'react';
import { NUTRITION_DATA } from '../data/babyData';
import { Search, Info, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  iron: { bg: 'bg-[#faf2ed]', text: 'text-[#506072]', border: 'border-[#e8e1dc]' },
  calcium: { bg: 'bg-[#faf2ed]', text: 'text-[#665a6f]', border: 'border-[#e8e1dc]' },
  protein: { bg: 'bg-[#faf2ed]', text: 'text-[#556257]', border: 'border-[#bccabd]/40' },
  vitamin: { bg: 'bg-[#faf2ed]', text: 'text-[#506072]', border: 'border-[#e8e1dc]' },
  fat: { bg: 'bg-[#faf2ed]', text: 'text-[#665a6f]', border: 'border-[#e8e1dc]' },
};

const CATEGORY_LABELS: Record<string, string> = {
  iron: '🩸 Iron',
  calcium: '🦴 Calcium',
  protein: '💪 Protein',
  vitamin: '✨ Vitamins',
  fat: '🧠 Healthy Fats',
};

type Tab = 'eat' | 'avoid';
type Category = 'all' | 'iron' | 'calcium' | 'protein' | 'vitamin' | 'fat';

export default function NutritionScreen() {
  const [tab, setTab] = useState<Tab>('eat');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');

  const filteredEat = NUTRITION_DATA.eat.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredAvoid = NUTRITION_DATA.avoid.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">🥗 Nutrition Guide</h1>
        <p className="text-gray-500 text-xs font-semibold">Indian dietary recommendations during pregnancy</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#faf2ed] rounded-2xl p-1.5 border border-[#e8e1dc] mb-6">
        <button
          onClick={() => setTab('eat')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            tab === 'eat' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          ✅ Foods to Eat
        </button>
        <button
          onClick={() => setTab('avoid')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            tab === 'avoid' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          🚫 Foods to Avoid
        </button>
      </div>

      {/* Search Input */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search dietary foods..."
          className="w-full bg-white pl-11 pr-4 py-3.5 rounded-2xl text-xs font-semibold border border-[#e8e1dc] focus:outline-none focus:border-[#506072] shadow-sm transition-all"
        />
      </div>

      <div className="flex-1 overflow-y-auto pb-12">
        {tab === 'eat' ? (
          <div className="space-y-4">
            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
              <button
                onClick={() => setActiveCategory('all')}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-[10px] font-bold border transition-all ${
                  activeCategory === 'all' 
                    ? 'bg-[#506072] text-white border-[#506072]' 
                    : 'bg-white border-[#e8e1dc] text-gray-500 hover:bg-gray-50'
                }`}
              >
                🌟 All
              </button>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key as Category)}
                  className={`flex-shrink-0 px-4 py-1.5 rounded-full text-[10px] font-bold border transition-all ${
                    activeCategory === key
                      ? 'bg-[#506072] text-white border-[#506072]'
                      : 'bg-white border-[#e8e1dc] text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Disclaimer */}
            <div className="bg-[#faf2ed] p-4 rounded-2xl border border-[#e8e1dc] flex items-start gap-3">
              <Info size={16} className="text-[#506072] flex-shrink-0 mt-0.5" />
              <p className="text-gray-500 text-xs font-medium leading-relaxed">
                These dietary suggestions are for general informational purposes. Always consult with your doctor or dietitian.
              </p>
            </div>

            {/* Foods Grid */}
            <div className="grid grid-cols-1 gap-3">
              {filteredEat.map((item, i) => {
                const colors = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.vitamin;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4 border border-[#e8e1dc]"
                  >
                    <div className="w-14 h-14 bg-[#faf2ed] border border-[#e8e1dc] rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                      {item.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 text-sm truncate">{item.name}</h3>
                      <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{item.benefit}</p>
                      <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${colors.text} ${colors.bg} border ${colors.border}`}>
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Warning Info */}
            <div className="bg-[#ffdad6] p-4 rounded-2xl border border-[#ba1a1a]/20 flex items-start gap-3">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <p className="text-[#93000a] text-xs font-bold leading-relaxed">
                These foods may carry biological risks during pregnancy. Avoid them to ensure your baby's safe development.
              </p>
            </div>

            {/* Avoid list */}
            <div className="grid grid-cols-1 gap-3">
              {filteredAvoid.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4 border border-[#e8e1dc] hover:border-red-100"
                >
                  <div className="w-14 h-14 bg-red-50/50 border border-red-100 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                    {item.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-sm truncate">{item.name}</h3>
                    <p className="text-red-500 text-xs mt-0.5 font-semibold leading-relaxed">{item.reason}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
