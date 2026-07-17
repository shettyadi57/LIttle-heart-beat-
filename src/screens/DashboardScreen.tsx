import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getWeekData, getWeeksFromDueDate, getDaysLeft, getTrimester } from '../data/babyData';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  User, 
  Sparkles, 
  Play, 
  CheckSquare, 
  MessageCircle, 
  Volume2, 
  VolumeX, 
  Droplets,
  Activity,
  Heart,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';

interface DashboardScreenProps {
  onNavigate: (screen: string) => void;
}

const MOODS = [
  { id: 'joyful', label: 'Joyful', icon: '😊', value: 5, color: 'hover:bg-[#d4e4fa] hover:text-[#0c1d2d]' },
  { id: 'calm', label: 'Calm', icon: '🥰', value: 4, color: 'hover:bg-[#d8e6d8] hover:text-[#131e16]' },
  { id: 'tired', label: 'Tired', icon: '😴', value: 3, color: 'hover:bg-[#ebdaf4] hover:text-[#21172a]' },
  { id: 'anxious', label: 'Anxious', icon: '🤢', value: 2, color: 'hover:bg-[#ffdad6] hover:text-[#93000a]' },
];

export default function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const {
    profile,
    dailyTasks,
    initDailyTasks,
    toggleDailyTask,
    addMoodLog,
    getTodayMood,
    getTodayWater,
    setWaterGlasses,
    markExerciseDone,
  } = useAppStore();

  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    initDailyTasks();
  }, []);

  const name = profile.name || 'Elena';
  const week = getWeeksFromDueDate(profile.dueDate) || 24;
  const daysLeft = getDaysLeft(profile.dueDate) || 112;
  const trimester = getTrimester(week);
  const weekData = getWeekData(week);
  const today = new Date().toISOString().split('T')[0];

  const todayMood = getTodayMood();
  const todayWater = getTodayWater();

  // Percentage complete (out of 40 weeks)
  const progressPercent = Math.min(100, Math.max(0, (week / 40) * 100));

  const selectMoodLocal = (moodId: string, val: number) => {
    setActiveMood(moodId);
    addMoodLog({
      id: Date.now().toString(),
      date: today,
      mood: val as any,
      moodEmoji: MOODS.find(m => m.id === moodId)?.icon || '😊',
      sleepHours: todayMood?.sleepHours ?? 8,
      sleepQuality: todayMood?.sleepQuality ?? 4,
      notes: 'Logged from Nurture Calm Dashboard',
      timestamp: Date.now(),
    });
  };

  const handlePlayMeditation = () => {
    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlayingAudio(false);
    } else {
      // Gentle meditation frequency hum (using browser speech or a comforting sound)
      if (!audioRef.current) {
        // Create a relaxing sine wave generator using Web Audio API! (Super Premium!)
        try {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(136.1, ctx.currentTime); // OM/Calm frequency
          
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 30); // decay over 30s
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          // @ts-ignore
          audioRef.current = { pause: () => osc.stop() };
        } catch (e) {
          console.error(e);
        }
      }
      setIsPlayingAudio(true);
      // Automatically stop after 30s
      setTimeout(() => setIsPlayingAudio(false), 30000);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Floating Header */}
      <header className="flex justify-between items-center py-2 bg-transparent">
        <h1 className="font-serif text-2xl font-bold text-[#506072]">Nurture Calm</h1>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onNavigate('settings')} 
            className="w-10 h-10 bg-white/70 backdrop-blur-md rounded-full flex items-center justify-center text-[#506072] border border-[#e8e1dc] soft-shadow hover:scale-105 transition-all"
          >
            <span className="material-symbols-outlined text-[22px]" data-icon="notifications">notifications</span>
          </button>
          <button 
            onClick={() => onNavigate('settings')} 
            className="w-10 h-10 bg-white/70 backdrop-blur-md rounded-full flex items-center justify-center text-[#506072] border border-[#e8e1dc] soft-shadow hover:scale-105 transition-all"
          >
            <span className="material-symbols-outlined text-[22px]" data-icon="account_circle">account_circle</span>
          </button>
        </div>
      </header>

      {/* Greeting Section */}
      <section className="space-y-1">
        <h2 className="font-serif text-3xl font-bold text-[#1e1b18]">Good morning, {name}</h2>
        <p className="text-gray-500 text-sm font-medium">Take a deep breath. You're doing beautifully.</p>
      </section>

      {/* Pregnancy Progress Card */}
      <section className="relative overflow-hidden bg-[#f4ede7] rounded-3xl p-6 soft-shadow border border-[#e8e1dc] bg-opacity-70 backdrop-blur-md">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="w-full md:w-1/2 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#506072] uppercase tracking-widest">Week {week}</p>
              <h3 className="font-serif text-2xl font-bold text-[#1e1b18]">Your baby is the size of a {weekData.size} {weekData.emoji}</h3>
              <p className="text-gray-500 text-xs font-medium leading-relaxed mt-1">
                {weekData.milestone || 'Your little one is developing their sleep-wake cycles and starting to grow real hair.'}
              </p>
            </div>
            {/* Progress Bar */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                <span>Conception</span>
                <span>Birth</span>
              </div>
              <div className="h-2.5 w-full bg-[#e8e1dc] rounded-full overflow-hidden">
                <div 
                  className="h-full progress-gradient rounded-full" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-right text-xs font-bold text-[#506072]">{daysLeft} days to go</p>
            </div>
          </div>
          
          <div className="w-full md:w-1/2 flex justify-center">
            <div className="relative w-40 h-40 md:w-48 md:h-48 flex items-center justify-center">
              {/* Abstract Floating Visual representative of baby size */}
              <div className="absolute inset-0 bg-[#ebdaf4] bg-opacity-40 rounded-full animate-float blur-sm" />
              <div className="relative z-10 w-28 h-28 md:w-36 md:h-36 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center soft-shadow border border-white/50">
                <span className="material-symbols-outlined text-[#665a6f] text-5xl" data-icon="child_care">child_care</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mood Check-in */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#1e1b18]">How are you feeling?</h3>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Daily Check-In</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {MOODS.map(m => {
            const isSelected = activeMood === m.id || (todayMood?.moodEmoji === m.icon);
            return (
              <button 
                key={m.id}
                onClick={() => selectMoodLocal(m.id, m.value)}
                className={`group flex flex-col items-center gap-2 p-3.5 rounded-2xl transition-all duration-300 border border-transparent ${
                  isSelected 
                    ? 'bg-[#9babc0] text-[#0c1d2d] border-[#506072] scale-102 shadow-sm' 
                    : 'bg-[#faf2ed] hover:bg-[#f4ede7] text-gray-600'
                }`}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{m.icon}</span>
                <span className="text-[10px] font-bold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Featured Meditation Card (Left, Large) */}
        <section className="md:col-span-8 group relative overflow-hidden rounded-3xl h-[320px] flex items-end p-6 cursor-pointer soft-shadow border border-[#e8e1dc]">
          <div className="absolute inset-0 z-0">
            <img 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
              src="https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80"
              alt="Meditation Lake"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          </div>
          <div className="relative z-10 space-y-2 text-white w-full">
            <div className="flex items-center gap-2">
              <span className="bg-[#506072]/80 backdrop-blur-sm px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider">
                Daily Featured
              </span>
              <span className="text-[10px] font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]" data-icon="schedule">schedule</span> 12 min
              </span>
            </div>
            <div className="flex justify-between items-end gap-4">
              <div>
                <h4 className="font-serif text-xl font-bold">Bonding with Your Baby</h4>
                <p className="text-white/80 text-xs mt-0.5 line-clamp-1">
                  A gentle mindfulness practice to connect with your little one's movements.
                </p>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handlePlayMeditation(); }}
                className="bg-white text-[#506072] p-3.5 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform"
              >
                {isPlayingAudio ? (
                  <Volume2 size={18} className="animate-pulse" />
                ) : (
                  <span className="material-symbols-outlined text-[20px]" data-icon="play_arrow">play_arrow</span>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Secondary Actions (Right sidebar bento blocks) */}
        <div className="md:col-span-4 space-y-5 flex flex-col justify-between">
          {/* Checklist Preview Box */}
          <div 
            onClick={() => onNavigate('health')}
            className="flex-1 bg-[#d8e6d8] rounded-3xl p-5 flex flex-col justify-between soft-shadow hover:opacity-95 transition-opacity cursor-pointer border border-[#c5d5c5]"
          >
            <div>
              <div className="flex justify-between items-start">
                <span className="material-symbols-outlined text-[#3d4a40]" data-icon="task_alt">task_alt</span>
                <span className="text-[9px] font-bold text-[#3d4a40] uppercase tracking-wider">Goals</span>
              </div>
              <h4 className="font-serif text-lg font-bold text-[#131e16] mt-2">Today's Tasks</h4>
            </div>
            
            <div className="space-y-2 mt-4">
              {dailyTasks.slice(0, 2).map(task => (
                <div 
                  key={task.id} 
                  onClick={(e) => { e.stopPropagation(); toggleDailyTask(task.id); }}
                  className="flex items-center gap-2 text-xs font-bold text-[#3d4a40]"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center border-[#3d4a40] ${task.completed ? 'bg-[#3d4a40]' : ''}`}>
                    {task.completed && <span className="text-white text-[9px]">✓</span>}
                  </div>
                  <span className={task.completed ? 'line-through opacity-60' : ''}>{task.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Kick Counter / Baby Kick Card */}
          <div 
            onClick={() => onNavigate('journal')}
            className="flex-1 bg-[#ebdaf4] rounded-3xl p-5 flex flex-col justify-between soft-shadow hover:opacity-95 transition-opacity cursor-pointer border border-[#d6c1e2]"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#4e4257]" data-icon="forum">forum</span>
              <span className="text-[9px] font-bold text-[#4e4257] uppercase tracking-wider">Community discussion</span>
            </div>
            <h4 className="font-serif text-base font-bold text-[#21172a] mt-2 leading-snug">Sharing Your Journey</h4>
            <p className="text-[#4e4257] text-xs font-semibold mt-1">"Is anyone else experiencing wild dreams at week 24?"</p>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex -space-x-1.5">
                <div className="w-5 h-5 rounded-full border border-white bg-slate-400 flex items-center justify-center text-[8px] text-white">👩</div>
                <div className="w-5 h-5 rounded-full border border-white bg-[#FF7AA2] flex items-center justify-center text-[8px] text-white">🤰</div>
                <div className="w-5 h-5 rounded-full border border-white bg-violet-400 flex items-center justify-center text-[8px] text-white">🧕</div>
              </div>
              <span className="text-[10px] font-bold text-[#4e4257]">+12 active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tip of the Day */}
      <section className="bg-[#faf2ed] border border-[#e8e1dc] rounded-3xl p-5 flex items-start gap-4 shadow-inner">
        <div className="bg-[#506072]/10 p-2.5 rounded-full text-[#506072] flex-shrink-0">
          <span className="material-symbols-outlined" data-icon="lightbulb">lightbulb</span>
        </div>
        <div>
          <h5 className="text-[10px] font-bold text-[#506072] uppercase tracking-wider">Wellness Tip of the Day</h5>
          <p className="text-gray-600 text-xs font-medium mt-1 italic leading-relaxed">
            "{weekData.motherTip || 'Try a gentle pelvic tilt today. It helps relieve lower back pressure as your center of gravity shifts.'}"
          </p>
        </div>
      </section>
    </div>
  );
}
