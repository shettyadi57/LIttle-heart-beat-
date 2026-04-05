import React from 'react';
import { User, Globe, MessageSquare, Shield, LogOut } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { auth, signOut } from '../firebase';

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

export default function SettingsScreen() {
  const { profile, setProfile } = useAppStore();

  const updateLanguage = (code: string) => {
    setProfile({ language: code });
    i18n.locale = code;
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  return (
    <div className="p-6 bg-[#F5F7FA] min-h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{i18n.t('settings')}</h1>

      {/* Profile Section */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <div className="flex items-center mb-6">
          <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mr-4 text-[#F06292]">
            <User size={32} />
          </div>
          <div className="flex-1">
            <input 
              className="w-full text-xl font-bold text-gray-800 focus:outline-none"
              value={profile.name}
              onChange={(e) => setProfile({ name: e.target.value })}
              placeholder="Your Name"
            />
            <p className="text-gray-400 text-sm">Due Date: {profile.dueDate || 'Not set'}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <MessageSquare size={20} className="text-gray-400 mr-3" />
              <span className="text-gray-700 font-medium text-sm">{i18n.t('translate_ai')}</span>
            </div>
            <div 
              onClick={() => setProfile({ translateAI: !profile.translateAI })}
              className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.translateAI ? 'bg-[#F06292]' : 'bg-gray-200'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.translateAI ? 'translate-x-6' : 'translate-x-0'}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Language Section */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <div className="flex items-center mb-4">
          <Globe size={20} className="text-gray-400 mr-3" />
          <h2 className="text-lg font-bold text-gray-700">{i18n.t('language')}</h2>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map(lang => (
            <button 
              key={lang.code}
              onClick={() => updateLanguage(lang.code)}
              className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                profile.language === lang.code ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-gray-50 border-gray-100 text-gray-600'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Emergency Section */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <div className="flex items-center mb-4">
          <Shield size={20} className="text-gray-400 mr-3" />
          <h2 className="text-lg font-bold text-gray-700">Emergency Contact</h2>
        </div>
        <input 
          className="w-full bg-gray-50 p-4 rounded-2xl border border-gray-100 text-gray-800 focus:outline-none focus:border-pink-200"
          value={profile.emergencyContact}
          onChange={(e) => setProfile({ emergencyContact: e.target.value })}
          placeholder="Phone Number"
        />
      </div>

      <button 
        onClick={handleSignOut}
        className="w-full flex items-center justify-center p-4 text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-colors"
      >
        <LogOut size={20} className="mr-2" />
        Sign Out
      </button>
    </div>
  );
}
