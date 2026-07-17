import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion } from 'framer-motion';
import { Moon, Heart, ChevronRight, BookOpen, Clock, Activity } from 'lucide-react';
import type { MoodLog } from '../store/useAppStore';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😭', label: 'Very Sad', color: 'bg-red-50 text-[#ba1a1a] border-red-100' },
  { value: 2, emoji: '😔', label: 'Sad', color: 'bg-[#faf2ed] text-gray-600 border-[#e8e1dc]' },
  { value: 3, emoji: '😐', label: 'Okay', color: 'bg-[#faf2ed] text-gray-600 border-[#e8e1dc]' },
  { value: 4, emoji: '😊', label: 'Happy', color: 'bg-[#faf2ed] text-[#556257] border-[#bccabd]/40' },
  { value: 5, emoji: '😄', label: 'Great!', color: 'bg-[#faf2ed] text-[#506072] border-[#e8e1dc]' },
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
  'You are strong, capable, and loved. 🌸',
  'Every day you are getting closer to meeting your baby. 👶',
  'It\'s okay to rest. Rest is productive when you are creating life. 🌙',
  'You are not alone on this journey. We are here with you. 🤝',
  'Your baby feels your love and warmth. ❤️',
  'Trust your body. It knows exactly what to do. 🌿',
  'Today you are doing your best, and that is enough. ✨',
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
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">📔 Daily Journal</h1>
        <p className="text-gray-500 text-xs font-semibold">Track your mood, sleep, and daily maternal journal</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-12">
        {/* Affirmation Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#ebdaf4] rounded-3xl p-5 border border-[#d6c1e2] bg-opacity-70"
        >
          <p className="text-[10px] text-[#6b5e74] font-bold uppercase tracking-wider mb-1.5">✨ Daily Affirmation</p>
          <p className="text-[#21172a] font-serif text-sm font-semibold italic leading-relaxed">
            "{todayAffirmation}"
          </p>
        </motion.div>

        {/* Entry Card */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
          <h3 className="font-serif text-base font-bold text-gray-800 mb-4">How are you feeling?</h3>
          <div className="flex justify-between mb-6">
            {MOOD_OPTIONS.map(m => {
              const isSelected = selectedMood === m.value;
              return (
                <button
                  key={m.value}
                  onClick={() => setSelectedMood(m.value)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl border transition-all ${
                    isSelected 
                      ? 'bg-[#506072] border-[#506072] text-white scale-110 shadow-sm' 
                      : 'bg-[#faf2ed] border-transparent text-gray-400'
                  }`}>
                    {m.emoji}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'text-gray-800' : 'text-gray-400'}`}>
                    {m.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sleep segment */}
          <div className="border-t border-[#e8e1dc] pt-4">
            <h4 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Moon size={14} className="text-[#506072]" />
              <span>Last Night's Sleep</span>
            </h4>

            <div className="flex items-center gap-3 mb-4">
              <button 
                onClick={() => setSleepHours(h => Math.max(0, h - 0.5))} 
                className="w-8 h-8 bg-[#faf2ed] hover:bg-[#f4ede7] rounded-full font-bold text-gray-600 flex items-center justify-center border border-[#e8e1dc]"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <span className="text-3xl font-serif font-black text-[#506072]">{sleepHours}</span>
                <span className="text-gray-400 text-xs font-bold uppercase tracking-wider ml-1">hours</span>
              </div>
              <button 
                onClick={() => setSleepHours(h => Math.min(12, h + 0.5))} 
                className="w-8 h-8 bg-[#506072] hover:bg-[#3d4a57] rounded-full text-white font-bold flex items-center justify-center shadow-sm"
              >
                +
              </button>
            </div>

            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Sleep Quality</p>
              <div className="flex gap-1.5 justify-between">
                {SLEEP_QUALITIES.map(q => {
                  const isSelected = sleepQuality === q.value;
                  return (
                    <button
                      key={q.value}
                      onClick={() => setSleepQuality(q.value)}
                      className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                        isSelected 
                          ? 'border-[#506072] bg-[#faf2ed] text-gray-800' 
                          : 'border-[#e8e1dc]/60 bg-white text-gray-400 hover:bg-[#faf2ed]/30'
                      }`}
                    >
                      <span className="text-lg">{q.emoji}</span>
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider">{q.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="mt-5 border-t border-[#e8e1dc] pt-4">
            <h4 className="text-xs font-bold text-gray-700 mb-2">Notes & Thoughts</h4>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How was your day? Any worries? Write it out..."
              rows={3}
              className="w-full bg-[#faf2ed] p-3 rounded-2xl border border-transparent focus:border-[#e8e1dc] text-xs font-medium focus:outline-none resize-none text-gray-700 leading-relaxed"
            />
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={!selectedMood}
            className={`w-full mt-4 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-sm transition-all ${
              saved 
                ? 'bg-[#556257] text-white' 
                : selectedMood 
                ? 'bg-[#506072] hover:bg-[#3d4a57] text-white' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {saved ? '✓ Saved Successfully' : 'Save Journal Entry'}
          </button>
        </div>

        {/* Mood History Chart */}
        {last7Days.length > 0 && (
          <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
            <h3 className="font-serif text-base font-bold text-gray-800 mb-4">Maternal Mood Tracker</h3>

            {/* Visual Bar Graph */}
            <div className="flex items-end gap-2.5 mb-5 h-16 pt-2">
              {last7Days.map((log, i) => {
                const height = (log.mood / 5) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className="w-full rounded-t-md bg-[#9babc0] bg-opacity-70 border-t border-[#506072]"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                      {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Recent Logs list */}
            <div className="space-y-2">
              {[...last7Days].reverse().slice(0, 4).map(log => (
                <div key={log.id} className="flex items-center justify-between p-3.5 bg-[#faf2ed] rounded-2xl border border-[#e8e1dc]/60">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{log.moodEmoji}</span>
                    <div>
                      <p className="text-xs font-bold text-gray-700">
                        {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                      </p>
                      {log.sleepHours > 0 && (
                        <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                          <Moon size={10} className="inline mr-1" />{log.sleepHours} hrs slept
                        </p>
                      )}
                    </div>
                  </div>
                  {log.notes && (
                    <p className="text-xs text-gray-400 max-w-[120px] truncate italic">"{log.notes}"</p>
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
