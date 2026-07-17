import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Heart, User, Calendar, Globe, Phone, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
];

const AVATARS = ['👩', '🤰', '👩‍🦰', '👩‍🦱', '👩‍🦳', '🧕', '👩‍🦲', '🧑'];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { setProfile, setOnboardingComplete } = useAppStore();
  const [step, setStep] = useState(0);

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🤰');
  const [dueDate, setDueDate] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [language, setLanguage] = useState('en');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [hospitalName, setHospitalName] = useState('');

  const totalSteps = 4;

  const handleComplete = () => {
    setProfile({
      name,
      avatar,
      dueDate,
      bloodGroup,
      language,
      emergencyContact: emergencyContact || '102',
      doctorName,
      hospitalName,
    });
    setOnboardingComplete(true);
    onComplete();
  };

  const canProceed = () => {
    switch (step) {
      case 0: return name.trim().length >= 2;
      case 1: return dueDate.length > 0;
      case 2: return true; // language optional
      case 3: return true; // contact optional
      default: return false;
    }
  };

  const slideVariants = {
    enter: { x: 60, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -60, opacity: 0 },
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#FCE4EC] via-[#FFF5F8] to-[#F3E5F5]">
      {/* Header */}
      <div className="pt-12 pb-4 px-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
              <Heart className="text-[#F06292] fill-[#F06292]" size={28} />
            </motion.div>
            <span className="text-lg font-bold text-gray-800">Little HeartBeat</span>
          </div>
          <span className="text-sm text-gray-400 font-medium">{step + 1} / {totalSteps}</span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-pink-100 h-1.5 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#F06292] to-[#E91E8C] rounded-full"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-hidden px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="h-full"
          >
            {step === 0 && (
              <div className="pt-4">
                <div className="text-center mb-8">
                  <div className="text-6xl mb-4">{avatar}</div>
                  <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome, Mama! 💖</h1>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Let's set up your pregnancy companion.<br/>This will only take 2 minutes.
                  </p>
                </div>

                {/* Avatar picker */}
                <div className="mb-6">
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-3">Choose your avatar</p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    {AVATARS.map(a => (
                      <button
                        key={a}
                        onClick={() => setAvatar(a)}
                        className={`w-12 h-12 text-2xl rounded-2xl transition-all ${
                          avatar === a ? 'bg-pink-100 ring-2 ring-[#F06292] scale-110' : 'bg-white shadow-sm'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name input */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Your name</p>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      className="w-full bg-white pl-11 pr-4 py-4 rounded-2xl text-gray-800 font-medium shadow-sm border border-pink-100 focus:outline-none focus:border-[#F06292] text-base"
                      placeholder="e.g. Priya Sharma"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>

                {/* Blood group */}
                <div className="mt-4">
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Blood Group (optional)</p>
                  <div className="flex flex-wrap gap-2">
                    {BLOOD_GROUPS.map(bg => (
                      <button
                        key={bg}
                        onClick={() => setBloodGroup(bg)}
                        className={`px-4 py-2 rounded-full text-sm font-bold border transition-all ${
                          bloodGroup === bg ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="pt-4">
                <div className="text-center mb-8">
                  <div className="text-5xl mb-4">📅</div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">When is your due date?</h2>
                  <p className="text-gray-500 text-sm">We'll calculate your week and personalize everything for you.</p>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm border border-pink-100 mb-6">
                  <label className="text-xs text-gray-500 uppercase font-bold tracking-wider block mb-3">
                    <Calendar size={14} className="inline mr-1" /> Estimated Due Date (EDD)
                  </label>
                  <input
                    type="date"
                    className="w-full text-xl font-bold text-gray-800 focus:outline-none"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    max={new Date(Date.now() + 280 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  />
                </div>

                {dueDate && (() => {
                  const due = new Date(dueDate);
                  const now = new Date();
                  const conception = new Date(due);
                  conception.setDate(conception.getDate() - 280);
                  const weeks = Math.floor((now.getTime() - conception.getTime()) / (1000 * 60 * 60 * 24 * 7));
                  const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  const trimester = weeks <= 12 ? '1st' : weeks <= 27 ? '2nd' : '3rd';
                  return (
                    <div className="bg-pink-50 rounded-3xl p-5 border border-pink-100">
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div>
                          <p className="text-2xl font-black text-[#F06292]">{Math.max(1, weeks)}</p>
                          <p className="text-xs text-gray-500 font-medium">Weeks</p>
                        </div>
                        <div>
                          <p className="text-2xl font-black text-[#7C3AED]">{trimester}</p>
                          <p className="text-xs text-gray-500 font-medium">Trimester</p>
                        </div>
                        <div>
                          <p className="text-2xl font-black text-[#10B981]">{Math.max(0, daysLeft)}</p>
                          <p className="text-xs text-gray-500 font-medium">Days Left</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {step === 2 && (
              <div className="pt-4">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">🌍</div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Choose your language</h2>
                  <p className="text-gray-500 text-sm">AI companion will respond in your language.</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className={`p-3 rounded-2xl text-center transition-all border-2 ${
                        language === lang.code
                          ? 'bg-pink-50 border-[#F06292] shadow-sm'
                          : 'bg-white border-transparent shadow-sm'
                      }`}
                    >
                      <p className={`text-sm font-bold ${language === lang.code ? 'text-[#F06292]' : 'text-gray-700'}`}>
                        {lang.native}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{lang.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="pt-4">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">🏥</div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Emergency & Doctor Info</h2>
                  <p className="text-gray-500 text-sm">For safety. You can update these later in Settings.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">
                      <Phone size={12} className="inline mr-1" /> Emergency Contact Number
                    </p>
                    <input
                      type="tel"
                      className="w-full bg-white p-4 rounded-2xl text-gray-800 font-medium shadow-sm border border-pink-100 focus:outline-none focus:border-[#F06292]"
                      placeholder="e.g. +91 98765 43210"
                      value={emergencyContact}
                      onChange={e => setEmergencyContact(e.target.value)}
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">
                      Doctor's Name (optional)
                    </p>
                    <input
                      className="w-full bg-white p-4 rounded-2xl text-gray-800 font-medium shadow-sm border border-pink-100 focus:outline-none focus:border-[#F06292]"
                      placeholder="e.g. Dr. Meera Rao"
                      value={doctorName}
                      onChange={e => setDoctorName(e.target.value)}
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">
                      Hospital / Clinic (optional)
                    </p>
                    <input
                      className="w-full bg-white p-4 rounded-2xl text-gray-800 font-medium shadow-sm border border-pink-100 focus:outline-none focus:border-[#F06292]"
                      placeholder="e.g. City Maternity Hospital"
                      value={hospitalName}
                      onChange={e => setHospitalName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-6 bg-green-50 p-4 rounded-2xl border border-green-100">
                  <p className="text-green-700 text-xs font-medium text-center">
                    🔒 All your data is stored privately on this device only.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="p-6 pb-10">
        {step < totalSteps - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed()}
            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-base shadow-lg transition-all ${
              canProceed()
                ? 'bg-gradient-to-r from-[#F06292] to-[#E91E8C] text-white shadow-pink-200'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            Continue
            <ChevronRight size={20} />
          </button>
        ) : (
          <button
            onClick={handleComplete}
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-base bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-lg shadow-green-200"
          >
            <CheckCircle size={20} />
            Start My Journey! 🎉
          </button>
        )}

        {step > 0 && (
          <button
            onClick={() => setStep(s => s - 1)}
            className="w-full mt-3 py-3 text-gray-400 font-medium text-sm"
          >
            ← Go Back
          </button>
        )}
      </div>
    </div>
  );
}
