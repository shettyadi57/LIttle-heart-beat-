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
    // 4 seconds inhale
    setBreathPhase('in');
    setTimeout(() => {
      // 7 seconds hold
      setBreathPhase('hold');
      setTimeout(() => {
        // 8 seconds exhale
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
    idle: { scale: 0.75, label: 'Tap to start', color: '#7C3AED', duration: 0.3, bg: '#EDE9FE' },
    in: { scale: 1, label: 'Breathe In...', color: '#3B82F6', duration: 4, bg: '#EFF6FF' },
    hold: { scale: 1, label: 'Hold...', color: '#10B981', duration: 7, bg: '#ECFDF5' },
    out: { scale: 0.75, label: 'Breathe Out...', color: '#F06292', duration: 8, bg: '#FCE4EC' },
  };

  const bc = breathConfig[breathPhase];

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-red-500 to-rose-600 px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <div className="flex items-center gap-3 relative z-10">
          {onBack && (
            <button onClick={onBack} className="text-white opacity-80">
              <ChevronLeft size={26} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black">🚨 Emergency Help</h1>
            <p className="text-red-100 text-sm">Quick access when you need it most</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* View switcher */}
        <div className="flex gap-2">
          {(['main', 'breathing', 'danger'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2 rounded-2xl text-xs font-bold transition-all border-2 ${
                view === v ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-gray-100 text-gray-500'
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
                <div className="bg-pink-50 rounded-[28px] p-5 border border-pink-100">
                  <p className="text-pink-700 text-xs font-bold uppercase tracking-wider mb-3">Your Emergency Contact</p>
                  <a
                    href={`tel:${profile.emergencyContact}`}
                    className="flex items-center gap-4"
                  >
                    <div className="w-14 h-14 bg-[#F06292] rounded-2xl flex items-center justify-center shadow-md">
                      <Phone size={24} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-black text-gray-800">{profile.emergencyContact}</p>
                      <p className="text-pink-600 text-sm font-semibold">Tap to call now</p>
                    </div>
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <Phone size={16} className="text-[#F06292]" />
                    </div>
                  </a>
                </div>
              )}

              {/* Helpline numbers */}
              <div className="space-y-3">
                {HELPLINE_NUMBERS.map((hn, i) => (
                  <motion.a
                    key={i}
                    href={`tel:${hn.number}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 bg-white rounded-[24px] p-4 shadow-sm active:scale-98 transition-transform"
                  >
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                      style={{ backgroundColor: hn.color + '20' }}>
                      {hn.emoji}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">{hn.name}</p>
                      <p className="text-2xl font-black" style={{ color: hn.color }}>{hn.number}</p>
                    </div>
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: hn.color + '20' }}>
                      <Phone size={18} style={{ color: hn.color }} />
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Hospital info */}
              {profile.hospitalName && (
                <div className="bg-blue-50 rounded-[24px] p-4 border border-blue-100">
                  <p className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">Your Hospital</p>
                  <p className="text-blue-800 font-bold">{profile.hospitalName}</p>
                  {profile.doctorName && (
                    <p className="text-blue-600 text-sm">Dr. {profile.doctorName}</p>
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
              className="flex flex-col items-center"
            >
              <div className="bg-white rounded-[28px] p-6 shadow-sm w-full mb-4">
                <h3 className="text-base font-bold text-gray-800 text-center mb-2">4-7-8 Breathing Technique</h3>
                <p className="text-gray-500 text-xs text-center leading-relaxed mb-4">
                  Activates your parasympathetic nervous system, reduces anxiety and stress instantly.
                </p>

                <div className="flex justify-center gap-8 text-center text-xs text-gray-500 mb-6">
                  <div><span className="text-2xl font-black text-blue-600">4</span><br/>Inhale</div>
                  <div><span className="text-2xl font-black text-green-600">7</span><br/>Hold</div>
                  <div><span className="text-2xl font-black text-[#F06292]">8</span><br/>Exhale</div>
                </div>

                {/* Animated breathing circle */}
                <div className="flex justify-center mb-6">
                  <div className="relative flex items-center justify-center">
                    {breathPhase !== 'idle' && (
                      <motion.div
                        className="absolute rounded-full opacity-30"
                        style={{ backgroundColor: bc.color, width: 200, height: 200 }}
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                    <motion.button
                      onClick={breathPhase === 'idle' ? startBreathing : stopBreathing}
                      className="w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg cursor-pointer relative z-10"
                      style={{ backgroundColor: bc.bg }}
                      animate={{ scale: breathPhase === 'idle' ? 0.85 : breathPhase === 'in' || breathPhase === 'hold' ? 1 : 0.75 }}
                      transition={{ duration: bc.duration, ease: 'easeInOut' }}
                    >
                      <Wind size={32} style={{ color: bc.color }} />
                      <p className="font-bold text-sm mt-2" style={{ color: bc.color }}>
                        {bc.label}
                      </p>
                    </motion.button>
                  </div>
                </div>

                {breathPhase !== 'idle' && (
                  <div className="text-center">
                    <p className="text-gray-500 text-xs font-medium">Cycle {breathCount + 1} of 4</p>
                    <div className="flex justify-center gap-2 mt-2">
                      {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full ${i < breathCount ? 'bg-green-500' : 'bg-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                )}

                {breathCount === 4 && breathPhase === 'idle' && (
                  <div className="text-center p-4 bg-green-50 rounded-2xl">
                    <p className="text-green-700 font-bold text-sm">✅ Exercise Complete!</p>
                    <p className="text-green-600 text-xs mt-1">How do you feel? Remember to drink water.</p>
                  </div>
                )}
              </div>

              <div className="bg-amber-50 rounded-[24px] p-4 border border-amber-100 w-full">
                <p className="text-amber-700 text-xs font-semibold text-center">
                  💡 Tip: Practice this 2x daily, especially before sleep, for best results.
                </p>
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
              <div className="bg-red-50 rounded-[24px] p-4 border border-red-100 flex items-start gap-3">
                <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-xs leading-relaxed font-medium">
                  If you experience ANY of these signs, call your doctor or go to the hospital IMMEDIATELY. Don't wait.
                </p>
              </div>

              {DANGER_SIGNS.map((sign, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`bg-white rounded-[22px] p-4 shadow-sm flex items-center gap-3 border-l-4 ${
                    sign.severity === 'critical' ? 'border-red-400' : 'border-amber-400'
                  }`}
                >
                  <span className="text-2xl">{sign.emoji}</span>
                  <div className="flex-1">
                    <p className="text-gray-800 font-semibold text-sm">{sign.sign}</p>
                  </div>
                  <span className={`badge text-[10px] flex-shrink-0 ${
                    sign.severity === 'critical' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {sign.severity === 'critical' ? '🚨 URGENT' : '⚠️ CALL'}
                  </span>
                </motion.div>
              ))}

              <a
                href="tel:108"
                className="w-full bg-red-500 text-white rounded-[24px] p-5 flex items-center justify-center gap-3 font-black text-lg shadow-lg mt-4 block text-center"
              >
                <Phone size={24} />
                Call 108 — Emergency Ambulance
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
