import React, { useState } from 'react';
import { NUTRITION_DATA } from '../data/babyData';
import { Search, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  iron: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
  calcium: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
  protein: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
  vitamin: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100' },
  fat: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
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
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-400 to-emerald-500 px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <h1 className="text-2xl font-black mb-1 relative z-10">🥗 Nutrition Guide</h1>
        <p className="text-green-100 text-sm relative z-10">Indian diet recommendations for pregnancy</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-gray-100">
        <button
          onClick={() => setTab('eat')}
          className={`flex-1 py-3 text-sm font-bold transition-colors border-b-2 ${
            tab === 'eat' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-400'
          }`}
        >
          ✅ Foods to Eat
        </button>
        <button
          onClick={() => setTab('avoid')}
          className={`flex-1 py-3 text-sm font-bold transition-colors border-b-2 ${
            tab === 'avoid' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-400'
          }`}
        >
          🚫 Foods to Avoid
        </button>
      </div>

      {/* Search */}
      <div className="px-5 py-3 bg-white border-b border-gray-50">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search foods..."
            className="w-full bg-gray-50 pl-9 pr-4 py-2.5 rounded-2xl text-sm border border-gray-100 focus:outline-none focus:border-green-300"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'eat' && (
          <div className="p-5">
            {/* Category filter */}
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1 -mx-1 px-1">
              <button
                onClick={() => setActiveCategory('all')}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  activeCategory === 'all' ? 'bg-green-500 text-white border-green-500' : 'bg-white border-gray-200 text-gray-600'
                }`}
              >
                🌟 All
              </button>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                const colors = CATEGORY_COLORS[key];
                return (
                  <button
                    key={key}
                    onClick={() => setActiveCategory(key as Category)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      activeCategory === key
                        ? `${colors.bg} ${colors.text} ${colors.border}`
                        : 'bg-white border-gray-200 text-gray-500'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Disclaimer */}
            <div className="bg-blue-50 p-4 rounded-2xl flex items-start gap-3 mb-5 border border-blue-100">
              <Info size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="text-blue-700 text-xs leading-relaxed">
                These recommendations are for general guidance. Please consult your doctor or dietitian for personalized advice.
              </p>
            </div>

            <div className="space-y-3">
              {filteredEat.map((item, i) => {
                const colors = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.vitamin;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-[22px] p-4 shadow-sm flex items-center gap-4"
                  >
                    <div className={`w-14 h-14 ${colors.bg} rounded-2xl flex items-center justify-center text-3xl flex-shrink-0`}>
                      {item.emoji}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                      <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{item.benefit}</p>
                      <span className={`badge mt-1.5 ${colors.bg} ${colors.text} text-[10px]`}>
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'avoid' && (
          <div className="p-5">
            <div className="bg-red-50 p-4 rounded-2xl flex items-start gap-3 mb-5 border border-red-100">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <p className="text-red-700 text-xs leading-relaxed">
                These foods may pose risks during pregnancy. When in doubt, always ask your doctor before consuming.
              </p>
            </div>

            <div className="space-y-3">
              {filteredAvoid.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-[22px] p-4 shadow-sm flex items-center gap-4 border border-red-50"
                >
                  <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                    {item.emoji}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                    <p className="text-red-500 text-xs mt-0.5 leading-relaxed">{item.reason}</p>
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
