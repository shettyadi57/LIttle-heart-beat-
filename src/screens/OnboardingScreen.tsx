import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const LANGUAGES = [
  { code: 'en', label: 'English',    native: 'English'    },
  { code: 'hi', label: 'Hindi',      native: 'हिंदी'       },
  { code: 'kn', label: 'Kannada',    native: 'ಕನ್ನಡ'      },
  { code: 'ta', label: 'Tamil',      native: 'தமிழ்'      },
  { code: 'te', label: 'Telugu',     native: 'తెలుగు'     },
  { code: 'bn', label: 'Bengali',    native: 'বাংলা'      },
  { code: 'mr', label: 'Marathi',    native: 'मराठी'      },
  { code: 'gu', label: 'Gujarati',   native: 'ગુજરાતી'   },
  { code: 'ml', label: 'Malayalam',  native: 'മലയാളം'    },
];

const AVATARS = ['👩','🤰','👩‍🦰','👩‍🦱','👩‍🦳','🧕','👩‍🦲','🧑'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

interface OnboardingScreenProps {
  onComplete: () => void;
}

const STEP_META = [
  { emoji: '🌸', heading: 'Welcome, Mama!',        sub: `Let's personalise your pregnancy companion.\nThis takes about 2 minutes.` },
  { emoji: '📅', heading: 'When is your due date?', sub: `We'll calculate your week & personalise everything for you.` },
  { emoji: '🌍', heading: 'Preferred language?',    sub: 'Your AI companion will respond in your language.' },
  { emoji: '🏥', heading: 'Safety & Care Info',     sub: 'Just in case. You can update these anytime in Settings.' },
];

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
    <div className="flex flex-col h-full bg-[#fff8f3] overflow-hidden relative">
      {/* Soft background blobs */}
      <div className="bg-blob-1" /><div className="bg-blob-2" /><div className="bg-blob-3" />

      {/* ─── Header ─── */}
      <div className="relative z-10 pt-10 pb-4 px-7">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <motion.span
              className="text-2xl"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
            >
              🫀
            </motion.span>
            <span className="font-serif text-lg font-bold text-[#506072]">Nurture Calm</span>
          </div>
          <span className="label-xs text-[#74777d]">{step + 1} / {totalSteps}</span>
        </div>

        {/* Progress pill */}
        <div className="h-1.5 w-full bg-[#e8e1dc] rounded-full overflow-hidden">
          <motion.div
            className="h-full progress-gradient rounded-full"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.45, ease: 'easeInOut' }}
          />
        </div>
      </div>

      {/* ─── Step Content ─── */}
      <div className="flex-1 overflow-y-auto relative z-10 px-7 pb-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ x: 48, opacity: 0 }}
            animate={{ x: 0,  opacity: 1 }}
            exit=   {{ x: -48, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Step hero */}
            <div className="text-center pt-4 mb-7">
              <motion.div
                className="text-5xl mb-4"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1,   opacity: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 260 }}
              >
                {step === 0 ? avatar : meta.emoji}
              </motion.div>
              <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1.5">{meta.heading}</h1>
              <p className="text-sm text-[#44474c] whitespace-pre-line leading-relaxed">{meta.sub}</p>
            </div>

            {/* ── STEP 0 — Profile ── */}
            {step === 0 && (
              <div className="space-y-5">
                {/* Avatar grid */}
                <div>
                  <p className="label-xs text-[#74777d] mb-3">Choose your avatar</p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    {AVATARS.map(a => (
                      <button
                        key={a}
                        onClick={() => setAvatar(a)}
                        className={`w-12 h-12 text-2xl rounded-2xl transition-all duration-200 ${
                          avatar === a
                            ? 'bg-[#d4e4fa] ring-2 ring-[#506072] scale-110 shadow-md'
                            : 'bg-white shadow-sm hover:bg-[#faf2ed]'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <p className="label-xs text-[#74777d] mb-2">Your name</p>
                  <input
                    className="w-full bg-white border border-[#c4c6cc] focus:border-[#506072] pl-4 pr-4 py-3.5 rounded-2xl text-[#1e1b18] font-semibold text-base shadow-sm transition-colors"
                    placeholder="e.g. Priya Sharma"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    autoFocus
                  />
                </div>

                {/* Blood group */}
                <div>
                  <p className="label-xs text-[#74777d] mb-2">Blood group <span className="normal-case font-normal opacity-60">(optional)</span></p>
                  <div className="flex flex-wrap gap-2">
                    {BLOOD_GROUPS.map(bg => (
                      <button
                        key={bg}
                        onClick={() => setBloodGroup(bg)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                          bloodGroup === bg
                            ? 'bg-[#ffdad6] border-[#ba1a1a] text-[#93000a]'
                            : 'bg-white border-[#c4c6cc] text-[#44474c] hover:bg-[#f4ede7]'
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
              <div className="space-y-4">
                <div className="bg-white border border-[#c4c6cc] focus-within:border-[#506072] rounded-3xl p-5 shadow-sm transition-colors">
                  <label className="label-xs text-[#74777d] block mb-3">Estimated Due Date (EDD)</label>
                  <input
                    type="date"
                    className="w-full text-2xl font-bold text-[#1e1b18] bg-transparent"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    max={new Date(Date.now() + 280 * 86400 * 1000).toISOString().split('T')[0]}
                  />
                </div>

                {dueDatePreview && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#f4ede7] rounded-3xl p-5 border border-[#e8e1dc]"
                  >
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-3xl font-black text-[#506072]">{dueDatePreview.weeks}</p>
                        <p className="text-xs text-[#44474c] font-semibold mt-0.5">Weeks</p>
                      </div>
                      <div>
                        <p className="text-3xl font-black text-[#665a6f]">{dueDatePreview.tri}</p>
                        <p className="text-xs text-[#44474c] font-semibold mt-0.5">Trimester</p>
                      </div>
                      <div>
                        <p className="text-3xl font-black text-[#556257]">{dueDatePreview.days}</p>
                        <p className="text-xs text-[#44474c] font-semibold mt-0.5">Days left</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* ── STEP 2 — Language ── */}
            {step === 2 && (
              <div className="grid grid-cols-3 gap-2.5">
                {LANGUAGES.map(l => (
                  <button
                    key={l.code}
                    onClick={() => setLanguage(l.code)}
                    className={`p-3.5 rounded-2xl text-center border-2 transition-all ${
                      language === l.code
                        ? 'bg-[#d4e4fa] border-[#506072] shadow-sm'
                        : 'bg-white border-transparent shadow-sm hover:bg-[#faf2ed]'
                    }`}
                  >
                    <p className={`text-sm font-bold ${language === l.code ? 'text-[#506072]' : 'text-[#1e1b18]'}`}>{l.native}</p>
                    <p className="text-[10px] text-[#74777d] mt-0.5">{l.label}</p>
                  </button>
                ))}
              </div>
            )}

            {/* ── STEP 3 — Emergency / Doctor ── */}
            {step === 3 && (
              <div className="space-y-4">
                {[
                  { label: '📞 Emergency Contact', ph: '+91 98765 43210', val: emergencyContact, set: setEmergency, type: 'tel' },
                  { label: "🩺 Doctor's Name", ph: 'Dr. Meera Rao', val: doctorName, set: setDoctor, type: 'text' },
                  { label: '🏥 Hospital / Clinic', ph: 'City Maternity Hospital', val: hospitalName, set: setHospital, type: 'text' },
                ].map(field => (
                  <div key={field.label}>
                    <p className="label-xs text-[#74777d] mb-2">{field.label}</p>
                    <input
                      type={field.type}
                      className="w-full bg-white border border-[#c4c6cc] focus:border-[#506072] px-4 py-3.5 rounded-2xl text-[#1e1b18] font-semibold text-sm shadow-sm transition-colors"
                      placeholder={field.ph}
                      value={field.val}
                      onChange={e => field.set(e.target.value)}
                    />
                  </div>
                ))}

                <div className="bg-[#d8e6d8] rounded-2xl p-4 border border-[#bccabd] flex items-start gap-2.5">
                  <span className="text-[#3d4a40] text-lg">🔒</span>
                  <p className="text-[#3d4a40] text-xs font-semibold leading-relaxed">
                    All your data is stored privately on this device. Nothing is uploaded to external servers.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ─── Bottom CTA ─── */}
      <div className="relative z-10 px-7 py-6 space-y-2.5">
        {step < totalSteps - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed()}
            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm tracking-wide transition-all ${
              canProceed()
                ? 'bg-[#506072] text-white shadow-md hover:bg-[#3d4a57] active:scale-[0.98]'
                : 'bg-[#e8e1dc] text-[#74777d] cursor-not-allowed'
            }`}
          >
            Continue
            <ChevronRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleComplete}
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm bg-[#556257] text-white shadow-md hover:bg-[#3d4a40] active:scale-[0.98] transition-all"
          >
            <CheckCircle size={18} />
            Start My Journey 🌸
          </button>
        )}

        {step > 0 && (
          <button
            onClick={() => setStep(s => s - 1)}
            className="w-full py-2 text-[#74777d] font-semibold text-sm hover:text-[#44474c] transition-colors"
          >
            ← Go back
          </button>
        )}
      </div>
    </div>
  );
}
