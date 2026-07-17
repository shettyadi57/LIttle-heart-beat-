import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion } from 'framer-motion';
import { Moon, Sun, ChevronRight } from 'lucide-react';
import type { MoodLog } from '../store/useAppStore';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😭', label: 'Very Sad', color: 'bg-blue-100 text-blue-600' },
  { value: 2, emoji: '😔', label: 'Sad', color: 'bg-indigo-100 text-indigo-600' },
  { value: 3, emoji: '😐', label: 'Okay', color: 'bg-gray-100 text-gray-600' },
  { value: 4, emoji: '😊', label: 'Happy', color: 'bg-amber-100 text-amber-600' },
  { value: 5, emoji: '😄', label: 'Great!', color: 'bg-green-100 text-green-600' },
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
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-400 to-purple-500 px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <h1 className="text-2xl font-black mb-1 relative z-10">📔 My Journal</h1>
        <p className="text-violet-100 text-sm relative z-10">Track your mood and sleep</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Affirmation card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-[28px] p-5 border border-violet-100"
        >
          <p className="text-xs text-violet-500 font-bold uppercase tracking-wider mb-2">✨ Daily Affirmation</p>
          <p className="text-violet-800 font-semibold text-sm leading-relaxed italic">{todayAffirmation}</p>
        </motion.div>

        {/* Mood check-in */}
        <div className="bg-white rounded-[28px] p-5 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-4">How are you feeling? 💭</h3>
          <div className="flex justify-between mb-6">
            {MOOD_OPTIONS.map(m => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className="flex flex-col items-center gap-1.5 group"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all ${
                  selectedMood === m.value ? m.color + ' scale-110 shadow-sm' : 'bg-gray-50'
                }`}>
                  {m.emoji}
                </div>
                <span className={`text-[10px] font-medium ${selectedMood === m.value ? 'text-gray-700' : 'text-gray-400'}`}>
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          {/* Sleep section */}
          <div className="border-t border-gray-50 pt-4">
            <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Moon size={16} className="text-violet-500" /> Last Night's Sleep
            </h4>

            <div className="flex items-center gap-3 mb-4">
              <button onClick={() => setSleepHours(h => Math.max(0, h - 0.5))} className="w-8 h-8 bg-gray-100 rounded-full font-bold text-gray-600">−</button>
              <div className="flex-1 text-center">
                <span className="text-3xl font-black text-violet-600">{sleepHours}</span>
                <span className="text-gray-500 text-sm font-medium ml-1">hrs</span>
              </div>
              <button onClick={() => setSleepHours(h => Math.min(12, h + 0.5))} className="w-8 h-8 bg-violet-500 rounded-full text-white font-bold">+</button>
            </div>

            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">Sleep Quality</p>
              <div className="flex gap-2 justify-between">
                {SLEEP_QUALITIES.map(q => (
                  <button
                    key={q.value}
                    onClick={() => setSleepQuality(q.value)}
                    className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                      sleepQuality === q.value ? 'border-violet-300 bg-violet-50' : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <span className="text-lg">{q.emoji}</span>
                    <span className="text-[9px] font-medium text-gray-500">{q.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="mt-4">
            <h4 className="text-sm font-bold text-gray-700 mb-2">Notes (optional)</h4>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How was your day? Any worries? Write it out..."
              rows={3}
              className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-violet-300 resize-none text-gray-700"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={!selectedMood}
            className={`w-full mt-4 py-4 rounded-2xl font-bold text-base shadow-md transition-all ${
              saved ? 'bg-green-500 text-white' : selectedMood ? 'bg-gradient-to-r from-violet-400 to-purple-500 text-white' : 'bg-gray-100 text-gray-400'
            }`}
          >
            {saved ? '✓ Saved!' : 'Save Journal Entry'}
          </button>
        </div>

        {/* Mood History */}
        {last7Days.length > 0 && (
          <div className="bg-white rounded-[28px] p-5 shadow-sm">
            <h3 className="text-base font-bold text-gray-800 mb-4">📊 Mood This Week</h3>

            {/* Emoji timeline */}
            <div className="flex items-end gap-1.5 mb-4 h-14">
              {last7Days.map((log, i) => {
                const height = (log.mood / 5) * 100;
                const moodOption = MOOD_OPTIONS.find(m => m.value === log.mood);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-lg ${moodOption?.color.split(' ')[0] || 'bg-gray-100'}`}
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[10px] text-gray-400">
                      {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Recent entries list */}
            <div className="space-y-2">
              {[...last7Days].reverse().slice(0, 5).map(log => (
                <div key={log.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
                  <span className="text-xl">{log.moodEmoji}</span>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-700">
                      {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                    </p>
                    {log.sleepHours > 0 && (
                      <p className="text-[11px] text-gray-400">
                        <Moon size={10} className="inline mr-1" />{log.sleepHours}h sleep
                      </p>
                    )}
                  </div>
                  {log.notes && (
                    <p className="text-xs text-gray-400 max-w-[100px] truncate">{log.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Breathing exercise CTA */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[28px] p-5 border border-blue-100">
          <h3 className="text-sm font-bold text-blue-800 mb-1">😮‍💨 Feeling stressed or anxious?</h3>
          <p className="text-blue-600 text-xs leading-relaxed mb-3">
            Try a 4-7-8 breathing exercise. Inhale for 4 sec, hold for 7, exhale for 8. This calms your nervous system.
          </p>
          <div className="bg-white rounded-2xl p-3 text-center">
            <p className="text-xs text-blue-600 font-medium">🌬️ Available in the Exercises section</p>
          </div>
        </div>
      </div>
    </div>
  );
}
