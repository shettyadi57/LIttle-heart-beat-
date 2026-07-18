import React, { useState } from 'react';
import { HELPLINE_NUMBERS } from '../data/babyData';
import { useAppStore } from '../store/useAppStore';
import { Phone, Wind, Heart, AlertTriangle, ChevronLeft, ShieldAlert } from 'lucide-react';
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
    idle: { scale: 0.85, label: 'Tap to start', color: '#2D2A32', duration: 0.3, bg: '#FFF8F7' },
    in: { scale: 1.15, label: 'Breathe In...', color: '#F58FA6', duration: 4, bg: '#FFE7EC' },
    hold: { scale: 1.15, label: 'Hold...', color: '#8BCF9D', duration: 7, bg: '#E8F6ED' },
    out: { scale: 0.85, label: 'Breathe Out...', color: '#8E7D9E', duration: 8, bg: '#F3EFFF' },
  };

  const bc = breathConfig[breathPhase];

  return (
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <div className="flex items-center gap-3.5">
          {onBack && (
            <button 
              onClick={onBack} 
              className="w-9 h-9 rounded-full bg-white border border-[#FFE7EC] hover:scale-105 transition-transform flex items-center justify-center text-[#2D2A32]"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#2D2A32] flex items-center gap-2">
              <ShieldAlert className="text-[#FF7B7B] animate-pulse" size={24} />
              Emergency Care SOS
            </h1>
            <p className="text-xs font-semibold text-[#77738A] mt-0.5">Maternal help logs, anxiety relief, and warning guidelines</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-12">
        {/* Navigation Switcher Tabs */}
        <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
          {(['main', 'breathing', 'danger'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                view === v 
                  ? 'bg-[#F58FA6] text-white shadow-xs' 
                  : 'text-[#77738A] hover:text-[#2D2A32]'
              }`}
            >
              {v === 'main' ? '📞 Helplines' : v === 'breathing' ? '🌬️ Anxiety Reliever' : '⚠️ Warning Signs'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {view === 'main' && (
            <motion.div
              key="sos-helplines"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {/* Personal contact */}
              {profile.emergencyContact && (
                <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-inner">
                  <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest mb-3">Family SOS Contact</p>
                  <a
                    href={`tel:${profile.emergencyContact}`}
                    className="flex items-center gap-4 hover:scale-[1.01] transition-transform"
                  >
                    <div className="w-14 h-14 bg-[#2D2A32] rounded-2xl flex items-center justify-center shadow-md shrink-0">
                      <Phone size={22} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xl font-bold text-[#2D2A32] truncate">{profile.emergencyContact}</p>
                      <p className="text-xs font-bold text-[#F58FA6] mt-0.5 uppercase tracking-wide">Click to Call Family Contact</p>
                    </div>
                  </a>
                </div>
              )}

              {/* Maternity emergency helplines list */}
              <div className="space-y-3">
                {HELPLINE_NUMBERS.map((hn, i) => (
                  <motion.a
                    key={i}
                    href={`tel:${hn.number}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center justify-between bg-white rounded-[32px] p-4.5 border border-[#FFE7EC] shadow-xs hover:border-[#2D2A32] hover:scale-[1.01] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#FFF8F7] border border-[#FFE7EC] flex items-center justify-center text-2xl flex-shrink-0 select-none shadow-xs">
                        {hn.emoji}
                      </div>
                      <div>
                        <p className="font-bold text-[#2D2A32] text-xs">{hn.name}</p>
                        <p className="text-lg font-black text-[#77738A] mt-0.5">{hn.number}</p>
                      </div>
                    </div>
                    
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF8F7] border border-[#FFE7EC] flex items-center justify-center text-[#2D2A32] hover:bg-[#FFE7EC]">
                      <Phone size={15} />
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Clinic details */}
              {profile.hospitalName && (
                <div className="bg-[#FFF8F7] rounded-[32px] p-5 border border-[#FFE7EC] text-xs">
                  <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block mb-1.5">Registered Hospital Clinic</span>
                  <p className="text-[#2D2A32] font-extrabold text-sm">{profile.hospitalName}</p>
                  {profile.doctorName && (
                    <p className="text-[#77738A] font-semibold mt-1">Primary Doctor: Dr. {profile.doctorName}</p>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {view === 'breathing' && (
            <motion.div
              key="anxiety-reliever"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs flex flex-col items-center">
                <h3 className="font-serif text-base font-bold text-[#2D2A32] mb-2">4-7-8 Breathing Calmer</h3>
                <p className="text-gray-500 text-xs text-center leading-relaxed mb-6 max-w-xs font-semibold">
                  A gentle rhythmic technique designed to reduce cortisol, slow pulse parameters, and ease pregnancy anxiety.
                </p>

                <div className="flex justify-center gap-8 text-center text-xs font-bold text-gray-400 mb-8 uppercase tracking-widest">
                  <div><span className="text-3xl font-black text-[#F58FA6] block mb-0.5">4s</span>Inhale</div>
                  <div><span className="text-3xl font-black text-[#8BCF9D] block mb-0.5">7s</span>Hold</div>
                  <div><span className="text-3xl font-black text-[#8E7D9E] block mb-0.5">8s</span>Exhale</div>
                </div>

                {/* Animated Breathing Circle */}
                <div className="relative w-52 h-52 flex items-center justify-center mb-8">
                  {breathPhase !== 'idle' && (
                    <motion.div
                      className="absolute rounded-full opacity-15"
                      style={{ backgroundColor: bc.color, width: 230, height: 230 }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  <motion.button
                    onClick={breathPhase === 'idle' ? startBreathing : stopBreathing}
                    className="w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg border border-white/60 cursor-pointer relative z-10"
                    style={{ backgroundColor: bc.bg }}
                    animate={{ scale: breathPhase === 'idle' ? 0.9 : breathPhase === 'in' || breathPhase === 'hold' ? 1.12 : 0.88 }}
                    transition={{ duration: bc.duration, ease: 'easeInOut' }}
                  >
                    <Wind size={28} style={{ color: bc.color }} />
                    <p className="font-extrabold text-[11px] uppercase tracking-wider mt-2.5" style={{ color: bc.color }}>
                      {bc.label}
                    </p>
                  </motion.button>
                </div>

                {breathPhase !== 'idle' && (
                  <div className="text-center">
                    <p className="text-[#77738A] text-[10px] font-extrabold uppercase tracking-widest">Breathing Cycle {breathCount + 1} of 4</p>
                    <div className="flex justify-center gap-2 mt-2.5">
                      {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors duration-350 ${i < breathCount ? 'bg-[#8BCF9D]' : 'bg-gray-250'}`} />
                      ))}
                    </div>
                  </div>
                )}

                {breathCount === 4 && breathPhase === 'idle' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center p-5 bg-[#E8F6ED] rounded-2xl border border-[#8BCF9D]/40 w-full mt-4"
                  >
                    <p className="text-[#8BCF9D] font-extrabold text-sm">✓ Calming Cycle Complete</p>
                    <p className="text-gray-500 text-xs mt-1 font-semibold leading-relaxed">Relax, drink a glass of water, and rest comfortably.</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'danger' && (
            <motion.div
              key="danger-checklist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-[#FFEBEB] rounded-[32px] p-5 border border-[#FF7B7B]/20 flex items-start gap-3">
                <AlertTriangle size={18} className="text-[#FF7B7B] flex-shrink-0 mt-0.5" />
                <p className="text-[#FF7B7B] text-xs font-bold leading-relaxed">
                  If you experience ANY of these signs, seek clinical care immediately. Do not delay under any circumstances.
                </p>
              </div>

              {/* Danger signs cards */}
              <div className="grid grid-cols-1 gap-2.5">
                {DANGER_SIGNS.map((sign, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="bg-white rounded-2xl p-4.5 border border-[#FFE7EC] flex items-center justify-between shadow-xs"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="text-2xl filter drop-shadow-xs select-none">{sign.emoji}</span>
                      <span className="text-xs font-bold text-[#2D2A32]">{sign.sign}</span>
                    </div>
                    <span className="bg-[#FFEBEB] text-[#FF7B7B] text-[8px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest">
                      URGENT
                    </span>
                  </motion.div>
                ))}
              </div>

              <a
                href="tel:102"
                className="w-full bg-[#FF7B7B] hover:bg-[#E56A6A] text-white rounded-2xl p-4 flex items-center justify-center gap-3.5 font-bold text-xs uppercase tracking-widest shadow-md mt-5 text-center transition-all duration-300 no-underline"
              >
                <Phone size={15} />
                Call 102 (National Ambulance Services)
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
