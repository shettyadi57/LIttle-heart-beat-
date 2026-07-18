import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, CheckCircle, ArrowLeft, Shield } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const LANGUAGES = [
  { code: 'en', label: 'English',    native: 'English'    },
  { code: 'hi', label: 'Hindi',      native: 'हिंदी'       },
  { code: 'kn', label: 'Kannada',    native: 'ಕನ್ನಡ'      },
  { code: 'ta', label: 'Tamil',      native: 'தமிழ்'      },
  { code: 'te', label: 'Telugu',     native: 'తెలుగు'     },
  { code: 'bn', label: 'Bengali',    native: 'বাংলা'      },
  { code: 'mr', label: 'Marathi',    native: 'ಮराठी'      },
  { code: 'gu', label: 'Gujarati',   native: 'ગુજરાતી'   },
  { code: 'ml', label: 'Malayalam',  native: 'മലയാളം'    },
];

const AVATARS = ['🤰', '🤰🏻', '🤰🏼', '🤰🏽', '🤰🏾', '🤰🏿', '🧕', '👩‍🦰', '👩‍🦳', '👩‍🦱'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const STEP_META = [
  { emoji: '🌸', heading: 'Welcome, Mama!',        sub: `Let's personalise your pregnancy companion.\nThis takes about 2 minutes.` },
  { emoji: '📅', heading: 'When is your due date?', sub: `We'll calculate your week & personalise everything for you.` },
  { emoji: '🌍', heading: 'Preferred language?',    sub: 'Your AI companion will respond in your language.' },
  { emoji: '🏥', heading: 'Safety & Care Info',     sub: 'Just in case. You can update these anytime in Settings.' },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { setProfile, setOnboardingComplete } = useAppStore();
  const [step, setStep]                     = useState(0);
  const [name, setName]                     = useState('');
  const [avatar, setAvatar]                 = useState('🤰');
  const [dueDate, setDueDate]               = useState('');
  const [bloodGroup, setBloodGroup]         = useState('');
  const [language, setLanguage]             = useState('en');
  const [emergencyContact, setEmergency]    = useState('');
  const [doctorName, setDoctor]             = useState('');
  const [hospitalName, setHospital]         = useState('');

  const totalSteps = 4;

  const handleComplete = () => {
    setProfile({ name, avatar, dueDate, bloodGroup, language, emergencyContact: emergencyContact || '102', doctorName, hospitalName });
    setOnboardingComplete(true);
    onComplete();
  };

  const canProceed = () => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return dueDate.length > 0;
    return true;
  };

  const meta = STEP_META[step];

  // Pregnancy preview calc
  const dueDatePreview = (() => {
    if (!dueDate) return null;
    const due  = new Date(dueDate);
    const now  = new Date();
    const conc = new Date(due); conc.setDate(conc.getDate() - 280);
    const wks  = Math.floor((now.getTime() - conc.getTime()) / (1000 * 60 * 60 * 24 * 7));
    const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const tri  = wks <= 12 ? '1st' : wks <= 27 ? '2nd' : '3rd';
    return { weeks: Math.max(1, wks), days: Math.max(0, days), tri };
  })();

  return (
    <div className="flex h-full w-full bg-[#FFF8F7] overflow-hidden relative justify-center items-center px-4">
      {/* Decorative Blobs */}
      <div className="bg-blob-1" /><div className="bg-blob-2" /><div className="bg-blob-3" />

      {/* Main Container - Large Rounded Card (32px radius) */}
      <div className="relative z-10 w-full max-w-lg bg-[#FFFDFB]/80 backdrop-blur-xl border border-[#FFE7EC] rounded-[32px] shadow-sm flex flex-col p-8 md:p-10 overflow-hidden" style={{ minHeight: '520px' }}>
        
        {/* Onboarding Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span className="text-xl animate-heartbeat text-[#F58FA6]">🫀</span>
            <span className="font-serif font-bold text-[#2D2A32] text-sm">Nurture Calm</span>
          </div>
          <span className="text-[10px] font-bold text-[#77738A] tracking-widest uppercase">Step {step + 1} of {totalSteps}</span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-[#FFE7EC] rounded-full overflow-hidden mb-8">
          <motion.div
            className="h-full progress-gradient rounded-full"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          />
        </div>

        {/* Step Contents */}
        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0,  opacity: 1 }}
              exit=   {{ x: -30, opacity: 0 }}
              transition={{ duration: 0.28, ease: 'easeInOut' }}
              className="flex-1 flex flex-col justify-between"
            >
              <div>
                {/* Step Hero Title */}
                <div className="text-center mb-6">
                  <motion.div
                    className="text-5xl mb-3 filter drop-shadow-sm select-none"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  >
                    {step === 0 ? avatar : meta.emoji}
                  </motion.div>
                  <h1 className="font-serif text-3xl font-bold text-[#2D2A32] leading-tight mb-2">{meta.heading}</h1>
                  <p className="text-xs font-semibold text-[#77738A] leading-relaxed whitespace-pre-line">{meta.sub}</p>
                </div>

                {/* ── STEP 0 — Profile ── */}
                {step === 0 && (
                  <div className="space-y-5">
                    {/* Avatar selection grid */}
                    <div>
                      <p className="label-xs mb-2">Choose your avatar</p>
                      <div className="flex flex-wrap gap-2.5 justify-center py-1">
                        {AVATARS.map(a => (
                          <button
                            key={a}
                            onClick={() => setAvatar(a)}
                            className={`w-11 h-11 text-2xl rounded-2xl flex items-center justify-center transition-all duration-200 border ${
                              avatar === a
                                ? 'bg-[#FFE7EC] border-[#F58FA6] scale-108 shadow-xs'
                                : 'bg-[#FFFDFB]/90 border border-[#FFE7EC] hover:bg-[#FFF8F7]'
                            }`}
                          >
                            {a}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Name Input */}
                    <div>
                      <label className="label-xs block mb-1.5">Your Name</label>
                      <input
                        className="w-full px-4 py-3 rounded-2xl text-sm font-bold text-[#2D2A32] border border-[#FFE7EC] focus:border-[#F58FA6]"
                        placeholder="e.g. Priya Sharma"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        autoFocus
                      />
                    </div>

                    {/* Blood group */}
                    <div>
                      <p className="label-xs mb-2">Blood Group <span className="normal-case font-medium text-[#77738A]">(optional)</span></p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {BLOOD_GROUPS.map(bg => (
                          <button
                            key={bg}
                            onClick={() => setBloodGroup(bg)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all duration-200 ${
                              bloodGroup === bg
                                ? 'bg-[#FFE7EC] border-[#F58FA6] text-[#F58FA6] shadow-xs'
                                : 'bg-[#FFFDFB]/80 border-[#FFE7EC] text-[#2D2A32] hover:bg-[#FFF8F7]'
                            }`}
                          >
                            {bg}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 1 — Due Date ── */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="bg-[#FFFDFB]/60 border border-[#FFE7EC] rounded-3xl p-5 shadow-xs flex flex-col items-center">
                      <label className="label-xs block mb-2.5 text-center">Estimated Due Date (EDD)</label>
                      <input
                        type="date"
                        className="text-xl font-bold text-[#2D2A32] bg-transparent text-center focus:outline-none border-b-2 border-transparent focus:border-[#F58FA6] pb-1 w-full max-w-[200px]"
                        value={dueDate}
                        onChange={e => setDueDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        max={new Date(Date.now() + 280 * 86400 * 1000).toISOString().split('T')[0]}
                      />
                    </div>

                    {dueDatePreview && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#FFF8F7] rounded-3xl p-5 border border-[#FFE7EC] shadow-xs"
                      >
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <p className="text-3xl font-serif font-black text-[#F58FA6]">{dueDatePreview.weeks}</p>
                            <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5">Weeks</p>
                          </div>
                          <div>
                            <p className="text-3xl font-serif font-black text-[#8E7D9E]">{dueDatePreview.tri}</p>
                            <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5">Trimester</p>
                          </div>
                          <div>
                            <p className="text-3xl font-serif font-black text-[#8BCF9D]">{dueDatePreview.days}</p>
                            <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5">Days Left</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* ── STEP 2 — Language ── */}
                {step === 2 && (
                  <div className="grid grid-cols-3 gap-2.5 py-1">
                    {LANGUAGES.map(l => (
                      <button
                        key={l.code}
                        onClick={() => setLanguage(l.code)}
                        className={`p-3.5 rounded-2xl text-center border-2 transition-all duration-200 ${
                          language === l.code
                            ? 'bg-[#FFE7EC] border-[#F58FA6] shadow-xs scale-102'
                            : 'bg-[#FFFDFB]/80 border-transparent hover:bg-[#FFF8F7]'
                        }`}
                      >
                        <p className={`text-sm font-bold ${language === l.code ? 'text-[#F58FA6]' : 'text-[#2D2A32]'}`}>{l.native}</p>
                        <p className="text-[9px] text-[#77738A] font-semibold mt-0.5">{l.label}</p>
                      </button>
                    ))}
                  </div>
                )}

                {/* ── STEP 3 — Emergency Info ── */}
                {step === 3 && (
                  <div className="space-y-4">
                    {[
                      { label: '📞 Emergency Contact', ph: '+91 98765 43210', val: emergencyContact, set: setEmergency, type: 'tel' },
                      { label: "🩺 Doctor's Name", ph: 'Dr. Meera Rao', val: doctorName, set: setDoctor, type: 'text' },
                      { label: '🏥 Hospital / Clinic', ph: 'City Maternity Hospital', val: hospitalName, set: setHospital, type: 'text' },
                    ].map(field => (
                      <div key={field.label}>
                        <label className="label-xs block mb-1.5">{field.label}</label>
                        <input
                          type={field.type}
                          className="w-full px-4 py-3.5 rounded-2xl text-sm font-bold border border-[#FFE7EC] focus:border-[#F58FA6]"
                          placeholder={field.ph}
                          value={field.val}
                          onChange={e => field.set(e.target.value)}
                        />
                      </div>
                    ))}

                    <div className="bg-[#E8F6ED] rounded-2xl p-4 border border-[#8BCF9D]/30 flex items-start gap-3">
                      <Shield size={16} className="text-[#8BCF9D] flex-shrink-0 mt-0.5" />
                      <p className="text-[#8BCF9D] text-[11px] font-semibold leading-relaxed">
                        Your medical details are stored completely offline on your device, ensuring total privacy.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Step Navigation Controls */}
              <div className="pt-8 space-y-3">
                {step < totalSteps - 1 ? (
                  <button
                    onClick={() => setStep(s => s + 1)}
                    disabled={!canProceed()}
                    className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest transition-all duration-300 ${
                      canProceed()
                        ? 'bg-[#F58FA6] text-white shadow-md hover:bg-[#E58097] active:scale-[0.99]'
                        : 'bg-[#FFE7EC] text-[#77738A] cursor-not-allowed'
                    }`}
                  >
                    Continue
                    <ChevronRight size={15} />
                  </button>
                ) : (
                  <button
                    onClick={handleComplete}
                    className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest bg-[#8BCF9D] text-white shadow-md hover:bg-[#7BC38E] active:scale-[0.99] transition-all duration-300"
                  >
                    <CheckCircle size={15} />
                    Start My Journey 🌸
                  </button>
                )}

                {step > 0 && (
                  <button
                    onClick={() => setStep(s => s - 1)}
                    className="w-full py-2 flex items-center justify-center gap-1.5 text-xs font-bold text-[#77738A] hover:text-[#2D2A32] transition-colors"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
