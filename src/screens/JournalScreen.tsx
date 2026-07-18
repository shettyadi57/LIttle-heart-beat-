import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion } from 'framer-motion';
import { Moon, Heart, ChevronRight, BookOpen, Clock, Activity, Sparkles, Plus, AlertCircle } from 'lucide-react';
import type { MoodLog } from '../store/useAppStore';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😭', label: 'Very Sad', color: 'bg-red-50 text-[#FF7B7B] border-red-100' },
  { value: 2, emoji: '😔', label: 'Sad', color: 'bg-[#FFF8F7] text-gray-500 border-[#FFE7EC]' },
  { value: 3, emoji: '😐', label: 'Okay', color: 'bg-[#FFF8F7] text-gray-500 border-[#FFE7EC]' },
  { value: 4, emoji: '😊', label: 'Happy', color: 'bg-[#FFF8F7] text-[#8BCF9D] border-[#8BCF9D]' },
  { value: 5, emoji: '😄', label: 'Great!', color: 'bg-[#FFF8F7] text-[#F58FA6] border-[#FFE7EC]' },
];

const SLEEP_QUALITIES = [
  { value: 1, label: 'Terrible', emoji: '😩' },
  { value: 2, label: 'Poor', emoji: '😪' },
  { value: 3, label: 'Okay', emoji: '😴' },
  { value: 4, label: 'Good', emoji: '🛌' },
  { value: 5, label: 'Great', emoji: '😌' },
];

const AFFIRMATIONS = [
  'Your body is doing an incredible job growing a new life. 💖',
  'You are strong, capable, and deeply loved. 🌸',
  'Every day you are getting closer to meeting your baby. 👶',
  'It\'s okay to rest. Rest is productive when you are creating life. 🌙',
  'You are not alone on this journey. We are here with you. 🤝',
  'Your baby feels your love, warmth, and serene calm. ❤️',
  'Trust your body. It knows exactly what to do. 🌿',
  'Today you are doing your best, and that is more than enough. ✨',
];

export default function JournalScreen() {
  const { addMoodLog, moodLogs, getTodayMood } = useAppStore();
  const today = new Date().toISOString().split('T')[0];
  const todayMood = getTodayMood();

  const [selectedMood, setSelectedMood] = useState<number>(todayMood?.mood ?? 0);
  const [sleepHours, setSleepHours] = useState(todayMood?.sleepHours ?? 7);
  const [sleepQuality, setSleepQuality] = useState<number>(todayMood?.sleepQuality ?? 0);
  const [notes, setNotes] = useState(todayMood?.notes ?? '');
  const [saved, setSaved] = useState(false);

  const todayAffirmation = AFFIRMATIONS[new Date().getDay() % AFFIRMATIONS.length];

  const handleSave = () => {
    if (!selectedMood) return;
    const moodOption = MOOD_OPTIONS.find(m => m.value === selectedMood);
    addMoodLog({
      id: Date.now().toString(),
      date: today,
      mood: selectedMood as MoodLog['mood'],
      moodEmoji: moodOption?.emoji ?? '😊',
      sleepHours,
      sleepQuality: (sleepQuality || 3) as MoodLog['sleepQuality'],
      notes,
      timestamp: Date.now(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const last7Days = moodLogs
    .filter(l => {
      const date = new Date(l.date);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 7);
      return date >= cutoff;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-1">📔 Mood & Sleep Journal</h1>
        <p className="text-xs font-semibold text-[#77738A]">Reflect on emotional states, sleep cycles, and daily thoughts</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-12">
        
        {/* Affirmation Banner Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#F3EFFF] rounded-[32px] p-5 border border-[#EBE6FB] shadow-xs relative overflow-hidden"
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles size={14} className="text-[#8E7D9E] animate-pulse" />
            <span className="text-[9px] text-[#8E7D9E] font-bold uppercase tracking-widest">Affirmation for Today</span>
          </div>
          <p className="text-sm font-serif font-bold text-[#2D2A32] italic leading-relaxed">
            "{todayAffirmation}"
          </p>
        </motion.div>

        {/* Daily Entry Form */}
        <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-6">
          
          {/* Mood Section */}
          <div>
            <h3 className="font-serif text-base font-bold text-[#2D2A32] mb-4">How are you feeling?</h3>
            <div className="flex justify-between items-center gap-2">
              {MOOD_OPTIONS.map(m => {
                const isSelected = selectedMood === m.value;
                return (
                  <button
                    key={m.value}
                    onClick={() => setSelectedMood(m.value)}
                    className="flex flex-col items-center gap-2 flex-1"
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border transition-all duration-200 ${
                      isSelected 
                        ? 'bg-[#2D2A32] border-[#2D2A32] text-white scale-110 shadow-xs' 
                        : 'bg-[#FFF8F7] border-transparent hover:bg-gray-100'
                    }`}>
                      {m.emoji}
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'text-[#2D2A32] font-black' : 'text-[#77738A]'}`}>
                      {m.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sleep Section */}
          <div className="border-t border-[#FFE7EC] pt-5 space-y-5">
            <h4 className="text-xs font-bold text-[#2D2A32] uppercase tracking-widest flex items-center gap-2">
              <Moon size={14} className="text-[#F58FA6]" />
              Last Night's Sleep
            </h4>

            {/* Sleep hours incrementer */}
            <div className="flex items-center justify-between bg-[#FFF8F7] rounded-2xl p-3 border border-[#FFE7EC]">
              <button 
                onClick={() => setSleepHours(h => Math.max(0, h - 0.5))} 
                className="w-9 h-9 bg-white border border-[#FFE7EC] hover:scale-105 active:scale-95 rounded-xl font-black text-sm text-[#2D2A32] flex items-center justify-center transition-all"
              >
                −
              </button>
              <div className="text-center">
                <span className="text-3xl font-serif font-black text-[#2D2A32]">{sleepHours}</span>
                <span className="text-[10px] text-[#77738A] font-bold uppercase tracking-wider ml-1.5">Hours</span>
              </div>
              <button 
                onClick={() => setSleepHours(h => Math.min(12, h + 0.5))} 
                className="w-9 h-9 bg-[#2D2A32] text-white hover:bg-[#2D2A32]/90 active:scale-105 rounded-xl font-black text-sm flex items-center justify-center transition-all shadow-xs"
              >
                +
              </button>
            </div>

            {/* Sleep Quality slider */}
            <div>
              <p className="label-xs mb-3">Sleep Quality Rating</p>
              <div className="flex gap-2">
                {SLEEP_QUALITIES.map(q => {
                  const isSelected = sleepQuality === q.value;
                  return (
                    <button
                      key={q.value}
                      onClick={() => setSleepQuality(q.value)}
                      className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all duration-200 ${
                        isSelected 
                          ? 'border-[#F58FA6] bg-[#FFE7EC]/60 text-[#2D2A32] scale-102 shadow-xs' 
                          : 'border-[#FFE7EC] bg-white/70 text-gray-400 hover:bg-[#FFF8F7]'
                      }`}
                    >
                      <span className="text-xl select-none">{q.emoji}</span>
                      <span className="text-[8px] font-extrabold text-[#77738A] uppercase tracking-wider">{q.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Diary Thoughts Notes */}
          <div className="border-t border-[#FFE7EC] pt-5">
            <h4 className="text-xs font-bold text-[#2D2A32] uppercase tracking-widest mb-2.5">Journal Thoughts</h4>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How are you feeling mentally and physically? Log daily notes here..."
              rows={3}
              className="w-full px-4 py-3.5 rounded-2xl text-xs font-semibold leading-relaxed border border-[#FFE7EC] focus:bg-white resize-none"
            />
          </div>

          {/* Action trigger button */}
          <button
            onClick={handleSave}
            disabled={!selectedMood}
            className={`w-full mt-4 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xs transition-all duration-300 ${
              saved 
                ? 'bg-[#8BCF9D] text-white' 
                : selectedMood 
                ? 'bg-[#F58FA6] hover:bg-[#E58097] text-white active:scale-[0.99]' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
          >
            {saved ? '✓ Journal Saved Successfully' : 'Save Entry'}
          </button>
        </div>

        {/* Mood history bar chart */}
        {last7Days.length > 0 && (
          <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-4">
            <h3 className="font-serif text-base font-bold text-[#2D2A32]">Maternal Mood Trend</h3>

            {/* Custom Bar Graph */}
            <div className="flex items-end gap-3.5 h-20 pt-3 mb-6">
              {last7Days.map((log, i) => {
                const height = (log.mood / 5) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      className="w-full rounded-t-lg bg-[#F58FA6] bg-opacity-70 border-t border-[#F58FA6] transition-all hover:bg-opacity-90 cursor-pointer"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[9px] text-[#77738A] font-extrabold uppercase tracking-wider">
                      {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Recent Logs List */}
            <div className="space-y-3">
              <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block mb-2">Recent Logs</span>
              {[...last7Days].reverse().slice(0, 4).map(log => (
                <div key={log.id} className="flex items-center justify-between p-4 bg-[#FFF8F7] rounded-2xl border border-[#FFE7EC]">
                  <div className="flex items-center gap-3.5">
                    <span className="text-2xl filter drop-shadow-xs select-none">{log.moodEmoji}</span>
                    <div>
                      <p className="text-xs font-bold text-[#2D2A32]">
                        {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                      </p>
                      {log.sleepHours > 0 && (
                        <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5 flex items-center gap-1">
                          <Moon size={10} />
                          {log.sleepHours} hrs slept
                        </p>
                      )}
                    </div>
                  </div>
                  {log.notes && (
                    <p className="text-[11px] text-[#605751] font-medium max-w-[150px] truncate italic">"{log.notes}"</p>
                  )}
                </div>
              ))}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
