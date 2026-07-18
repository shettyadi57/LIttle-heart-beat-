import React, { useState } from 'react';
import { NUTRITION_DATA } from '../data/babyData';
import { Search, Info, ChevronRight, Apple, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  iron: { bg: 'bg-[#FFE7EC]', text: 'text-[#F58FA6]', border: 'border-[#F58FA6]/30' },
  calcium: { bg: 'bg-[#FFF8F7]', text: 'text-[#8E7D9E]', border: 'border-[#FFE7EC]' },
  protein: { bg: 'bg-[#E8F6ED]', text: 'text-[#8BCF9D]', border: 'border-[#8BCF9D]/30' },
  vitamin: { bg: 'bg-[#FFF8F7]', text: 'text-[#F58FA6]', border: 'border-[#FFE7EC]' },
  fat: { bg: 'bg-[#FFF8F7]', text: 'text-[#8E7D9E]', border: 'border-[#FFE7EC]' },
};

const CATEGORY_LABELS: Record<string, string> = {
  iron: '🩸 Iron-Rich',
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
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-0.5">🥗 Nutrition & Diet Guide</h1>
        <p className="text-xs font-semibold text-[#77738A]">Dietary recommendation insights for pregnancy stages</p>
      </div>

      {/* Tab Selectors */}
      <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
        <button
          onClick={() => setTab('eat')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            tab === 'eat' 
              ? 'bg-[#2D2A32] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          ✅ Nutritious Foods
        </button>
        <button
          onClick={() => setTab('avoid')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            tab === 'avoid' 
              ? 'bg-[#2D2A32] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          🚫 Foods to Avoid
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search items (e.g. spinach, ragi, papaya...)"
          className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-xs font-semibold"
        />
      </div>

      <div className="flex-1 overflow-y-auto pb-12">
        {tab === 'eat' ? (
          <div className="space-y-6">
            {/* Category Filter Horizontal Scroll */}
            <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
              <button
                onClick={() => setActiveCategory('all')}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-bold border transition-all duration-200 ${
                  activeCategory === 'all' 
                    ? 'bg-[#2D2A32] text-white border-[#2D2A32]' 
                    : 'bg-white border-[#FFE7EC] text-[#77738A] hover:bg-gray-55'
                }`}
              >
                🌟 All Categories
              </button>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key as Category)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-bold border transition-all duration-200 ${
                    activeCategory === key
                      ? 'bg-[#2D2A32] text-white border-[#2D2A32]'
                      : 'bg-white border-[#FFE7EC] text-[#77738A] hover:bg-gray-55'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Scientific disclaimer */}
            <div className="bg-[#FFF8F7] p-4.5 rounded-[24px] border border-[#FFE7EC] flex items-start gap-3">
              <Info size={16} className="text-[#F58FA6] flex-shrink-0 mt-0.5" />
              <p className="text-gray-500 text-xs font-semibold leading-relaxed">
                Dietary recommendations should be balanced with maternal histories. Please consult your physician or clinical nutritionist.
              </p>
            </div>

            {/* Foods Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEat.map((item, i) => {
                const colors = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.vitamin;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="bg-white rounded-[28px] p-4.5 shadow-xs flex items-center gap-4 border border-[#FFE7EC]"
                  >
                    <div className="w-14 h-14 bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 select-none shadow-xs">
                      {item.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[#2D2A32] text-sm truncate">{item.name}</h3>
                      <p className="text-gray-500 text-xs mt-0.5 leading-relaxed font-semibold">{item.benefit}</p>
                      <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-widest ${colors.text} ${colors.bg} border ${colors.border}`}>
                        {CATEGORY_LABELS[item.category].split(' ').slice(1).join(' ')}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Warning Info */}
            <div className="bg-[#FFEBEB] p-4.5 rounded-[24px] border border-[#FF7B7B]/20 flex items-start gap-3 shadow-xs">
              <span className="text-xl flex-shrink-0 select-none">⚠️</span>
              <p className="text-[#FF7B7B] text-xs font-bold leading-relaxed">
                Avoid consuming these items to reduce the risk of biological toxicity or contractions during development.
              </p>
            </div>

            {/* Avoid list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAvoid.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="bg-white rounded-[28px] p-4.5 shadow-xs flex items-center gap-4 border border-[#FFE7EC] hover:border-[#FFEBEB]/45"
                >
                  <div className="w-14 h-14 bg-[#FFEBEB]/45 border border-[#FFEBEB]/75 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 select-none shadow-xs">
                    {item.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#2D2A32] text-sm truncate">{item.name}</h3>
                    <p className="text-[#FF7B7B] text-xs mt-1 font-bold leading-relaxed">{item.reason}</p>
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
