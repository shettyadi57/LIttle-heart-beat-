import React from 'react';
import { User, Globe, MessageSquare, Shield, LogOut, Heart, BookOpen, Calendar, HelpCircle, Activity, ChevronRight, Apple } from 'lucide-react';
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

const AVATARS = ['🤰', '🤰🏻', '🤰🏼', '🤰🏽', '🤰🏾', '🤰🏿', '🧕', '👩', '👩‍🦰', '👩‍🦱'];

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
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-0.5">{i18n.t('settings') || 'Control Panel Settings'}</h1>
        <p className="text-xs font-semibold text-[#77738A]">Personal details, clinical information, and language preferences</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-12">
        
        {/* Profile Card */}
        <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-5">
          <div className="flex items-center gap-4.5">
            <div className="text-3xl w-14 h-14 bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl flex items-center justify-center select-none shadow-xs">
              {profile.avatar || '🤰'}
            </div>
            
            <div className="flex-1 min-w-0">
              <input 
                className="w-full text-base font-bold text-[#2D2A32] focus:outline-none border-b border-transparent focus:border-[#FFE7EC] py-0.5 bg-transparent"
                value={profile.name}
                onChange={(e) => setProfile({ name: e.target.value })}
                placeholder="Mama's Name"
              />
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#77738A] font-semibold">
                <span>Due Date:</span>
                <input
                  type="date"
                  value={profile.dueDate}
                  onChange={e => setProfile({ dueDate: e.target.value })}
                  className="bg-transparent focus:outline-none font-bold text-gray-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Quick Avatar switcher */}
          <div className="border-t border-[#FFE7EC]/70 pt-4.5">
            <p className="label-xs mb-2.5">Change Avatar Badge</p>
            <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
              {AVATARS.map(av => (
                <button
                  key={av}
                  onClick={() => setProfile({ avatar: av })}
                  className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                    profile.avatar === av 
                      ? 'bg-[#FFF8F7] border-[#2D2A32] border scale-105 shadow-xs' 
                      : 'bg-[#FFF8F7]/50 border border-transparent hover:bg-gray-150'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Nav Links */}
        <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-1">
          <h3 className="label-xs mb-3.5">Quick Shortcuts</h3>
          
          {[
            { tag: 'nutrition', em: '🥗', title: 'Nutrition & Diet Guide', desc: 'Suggested foods to eat and avoid during pregnancy' },
            { tag: 'journal', em: '📔', title: 'Mood & Sleep Journal', desc: 'Reflect and log daily emotional parameters' },
            { tag: 'appointments', em: '🗓️', title: 'Appointments & Testing', desc: 'Antenatal diagnostics schedules' },
            { tag: 'emergency', em: '🚨', title: 'Emergency Care SOS', desc: 'Instant panic dials and breathing relief', isRed: true },
          ].map(nav => (
            <button
              key={nav.tag}
              onClick={() => onNavigate(nav.tag)}
              className="w-full flex items-center justify-between py-4 text-left border-b border-[#FFE7EC]/45 last:border-0 hover:bg-[#FFF8F7]/30 px-1 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="text-xl select-none">{nav.em}</span>
                <div>
                  <p className={`text-xs font-bold ${nav.isRed ? 'text-[#FF7B7B]' : 'text-[#2D2A32]'}`}>{nav.title}</p>
                  <p className="text-[10px] text-[#77738A] font-semibold mt-0.5">{nav.desc}</p>
                </div>
              </div>
              <ChevronRight size={14} className={nav.isRed ? 'text-[#FFEBEB]' : 'text-gray-350'} />
            </button>
          ))}
        </div>

        {/* Clinic & Medical details */}
        <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-5">
          <h3 className="label-xs mb-1">Maternal & Clinical Info</h3>
          
          <div>
            <label className="label-xs block mb-1.5">Doctor's Name</label>
            <input
              className="w-full px-4 py-3.5 rounded-2xl text-xs font-bold"
              value={profile.doctorName || ''}
              onChange={e => setProfile({ doctorName: e.target.value })}
              placeholder="e.g. Dr. Meera Rao"
            />
          </div>

          <div>
            <label className="label-xs block mb-1.5">Registered Hospital / Clinic</label>
            <input
              className="w-full px-4 py-3.5 rounded-2xl text-xs font-bold"
              value={profile.hospitalName || ''}
              onChange={e => setProfile({ hospitalName: e.target.value })}
              placeholder="e.g. City Maternity Hospital"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-xs block mb-1.5">Blood Group</label>
              <input
                className="w-full px-4 py-3.5 rounded-2xl text-xs font-black text-center"
                value={profile.bloodGroup || ''}
                onChange={e => setProfile({ bloodGroup: e.target.value })}
                placeholder="e.g. B+"
              />
            </div>
            <div>
              <label className="label-xs block mb-1.5">Emergency SOS Contact</label>
              <input
                className="w-full px-4 py-3.5 rounded-2xl text-xs font-black text-center"
                value={profile.emergencyContact || ''}
                onChange={e => setProfile({ emergencyContact: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Language Selection */}
        <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-[#77738A]" />
            <h2 className="label-xs">{i18n.t('language') || 'Language'} Preference</h2>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(lang => (
              <button 
                key={lang.code}
                onClick={() => updateLanguage(lang.code)}
                className={`px-4 py-2 rounded-full border text-[10px] font-bold transition-all duration-200 ${
                  profile.language === lang.code 
                    ? 'bg-[#2D2A32] border-[#2D2A32] text-white shadow-xs' 
                    : 'bg-[#FFF8F7] border-transparent text-[#77738A] hover:bg-white'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Translation settings */}
        <div className="bg-white rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <MessageSquare size={16} className="text-[#77738A]" />
            <span className="text-xs font-bold text-[#2D2A32] uppercase tracking-wider">Translate AI Responses</span>
          </div>
          <div 
            onClick={() => setProfile({ translateAI: !profile.translateAI })}
            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.translateAI ? 'bg-[#2D2A32]' : 'bg-gray-200'}`}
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
          className="w-full p-4 bg-[#FFF8F7] hover:bg-[#FFE7EC]/40 border border-[#FFE7EC] text-[#77738A] rounded-2xl text-[10px] font-extrabold uppercase tracking-widest transition-all text-center"
        >
          Re-run Onboarding Wizard ⚙
        </button>

        {/* Profile reset */}
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center justify-center p-4 text-[#FF7B7B] hover:bg-[#FFEBEB]/45 border border-dashed border-[#FF7B7B]/30 rounded-2xl transition-colors font-bold text-xs uppercase tracking-widest"
        >
          <LogOut size={14} className="mr-2 shrink-0" />
          Reset Profile Vitals
        </button>
      </div>

    </div>
  );
}
