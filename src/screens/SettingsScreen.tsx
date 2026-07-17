import React from 'react';
import { User, Globe, MessageSquare, Shield, LogOut, Heart, BookOpen, Calendar, HelpCircle, Activity, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'bn', label: 'Bengali' },
  { code: 'mr', label: 'Marathi' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'ml', label: 'Malayalam' },
];

const AVATARS = ['👩', '🤰', '👩‍🦰', '👩‍🦱', '👩‍🦳', '🧕', '👩‍🦲', '🧑'];

interface SettingsScreenProps {
  onNavigate: (screen: string) => void;
  onSignOut: () => void;
}

export default function SettingsScreen({ onNavigate, onSignOut }: SettingsScreenProps) {
  const { profile, setProfile, setOnboardingComplete } = useAppStore();

  const updateLanguage = (code: string) => {
    setProfile({ language: code });
    i18n.locale = code;
  };

  const handleSignOut = () => {
    onSignOut();
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">{i18n.t('settings') || 'Settings'}</h1>
        <p className="text-gray-500 text-xs font-semibold">Customise profile information, medical info, and settings</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-12">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-4">
          <div className="flex items-center gap-4">
            <div className="text-3xl w-14 h-14 bg-[#faf2ed] border border-[#e8e1dc] rounded-2xl flex items-center justify-center">
              {profile.avatar || '🤰'}
            </div>
            <div className="flex-1 min-w-0">
              <input 
                className="w-full text-base font-bold text-gray-850 focus:outline-none border-b border-transparent focus:border-[#e8e1dc] py-0.5"
                value={profile.name}
                onChange={(e) => setProfile({ name: e.target.value })}
                placeholder="Mama's Name"
              />
              <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-400 font-semibold">
                <span>Due Date:</span>
                <input
                  type="date"
                  value={profile.dueDate}
                  onChange={e => setProfile({ dueDate: e.target.value })}
                  className="bg-transparent focus:outline-none font-bold text-gray-500"
                />
              </div>
            </div>
          </div>

          {/* Quick Avatar switcher */}
          <div className="border-t border-[#e8e1dc] pt-3">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-2">Change Avatar</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {AVATARS.map(av => (
                <button
                  key={av}
                  onClick={() => setProfile({ avatar: av })}
                  className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center transition-all ${
                    profile.avatar === av 
                      ? 'bg-[#faf2ed] border-[#506072] border scale-105 shadow-sm' 
                      : 'bg-[#faf2ed]/45 hover:bg-gray-100'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Nav Links */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-1">
          <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-3">Quick Navigation</h3>
          
          {[
            { tag: 'nutrition', em: '🥗', title: 'Nutrition & Diet', desc: 'Foods to eat and avoid' },
            { tag: 'journal', em: '📔', title: 'Mood & Sleep Journal', desc: 'Track emotional health' },
            { tag: 'appointments', em: '🗓️', title: 'Appointments & Scans', desc: 'Doctor visits calendar' },
            { tag: 'emergency', em: '🚨', title: 'Emergency Helplines', desc: 'Panic dials and breathing bubble', isRed: true },
          ].map(nav => (
            <button
              key={nav.tag}
              onClick={() => onNavigate(nav.tag)}
              className="w-full flex items-center justify-between py-3.5 text-left border-b border-[#e8e1dc]/55 last:border-0"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{nav.em}</span>
                <div>
                  <p className={`text-xs font-bold ${nav.isRed ? 'text-[#ba1a1a]' : 'text-gray-800'}`}>{nav.title}</p>
                  <p className="text-[9px] text-gray-400 font-semibold mt-0.5">{nav.desc}</p>
                </div>
              </div>
              <ChevronRight size={14} className={nav.isRed ? 'text-[#ffdad6]' : 'text-gray-350'} />
            </button>
          ))}
        </div>

        {/* Clinic details */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-4">
          <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Clinic & Vitals Info</h3>
          
          <div>
            <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Doctor Name</label>
            <input
              className="w-full bg-[#faf2ed] px-3.5 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
              value={profile.doctorName || ''}
              onChange={e => setProfile({ doctorName: e.target.value })}
              placeholder="e.g. Dr. Meera Rao"
            />
          </div>

          <div>
            <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Hospital / Clinic</label>
            <input
              className="w-full bg-[#faf2ed] px-3.5 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
              value={profile.hospitalName || ''}
              onChange={e => setProfile({ hospitalName: e.target.value })}
              placeholder="e.g. City Maternity Hospital"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Blood Group</label>
              <input
                className="w-full bg-[#faf2ed] px-3.5 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-black text-center focus:outline-none"
                value={profile.bloodGroup || ''}
                onChange={e => setProfile({ bloodGroup: e.target.value })}
                placeholder="e.g. B+"
              />
            </div>
            <div>
              <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Emergency Contact</label>
              <input
                className="w-full bg-[#faf2ed] px-3.5 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-black text-center focus:outline-none"
                value={profile.emergencyContact || ''}
                onChange={e => setProfile({ emergencyContact: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Language Selection */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-gray-400" />
            <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider">{i18n.t('language') || 'Language'}</h2>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(lang => (
              <button 
                key={lang.code}
                onClick={() => updateLanguage(lang.code)}
                className={`px-3.5 py-1.5 rounded-full border text-[10px] font-bold transition-all ${
                  profile.language === lang.code 
                    ? 'bg-[#506072] border-[#506072] text-white' 
                    : 'bg-[#faf2ed] border-transparent text-gray-500 hover:bg-gray-50'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Translation settings */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm flex justify-between items-center">
          <div className="flex items-center gap-2">
            <MessageSquare size={16} className="text-gray-400" />
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Translate AI Responses</span>
          </div>
          <div 
            onClick={() => setProfile({ translateAI: !profile.translateAI })}
            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.translateAI ? 'bg-[#506072]' : 'bg-gray-200'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.translateAI ? 'translate-x-6' : 'translate-x-0'}`} />
          </div>
        </div>

        {/* Re-run onboarding */}
        <button
          onClick={() => {
            if (confirm("Reset onboarding? This will clear profile details for a new setup.")) {
              setOnboardingComplete(false);
              window.location.reload();
            }
          }}
          className="w-full p-3.5 bg-[#faf2ed] hover:bg-[#f4ede7] border border-[#e8e1dc] text-gray-600 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all text-center"
        >
          Re-run Onboarding Wizard ⚙️
        </button>

        {/* Log Out */}
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center justify-center p-3.5 text-[#ba1a1a] hover:bg-[#ffdad6]/40 border border-dashed border-[#ba1a1a]/20 rounded-2xl transition-colors font-bold text-xs uppercase tracking-widest"
        >
          <LogOut size={14} className="mr-2" />
          Reset Profile Info
        </button>
      </div>
    </div>
  );
}
