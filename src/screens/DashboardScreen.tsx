import React, { useEffect, useState, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getWeekData, getWeeksFromDueDate, getDaysLeft, getTrimester } from '../data/babyData';
import { motion, AnimatePresence } from 'framer-motion';
import { callGroq } from '../services/groq';
import { 
  Bell, 
  User, 
  Sparkles, 
  Play, 
  CheckSquare, 
  MessageCircle, 
  Volume2, 
  VolumeX, 
  Heart,
  ChevronRight,
  TrendingUp,
  Activity,
  Award,
  Calendar,
  Flame,
  Lightbulb,
  Compass,
  Mic,
  FileText,
  HelpCircle,
  Droplets,
  Moon,
  Baby,
  Smile
} from 'lucide-react';

interface DashboardScreenProps {
  onNavigate: (screen: string) => void;
}

const MOODS_EXPANDED = [
  { id: 'happy', label: 'Happy', emoji: '😊', value: 5, color: '#F58FA6' },
  { id: 'calm', label: 'Calm', emoji: '😌', value: 4, color: '#8BCF9D' },
  { id: 'tired', label: 'Tired', emoji: '😴', value: 3, color: '#F8B56C' },
  { id: 'emotional', label: 'Emotional', emoji: '😢', value: 3, color: '#8E7D9E' },
  { id: 'nauseous', label: 'Nauseous', emoji: '😖', value: 2, color: '#FF7B7B' },
  { id: 'excited', label: 'Excited', emoji: '😍', value: 5, color: '#F58FA6' },
];

export default function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const {
    profile,
    addMoodLog,
    getTodayMood,
    getTodayWater,
    setWaterGlasses,
    healthReadings,
    addHealthReading,
    appointments,
    exerciseStreak
  } = useAppStore();

  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [aiMotivation, setAiMotivation] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [kickCount, setKickCount] = useState(0);
  const [heartRate, setHeartRate] = useState(72);
  const [latestWeight, setLatestWeight] = useState(64.5);

  const name = profile.name || 'Adhi';
  const week = getWeeksFromDueDate(profile.dueDate) || 28; // Default 28 weeks as requested
  const daysLeft = getDaysLeft(profile.dueDate) || 84;
  const trimester = getTrimester(week);
  const weekData = getWeekData(week);
  const today = new Date().toISOString().split('T')[0];

  const todayMood = getTodayMood();
  const todayWater = getTodayWater();

  // Percentage complete (out of 40 weeks)
  const progressPercent = Math.min(100, Math.max(0, (week / 40) * 100));

  // Circular progress calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const selectMoodLocal = async (moodId: string, val: number, emoji: string) => {
    setActiveMood(moodId);
    addMoodLog({
      id: Date.now().toString(),
      date: today,
      mood: val as any,
      moodEmoji: emoji,
      sleepHours: todayMood?.sleepHours ?? 8,
      sleepQuality: todayMood?.sleepQuality ?? 4,
      notes: `Mood check-in: ${moodId}`,
      timestamp: Date.now(),
    });

    setLoadingAi(true);
    const prompt = `I am feeling ${moodId} (${emoji}) today in week ${week} of my pregnancy. Please give me a warm, positive, short motivational sentence.`;
    const response = await callGroq(prompt, profile.language, `Maternal Name: ${name}`);
    setAiMotivation(response.replace(/\*Disclaimer:.*\*/gi, '')); // remove medical disclaimer for casual check-in
    setLoadingAi(false);
  };

  const handleAddKick = () => {
    setKickCount(c => c + 1);
    // add small animation feedback
  };

  // Vitals logic
  const systolicBP = healthReadings.find(r => r.type === 'bp_systolic')?.value ?? 120;
  const diastolicBP = healthReadings.find(r => r.type === 'bp_diastolic')?.value ?? 80;

  return (
    <div className="space-y-8 pb-16">
      
      {/* ── TOP GREETING CARD ── */}
      <header className="relative bg-white/40 border border-[#FFE7EC] rounded-[32px] p-6 shadow-sm overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-left z-10">
          <h1 className="font-serif text-3xl font-bold text-[#2D2A32] flex items-center gap-2">
            🌸 Good Morning, {name}
          </h1>
          <p className="text-sm font-semibold text-[#77738A] leading-relaxed max-w-md">
            Take a slow breath. You and your little one are doing beautifully today.
          </p>
        </div>

        {/* Animated Sunrise illustration */}
        <div className="relative w-36 h-24 flex items-center justify-center overflow-hidden shrink-0 select-none">
          <motion.div 
            className="absolute bottom-0 w-24 h-24 bg-gradient-to-t from-[#F8B56C] to-[#F58FA6] rounded-full blur-xs"
            animate={{ y: [20, 0, 20] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          />
          <div className="absolute bottom-0 w-full h-2.5 bg-white/60 border-t border-[#FFE7EC] rounded-t-full backdrop-blur-md" />
          {/* Clouds */}
          <motion.span 
            className="absolute text-xl top-4 left-2 opacity-80"
            animate={{ x: [-10, 10, -10] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          >
            ☁️
          </motion.span>
          <motion.span 
            className="absolute text-xl top-6 right-2 opacity-80"
            animate={{ x: [10, -10, 10] }}
            transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
          >
            ☁️
          </motion.span>
        </div>
      </header>

      {/* ── TWO-COLUMN HERO BENTO GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Week Progress Card */}
        <div className="md:col-span-6 bg-rose-gradient rounded-[32px] p-6 border border-[#FFE7EC] shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-[#F58FA6] tracking-widest uppercase bg-white/70 px-3 py-1 rounded-full border border-[#FFE7EC]">
                Second Trimester
              </span>
              <h2 className="font-serif text-4xl font-bold text-[#2D2A32] mt-3">Week {week}</h2>
              <p className="text-xs font-semibold text-[#77738A] mt-1">Due Date: {new Date(profile.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
            
            <div className="flex gap-4 text-xs font-bold text-[#2D2A32]">
              <div>
                <span className="text-[9px] text-[#77738A] uppercase tracking-wider block">Trimester</span>
                <span className="text-[#F58FA6] font-black">{trimester === 1 ? '1st' : trimester === 2 ? '2nd' : '3rd'}</span>
              </div>
              <div className="border-l border-[#FFE7EC] pl-4">
                <span className="text-[9px] text-[#77738A] uppercase tracking-wider block">Days Left</span>
                <span className="text-[#F58FA6] font-black">{daysLeft} Days</span>
              </div>
            </div>
          </div>

          {/* Circular Progress Ring */}
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r={radius}
                className="text-[#FFE7EC] stroke-current"
                strokeWidth="8"
                fill="transparent"
              />
              <motion.circle
                cx="56"
                cy="56"
                r={radius}
                className="text-[#F58FA6] stroke-current"
                strokeWidth="8"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-lg font-black text-[#2D2A32]">{Math.round(progressPercent)}%</span>
              <span className="text-[7px] font-bold text-[#77738A] uppercase tracking-wider">Done</span>
            </div>
          </div>
        </div>

        {/* Baby Card (Pumpkin) */}
        <div 
          onClick={() => onNavigate('baby')}
          className="md:col-span-6 bg-[#FFFDFB]/80 hover:bg-[#FFFDFB] border border-[#FFE7EC] rounded-[32px] p-6 shadow-sm flex items-center justify-between gap-6 cursor-pointer transition-all"
        >
          <div className="space-y-3.5">
            <div>
              <span className="text-[9px] font-bold text-[#F8B56C] tracking-widest uppercase bg-[#FFF4E8] px-2.5 py-1 rounded-full border border-[#F8B56C]/20">
                Baby Status
              </span>
              <h3 className="font-serif text-lg font-bold text-[#2D2A32] mt-2">
                Your baby is the size of a {weekData.size}
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] font-bold text-[#2D2A32]">
              <span className="flex items-center gap-1"><Heart size={11} className="text-[#FF7B7B] animate-pulse" /> Heart: Active</span>
              <span className="flex items-center gap-1">👶 Dev: {weekData.lengthCm} cm</span>
              <span className="flex items-center gap-1">⚖️ Weight: {weekData.weightGrams}g</span>
              <span className="flex items-center gap-1">🌟 Week {week} Dev</span>
            </div>
          </div>

          <div className="w-24 h-24 bg-[#FFF8F7] border border-[#FFE7EC] rounded-[24px] flex items-center justify-center text-5xl animate-float select-none shadow-xs shrink-0">
            {weekData.emoji}
          </div>
        </div>

      </div>

      {/* ── AI MIDWIFE CARD ── */}
      <section className="bg-[#F3EFFF] border border-[#EBE6FB] rounded-[32px] p-6 shadow-sm relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4.5 z-10">
          <div className="relative w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-xs border border-[#FFE7EC] overflow-hidden shrink-0">
            <span className="text-3xl animate-breathing">👩‍⚕️</span>
            <div className="absolute inset-0 bg-[#F58FA6]/10 rounded-full animate-pulse-ring" />
          </div>
          <div>
            <h4 className="font-serif text-base font-bold text-[#2D2A32]">Hello, {name} 🌸</h4>
            <p className="text-xs font-semibold text-[#77738A] mt-0.5">I'm your AI Didi companion. How are you feeling today?</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 z-10 shrink-0">
          <button 
            onClick={() => onNavigate('chat')}
            className="px-4.5 py-2.5 bg-white border border-[#FFE7EC] text-[#F58FA6] hover:bg-[#FFE7EC] active:scale-95 transition-all text-[10px] font-extrabold uppercase tracking-widest rounded-full shadow-xs"
          >
            💬 Chat
          </button>
          <button 
            onClick={() => onNavigate('chat')}
            className="px-4.5 py-2.5 bg-white border border-[#FFE7EC] text-[#8E7D9E] hover:bg-[#F3EFFF] active:scale-95 transition-all text-[10px] font-extrabold uppercase tracking-widest rounded-full shadow-xs flex items-center gap-1"
          >
            <Mic size={12} /> Voice
          </button>
          <button 
            onClick={() => onNavigate('chat')}
            className="px-4.5 py-2.5 bg-white border border-[#FFE7EC] text-[#F8B56C] hover:bg-[#FFF4E8] active:scale-95 transition-all text-[10px] font-extrabold uppercase tracking-widest rounded-full shadow-xs"
          >
            📷 Scan Report
          </button>
        </div>
      </section>

      {/* ── HEALTH OVERVIEW BENTO GRID ── */}
      <section className="space-y-4">
        <div className="flex justify-between items-baseline">
          <h3 className="font-serif text-xl font-bold text-[#2D2A32]">Health Overview</h3>
          <span className="text-[9px] font-bold text-[#77738A] uppercase tracking-widest">Bento Diagnostics</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-12 gap-5">
          
          {/* Heart Rate Card */}
          <div className="md:col-span-3 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs">
            <div className="flex justify-between items-start">
              <span className="p-2 bg-[#FFEBEB] text-[#FF7B7B] rounded-xl"><Heart size={14} fill="currentColor" /></span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Rate</span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-serif font-bold text-[#2D2A32]">{heartRate} <span className="text-xs font-sans text-[#77738A]">bpm</span></p>
              <div className="flex justify-between items-center mt-1 text-[10px] font-bold text-[#8BCF9D]">
                <span>Normal</span>
                <span className="animate-pulse">●</span>
              </div>
            </div>
          </div>

          {/* Sleep Card */}
          <div 
            onClick={() => onNavigate('journal')}
            className="md:col-span-3 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs cursor-pointer hover:bg-white"
          >
            <div className="flex justify-between items-start">
              <span className="p-2 bg-[#F3EFFF] text-[#8E7D9E] rounded-xl"><Moon size={14} /></span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Sleep</span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-serif font-bold text-[#2D2A32]">7.5 <span className="text-xs font-sans text-[#77738A]">hrs</span></p>
              <p className="text-[10px] font-bold text-[#77738A] mt-1">Quality: Good 😌</p>
            </div>
          </div>

          {/* Water Intake Card */}
          <div 
            onClick={() => onNavigate('health')}
            className="md:col-span-3 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs cursor-pointer hover:bg-white"
          >
            <div className="flex justify-between items-start">
              <span className="p-2 bg-blue-50 text-blue-500 rounded-xl">🥤</span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Water</span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-serif font-bold text-[#2D2A32]">{todayWater} <span className="text-xs font-sans text-[#77738A]">glasses</span></p>
              <p className="text-[10px] font-bold text-[#77738A] mt-1">Goal: 8 Glasses</p>
            </div>
          </div>

          {/* Medication Card */}
          <div 
            onClick={() => onNavigate('health')}
            className="md:col-span-3 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs cursor-pointer hover:bg-white"
          >
            <div className="flex justify-between items-start">
              <span className="p-2 bg-yellow-50 text-yellow-500 rounded-xl">💊</span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Prenatals</span>
            </div>
            <div className="mt-4">
              <p className="text-lg font-serif font-bold text-[#2D2A32]">Vitamins Log</p>
              <p className="text-[10px] font-bold text-[#8BCF9D] mt-1">✓ Complete today</p>
            </div>
          </div>

          {/* Appointments Card */}
          <div 
            onClick={() => onNavigate('appointments')}
            className="md:col-span-4 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs cursor-pointer hover:bg-white"
          >
            <div className="flex justify-between items-start">
              <span className="p-2 bg-green-50 text-green-600 rounded-xl"><Calendar size={14} /></span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Visits</span>
            </div>
            <div className="mt-4">
              {appointments.length > 0 ? (
                <div>
                  <p className="text-xs font-bold text-[#2D2A32] truncate">{appointments[0].title}</p>
                  <p className="text-[10px] text-[#77738A] mt-1">{appointments[0].date}</p>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-bold text-[#2D2A32]">No upcoming scans</p>
                  <p className="text-[10px] text-[#77738A] mt-1">Add checkup logs</p>
                </div>
              )}
            </div>
          </div>

          {/* Blood Pressure Card */}
          <div 
            onClick={() => onNavigate('health')}
            className="md:col-span-4 bg-white/70 border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs cursor-pointer hover:bg-white"
          >
            <div className="flex justify-between items-start">
              <span className="p-2 bg-[#FFEBEB] text-[#FF7B7B] rounded-xl"><Activity size={14} /></span>
              <span className="text-[8px] font-extrabold text-[#77738A] uppercase">Blood Pressure</span>
            </div>
            <div className="mt-4">
              <p className="text-xl font-serif font-bold text-[#2D2A32]">{systolicBP}/{diastolicBP} <span className="text-[10px] font-sans text-[#77738A]">mmHg</span></p>
              <p className="text-[10px] font-bold text-[#77738A] mt-1">Target: {profile.bpTarget}</p>
            </div>
          </div>

          {/* Baby Kick Counter Card */}
          <div className="md:col-span-4 bg-[#FFE7EC] border border-[#FFE7EC] rounded-[24px] p-4 flex flex-col justify-between shadow-xs">
            <div className="flex justify-between items-start">
              <span className="p-2 bg-white text-[#F58FA6] rounded-xl"><Baby size={14} /></span>
              <button 
                onClick={handleAddKick}
                className="text-[8px] font-extrabold bg-[#F58FA6] text-white px-2 py-0.5 rounded-full uppercase tracking-wider active:scale-95 transition-transform"
              >
                + Count
              </button>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-serif font-bold text-[#2D2A32]">{kickCount} <span className="text-xs font-sans text-[#77738A]">Kicks</span></p>
              <p className="text-[9px] text-[#77738A] font-bold uppercase mt-1">Target: 10 kicks / 2 hours</p>
            </div>
          </div>

        </div>
      </section>

      {/* ── MOOD JOURNAL EMOJI SELECTOR ── */}
      <section className="bg-white/70 border border-[#FFE7EC] rounded-[32px] p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-lg font-bold text-[#2D2A32]">How is your mood?</h3>
          <span className="text-[9px] font-bold text-[#77738A] uppercase tracking-widest">Journal Log</span>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {MOODS_EXPANDED.map(m => {
            const isSelected = activeMood === m.id || (todayMood?.moodEmoji === m.emoji);
            return (
              <button
                key={m.id}
                onClick={() => selectMoodLocal(m.id, m.value, m.emoji)}
                className={`p-4 rounded-2xl flex flex-col items-center gap-1.5 border transition-all duration-300 ${
                  isSelected 
                    ? 'bg-[#FFE7EC] border-[#F58FA6] scale-105 shadow-xs font-bold'
                    : 'bg-white border-[#FFE7EC] hover:bg-[#FFF8F7] text-gray-500'
                }`}
              >
                <span className="text-3xl select-none">{m.emoji}</span>
                <span className="text-[10px] font-extrabold uppercase tracking-wide">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Motivational messages */}
        <AnimatePresence>
          {loadingAi && (
            <div className="h-4 bg-[#77738A]/10 animate-pulse rounded w-1/3 mt-4" />
          )}
          {aiMotivation && !loadingAi && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-[#FFEBEB] border border-[#FF7B7B]/20 p-4.5 rounded-2xl flex items-start gap-2.5 mt-4"
            >
              <Sparkles size={14} className="text-[#F58FA6] shrink-0 mt-0.5 animate-pulse" />
              <p className="text-xs font-semibold text-[#2D2A32] italic leading-relaxed">
                {aiMotivation}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

    </div>
  );
}
