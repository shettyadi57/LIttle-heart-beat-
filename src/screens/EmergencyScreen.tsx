import React, { useState } from 'react';
import { HELPLINE_NUMBERS } from '../data/babyData';
import { useAppStore } from '../store/useAppStore';
import { Phone, Wind, Heart, AlertTriangle, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DANGER_SIGNS = [
  { sign: 'Heavy vaginal bleeding', severity: 'critical', emoji: '🩸' },
  { sign: 'Severe abdominal pain or cramping', severity: 'critical', emoji: '😣' },
  { sign: 'Vision changes, seeing spots or flashes', severity: 'critical', emoji: '👁️' },
  { sign: 'Severe headache not relieved by rest', severity: 'critical', emoji: '🤕' },
  { sign: 'High fever (above 38°C / 100.4°F)', severity: 'critical', emoji: '🌡️' },
  { sign: 'Sudden swelling of face, hands, or feet', severity: 'urgent', emoji: '🫁' },
  { sign: 'Baby not moving for more than 2 hours', severity: 'critical', emoji: '👶' },
  { sign: 'Water leaking or gushing from vagina', severity: 'critical', emoji: '💧' },
  { sign: 'Chest pain or difficulty breathing', severity: 'critical', emoji: '💔' },
  { sign: 'Fainting, dizziness, loss of consciousness', severity: 'critical', emoji: '😵' },
  { sign: 'Burning with urination + back pain', severity: 'urgent', emoji: '🔥' },
  { sign: 'No fetal movement after week 20', severity: 'critical', emoji: '⚠️' },
];

type View = 'main' | 'breathing' | 'danger';

export default function EmergencyScreen({ onBack }: { onBack?: () => void }) {
  const { profile } = useAppStore();
  const [view, setView] = useState<View>('main');
  const [breathPhase, setBreathPhase] = useState<'idle' | 'in' | 'hold' | 'out'>('idle');
  const [breathCount, setBreathCount] = useState(0);

  const startBreathing = () => {
    setBreathPhase('in');
    setBreathCount(0);
    runBreathingCycle(0);
  };

  const runBreathingCycle = (count: number) => {
    setBreathPhase('in');
    setTimeout(() => {
      setBreathPhase('hold');
      setTimeout(() => {
        setBreathPhase('out');
        setTimeout(() => {
          const newCount = count + 1;
          setBreathCount(newCount);
          if (newCount < 4) {
            runBreathingCycle(newCount);
          } else {
            setBreathPhase('idle');
          }
        }, 8000);
      }, 7000);
    }, 4000);
  };

  const stopBreathing = () => {
    setBreathPhase('idle');
    setBreathCount(0);
  };

  const breathConfig = {
    idle: { scale: 0.85, label: 'Tap to start', color: '#506072', duration: 0.3, bg: '#faf2ed' },
    in: { scale: 1.15, label: 'Breathe In...', color: '#9babc0', duration: 4, bg: '#e8e1dc' },
    hold: { scale: 1.15, label: 'Hold...', color: '#556257', duration: 7, bg: '#d8e6d8' },
    out: { scale: 0.85, label: 'Breathe Out...', color: '#665a6f', duration: 8, bg: '#ebdaf4' },
  };

  const bc = breathConfig[breathPhase];

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <div className="flex items-center gap-3">
          {onBack && (
            <button 
              onClick={onBack} 
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#506072] border border-[#e8e1dc] shadow-sm transition-transform active:scale-95"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">🚨 Emergency Care</h1>
            <p className="text-gray-500 text-xs font-semibold">Immediate helplines, diagnostics, and breathing relief</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-12">
        {/* View Switcher Tabs */}
        <div className="flex bg-[#faf2ed] rounded-2xl p-1.5 border border-[#e8e1dc]">
          {(['main', 'breathing', 'danger'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                view === v 
                  ? 'bg-[#506072] text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {v === 'main' ? '📞 Helplines' : v === 'breathing' ? '🌬️ Breathe' : '⚠️ Danger Signs'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {view === 'main' && (
            <motion.div
              key="main"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Personal emergency contact */}
              {profile.emergencyContact && profile.emergencyContact !== '102' && (
                <div className="bg-[#faf2ed] rounded-3xl p-5 border border-[#e8e1dc] shadow-inner">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-3">Your Emergency Contact</p>
                  <a
                    href={`tel:${profile.emergencyContact}`}
                    className="flex items-center gap-4"
                  >
                    <div className="w-14 h-14 bg-[#506072] rounded-2xl flex items-center justify-center shadow-md">
                      <Phone size={24} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xl font-bold text-gray-800">{profile.emergencyContact}</p>
                      <p className="text-gray-500 text-xs font-semibold mt-0.5">Tap to call family member</p>
                    </div>
                  </a>
                </div>
              )}

              {/* Indian maternity emergency numbers */}
              <div className="space-y-3">
                {HELPLINE_NUMBERS.map((hn, i) => (
                  <motion.a
                    key={i}
                    href={`tel:${hn.number}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center justify-between bg-white rounded-3xl p-4 border border-[#e8e1dc] shadow-sm active:scale-99 transition-transform"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#faf2ed] border border-[#e8e1dc] flex items-center justify-center text-2xl flex-shrink-0">
                        {hn.emoji}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-xs">{hn.name}</p>
                        <p className="text-xl font-black text-[#506072] mt-0.5">{hn.number}</p>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-[#faf2ed] border border-[#e8e1dc] flex items-center justify-center text-[#506072]">
                      <Phone size={16} />
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Hospital details */}
              {profile.hospitalName && (
                <div className="bg-[#faf2ed] rounded-3xl p-4 border border-[#e8e1dc] text-xs">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Assigned Clinic / Hospital</p>
                  <p className="text-gray-800 font-bold text-sm">{profile.hospitalName}</p>
                  {profile.doctorName && (
                    <p className="text-gray-500 font-medium mt-0.5">Doctor in charge: Dr. {profile.doctorName}</p>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {view === 'breathing' && (
            <motion.div
              key="breathing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-white rounded-3xl p-6 border border-[#e8e1dc] shadow-sm flex flex-col items-center">
                <h3 className="font-serif text-base font-bold text-gray-800 mb-2">4-7-8 Deep Breathing</h3>
                <p className="text-gray-500 text-xs text-center leading-relaxed mb-6">
                  Soothe pregnancy anxiety, lower heart rate, and clear mental tension instantly.
                </p>

                <div className="flex justify-center gap-10 text-center text-xs font-bold text-gray-400 mb-8 uppercase tracking-wider">
                  <div><span className="text-3xl font-black text-[#9babc0]">4s</span><br/>Inhale</div>
                  <div><span className="text-3xl font-black text-[#556257]">7s</span><br/>Hold</div>
                  <div><span className="text-3xl font-black text-[#665a6f]">8s</span><br/>Exhale</div>
                </div>

                {/* Pulsing Breathing Circle */}
                <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                  {breathPhase !== 'idle' && (
                    <motion.div
                      className="absolute rounded-full opacity-20"
                      style={{ backgroundColor: bc.color, width: 220, height: 220 }}
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                    />
                  )}
                  <motion.button
                    onClick={breathPhase === 'idle' ? startBreathing : stopBreathing}
                    className="w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg border border-white/50 cursor-pointer relative z-10"
                    style={{ backgroundColor: bc.bg }}
                    animate={{ scale: breathPhase === 'idle' ? 0.9 : breathPhase === 'in' || breathPhase === 'hold' ? 1.15 : 0.85 }}
                    transition={{ duration: bc.duration, ease: 'easeInOut' }}
                  >
                    <Wind size={32} style={{ color: bc.color }} />
                    <p className="font-bold text-xs mt-2" style={{ color: bc.color }}>
                      {bc.label}
                    </p>
                  </motion.button>
                </div>

                {breathPhase !== 'idle' && (
                  <div className="text-center">
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Cycle {breathCount + 1} of 4</p>
                    <div className="flex justify-center gap-2 mt-2">
                      {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < breathCount ? 'bg-[#556257]' : 'bg-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                )}

                {breathCount === 4 && breathPhase === 'idle' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center p-4 bg-[#d8e6d8] rounded-2xl border border-[#bccabd]/40 w-full mt-4"
                  >
                    <p className="text-[#3d4a40] font-bold text-sm">✓ Meditation Cycle Complete</p>
                    <p className="text-gray-600 text-xs mt-0.5">Take a glass of warm water. Rest for 5 minutes.</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'danger' && (
            <motion.div
              key="danger"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="bg-[#ffdad6] rounded-3xl p-4 border border-[#ba1a1a]/20 flex items-start gap-3">
                <AlertTriangle size={18} className="text-[#ba1a1a] flex-shrink-0 mt-0.5" />
                <p className="text-[#93000a] text-xs font-bold leading-relaxed">
                  If you notice ANY of these signs, seek clinical care immediately. Do not delay under any circumstances.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {DANGER_SIGNS.map((sign, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="bg-white rounded-2xl p-4 border border-[#e8e1dc] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{sign.emoji}</span>
                      <span className="text-xs font-bold text-gray-800">{sign.sign}</span>
                    </div>
                    <span className="bg-[#ffdad6] text-[#ba1a1a] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      URGENT
                    </span>
                  </motion.div>
                ))}
              </div>

              <a
                href="tel:102"
                className="w-full bg-[#ba1a1a] hover:bg-[#93000a] text-white rounded-2xl p-4 flex items-center justify-center gap-3 font-bold text-sm uppercase tracking-widest shadow-md mt-5 text-center transition-all"
              >
                <Phone size={16} />
                Call 102 (National Ambulance)
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
