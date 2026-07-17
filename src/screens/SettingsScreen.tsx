import React from 'react';
import { User, Globe, MessageSquare, Shield, LogOut, Heart, BookOpen, Calendar, HelpCircle, Activity } from 'lucide-react';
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

const AVATARS = ['👩', '🤰', '👩‍🦰', '👩‍🦱', '👩‍🦱', '🧕', '👩‍🦲', '🧑'];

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
    <div className="p-5 pt-12 pb-28 space-y-5">
      <h1 className="text-2xl font-black text-gray-800">{i18n.t('settings') || 'Settings'}</h1>

      {/* Profile Section */}
      <div className="bg-white rounded-[28px] p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="text-4xl w-14 h-14 bg-pink-50 rounded-2xl flex items-center justify-center">
            {profile.avatar || '🤰'}
          </div>
          <div className="flex-1">
            <input 
              className="w-full text-lg font-bold text-gray-800 focus:outline-none border-b border-transparent focus:border-pink-200 py-0.5"
              value={profile.name}
              onChange={(e) => setProfile({ name: e.target.value })}
              placeholder="Your Name"
            />
            <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-400 font-medium">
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

        {/* Avatar Quick Switcher */}
        <div className="border-t border-gray-50 pt-3">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Change Avatar</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {AVATARS.map(av => (
              <button
                key={av}
                onClick={() => setProfile({ avatar: av })}
                className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center transition-all ${
                  profile.avatar === av ? 'bg-pink-100 ring-2 ring-[#FF7AA2] scale-105' : 'bg-gray-50'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Quick Links */}
      <div className="bg-white rounded-[28px] p-5 shadow-sm space-y-1">
        <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-3">Quick Navigation</h3>
        
        <button
          onClick={() => onNavigate('nutrition')}
          className="w-full flex items-center justify-between py-3 text-left border-b border-gray-50 last:border-0"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">🥗</span>
            <div>
              <p className="text-sm font-bold text-gray-800">Nutrition & Diet</p>
              <p className="text-[10px] text-gray-400">Pregnancy foods to eat and avoid</p>
            </div>
          </div>
          <span className="text-gray-300">➔</span>
        </button>

        <button
          onClick={() => onNavigate('journal')}
          className="w-full flex items-center justify-between py-3 text-left border-b border-gray-50 last:border-0"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">📔</span>
            <div>
              <p className="text-sm font-bold text-gray-800">Mood & Sleep Journal</p>
              <p className="text-[10px] text-gray-400">Track emotional wellness and rest</p>
            </div>
          </div>
          <span className="text-gray-300">➔</span>
        </button>

        <button
          onClick={() => onNavigate('appointments')}
          className="w-full flex items-center justify-between py-3 text-left border-b border-gray-50 last:border-0"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">🗓️</span>
            <div>
              <p className="text-sm font-bold text-gray-800">Appointments & Tests</p>
              <p className="text-[10px] text-gray-400">Doctor visits and lab screening timeline</p>
            </div>
          </div>
          <span className="text-gray-300">➔</span>
        </button>

        <button
          onClick={() => onNavigate('emergency')}
          className="w-full flex items-center justify-between py-3 text-left last:border-0"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">🚨</span>
            <div>
              <p className="text-sm font-bold text-red-600">Emergency & Helplines</p>
              <p className="text-[10px] text-red-400">Breathing exercise and quick dial numbers</p>
            </div>
          </div>
          <span className="text-red-300">➔</span>
        </button>
      </div>

      {/* Patient & Clinic Details */}
      <div className="bg-white rounded-[28px] p-5 shadow-sm space-y-4">
        <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Clinic & Vitals Info</h3>
        
        <div>
          <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Doctor Name</label>
          <input
            className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm text-gray-800 focus:outline-none focus:border-pink-200"
            value={profile.doctorName || ''}
            onChange={e => setProfile({ doctorName: e.target.value })}
            placeholder="e.g. Dr. Meera Rao"
          />
        </div>

        <div>
          <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Hospital / Clinic</label>
          <input
            className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm text-gray-800 focus:outline-none focus:border-pink-200"
            value={profile.hospitalName || ''}
            onChange={e => setProfile({ hospitalName: e.target.value })}
            placeholder="e.g. City Maternity Hospital"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Blood Group</label>
            <input
              className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm text-center font-bold text-gray-800 focus:outline-none focus:border-pink-200"
              value={profile.bloodGroup || ''}
              onChange={e => setProfile({ bloodGroup: e.target.value })}
              placeholder="e.g. B+"
            />
          </div>
          <div>
            <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Emergency contact</label>
            <input
              className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm text-center font-bold text-gray-800 focus:outline-none focus:border-pink-200"
              value={profile.emergencyContact}
              onChange={e => setProfile({ emergencyContact: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Language Section */}
      <div className="bg-white rounded-[28px] p-5 shadow-sm">
        <div className="flex items-center mb-3">
          <Globe size={18} className="text-gray-400 mr-2" />
          <h2 className="text-sm font-bold text-gray-700">{i18n.t('language') || 'Language'}</h2>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map(lang => (
            <button 
              key={lang.code}
              onClick={() => updateLanguage(lang.code)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                profile.language === lang.code ? 'bg-pink-50 border-pink-200 text-[#FF7AA2]' : 'bg-gray-50 border-gray-100 text-gray-600'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Translation Settings */}
      <div className="bg-white rounded-[28px] p-5 shadow-sm flex justify-between items-center">
        <div className="flex items-center">
          <MessageSquare size={18} className="text-gray-400 mr-2" />
          <span className="text-sm text-gray-700 font-bold">{i18n.t('translate_ai') || 'Translate AI Responses'}</span>
        </div>
        <div 
          onClick={() => setProfile({ translateAI: !profile.translateAI })}
          className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.translateAI ? 'bg-[#FF7AA2]' : 'bg-gray-200'}`}
        >
          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.translateAI ? 'translate-x-6' : 'translate-x-0'}`} />
        </div>
      </div>

      {/* Onboarding Trigger button */}
      <button
        onClick={() => {
          if (confirm("Reset onboarding? This will allow you to re-run the startup wizard.")) {
            setOnboardingComplete(false);
            window.location.reload();
          }
        }}
        className="w-full p-4 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl text-xs font-bold transition-colors text-center"
      >
        Re-run Onboarding Wizard ⚙️
      </button>

      {/* Sign Out */}
      <button 
        onClick={handleSignOut}
        className="w-full flex items-center justify-center p-4 text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-colors"
      >
        <LogOut size={18} className="mr-2" />
        Sign Out
      </button>
    </div>
  );
}
