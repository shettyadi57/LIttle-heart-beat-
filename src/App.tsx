import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { i18n } from './i18n';
import DashboardScreen from './screens/DashboardScreen';
import PlannerScreen from './screens/PlannerScreen';
import ChatScreen from './screens/ChatScreen';
import SymptomsScreen from './screens/SymptomsScreen';
import SettingsScreen from './screens/SettingsScreen';
import ExercisesScreen from './screens/ExercisesScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import BabyScreen from './screens/BabyScreen';
import JournalScreen from './screens/JournalScreen';
import AppointmentsScreen from './screens/AppointmentsScreen';
import EmergencyScreen from './screens/EmergencyScreen';
import NutritionScreen from './screens/NutritionScreen';
import { getWeeksFromDueDate } from './data/babyData';
import { Home, Calendar, MessageCircle, Activity, Settings, Heart, Baby, BookOpen, LogOut, ShieldAlert, Award } from 'lucide-react';

type Screen =
  | 'home'
  | 'baby'
  | 'chat'
  | 'health'
  | 'settings'
  | 'exercises'
  | 'symptoms'
  | 'journal'
  | 'appointments'
  | 'emergency'
  | 'nutrition';

export default function App() {
  const { profile, onboardingComplete, setOnboardingComplete } = useAppStore();
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [loading, setLoading] = useState(true);

  // Responsive state detection
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    i18n.locale = profile.language;
    
    // Simulate initial asset load
    const timer = setTimeout(() => {
      setLoading(false);
    }, 400);

    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [profile.language]);

  const handleSignOut = () => {
    // With Firebase/Auth removed, sign out will reset the profile onboarding 
    // to allow a fresh preview run
    setOnboardingComplete(false);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#FFF8FB]">
        <div className="animate-pulse flex flex-col items-center">
          <Heart size={56} className="text-[#FF7AA2] fill-[#FF7AA2]" />
          <p className="text-[#FF7AA2] font-black text-sm mt-3 tracking-widest uppercase">Loading Comfort Zone...</p>
        </div>
      </div>
    );
  }

  // Onboarding gate (if first time, direct to wizard)
  if (!onboardingComplete || !profile.name) {
    return <OnboardingScreen onComplete={() => setActiveScreen('home')} />;
  }

  const navigateTo = (screenName: string) => {
    setActiveScreen(screenName as Screen);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <DashboardScreen onNavigate={navigateTo} />;
      case 'baby':
        return <BabyScreen onBack={() => setActiveScreen('home')} />;
      case 'chat':
        return <ChatScreen />;
      case 'health':
        return <PlannerScreen />;
      case 'settings':
        return <SettingsScreen onNavigate={navigateTo} onSignOut={handleSignOut} />;
      case 'exercises':
        return <ExercisesScreen onBack={() => setActiveScreen('home')} />;
      case 'symptoms':
        return <SymptomsScreen />;
      case 'journal':
        return <JournalScreen />;
      case 'appointments':
        return <AppointmentsScreen />;
      case 'emergency':
        return <EmergencyScreen onBack={() => setActiveScreen('home')} />;
      case 'nutrition':
        return <NutritionScreen />;
      default:
        return <DashboardScreen onNavigate={navigateTo} />;
    }
  };

  // List of sidebar navigation items for desktop layout
  const navItems: { screen: Screen; label: string; icon: any }[] = [
    { screen: 'home', label: i18n.t('dashboard') || 'Dashboard', icon: Home },
    { screen: 'baby', label: 'Baby Growth', icon: Baby },
    { screen: 'chat', label: i18n.t('chat') || 'AI Chat', icon: MessageCircle },
    { screen: 'health', label: 'Health Tracker', icon: Activity },
    { screen: 'journal', label: 'Mood Journal', icon: BookOpen },
    { screen: 'appointments', label: 'Appointments', icon: Calendar },
    { screen: 'nutrition', label: 'Nutrition Guide', icon: Award },
    { screen: 'exercises', label: 'Safe Workouts', icon: Award },
    { screen: 'symptoms', label: 'Symptom Logger', icon: Activity },
    { screen: 'settings', label: i18n.t('settings') || 'Settings', icon: Settings },
  ];

  // Desktop layout (Sidebar + main panel)
  if (isDesktop) {
    return (
      <div className="flex h-full w-full bg-[#FFF8FB] overflow-hidden relative">
        {/* Soothing background decorative blobs */}
        <div className="bg-blob-1" />
        <div className="bg-blob-2" />
        <div className="bg-blob-3" />

        {/* Sidebar Nav */}
        <aside className="w-80 bg-white bg-opacity-70 backdrop-blur-md border-r border-pink-100 flex flex-col p-6 z-20 relative select-none">
          <div className="flex items-center gap-3.5 mb-8">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#FF7AA2] to-[#FFD6E5] rounded-xl flex items-center justify-center shadow-sm">
              <Heart size={20} className="text-white fill-white" />
            </div>
            <div>
              <h1 className="text-lg font-black text-gray-800">Little HeartBeat</h1>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Premium Companion</span>
            </div>
          </div>

          {/* Mini Profile card */}
          <div className="bg-gradient-to-r from-pink-50 to-[#FFF0F5] rounded-2xl p-4 mb-6 border border-pink-100/50 flex items-center gap-3">
            <span className="text-3xl">{profile.avatar || '🤰'}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-700 truncate">{profile.name}</p>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Week {getWeeksFromDueDate(profile.dueDate) || 24} gestational</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto space-y-1.5 pr-2">
            {navItems.map(item => {
              const isActive = activeScreen === item.screen;
              return (
                <button
                  key={item.screen}
                  onClick={() => navigateTo(item.screen)}
                  className={`w-full flex items-center gap-3.5 px-4.5 py-3 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#FF7AA2] text-white shadow-md shadow-pink-100 scale-102'
                      : 'text-gray-500 hover:bg-pink-50/50 hover:text-gray-800'
                  }`}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Emergency Alert on PC Sidebar */}
          <button
            onClick={() => navigateTo('emergency')}
            className="w-full mt-4 bg-red-50 hover:bg-red-100 text-red-500 py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 border border-red-100/50 transition-colors"
          >
            <ShieldAlert size={14} />
            Emergency & Panic
          </button>

          {/* Reset Wizard / Re-Onboarding */}
          <button
            onClick={handleSignOut}
            className="w-full mt-2 text-gray-400 hover:text-[#FF7AA2] py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-dashed border-gray-200"
          >
            <LogOut size={14} />
            Reset Profile Info
          </button>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
          <main className="flex-1 overflow-y-auto max-w-4xl mx-auto w-full p-8 pb-16">
            <div className="bg-white bg-opacity-35 backdrop-blur-md rounded-[40px] shadow-sm border border-white/50 p-6 min-h-full overflow-hidden">
              {renderScreen()}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Mobile layout (stretches to fill device screen width, bottom nav tabs)
  return (
    <div className="flex flex-col h-full bg-[#FFF8FB] overflow-hidden relative">
      {/* Soothing background decorative blobs */}
      <div className="bg-blob-1" />
      <div className="bg-blob-2" />
      <div className="bg-[#FFD6E5] bg-opacity-10 absolute top-10 left-10 w-48 h-48 rounded-full filter blur-2xl pointer-events-none" />
      
      <main className="flex-1 overflow-y-auto pb-4 relative z-10">
        {renderScreen()}
      </main>

      {/* Show Nav Bar only on core screens */}
      {['home', 'baby', 'chat', 'health', 'settings', 'symptoms', 'journal', 'appointments', 'nutrition'].includes(activeScreen) && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-pink-100 px-3 py-3.5 flex justify-around items-center rounded-t-[32px] shadow-lg z-50">
          <button 
            onClick={() => setActiveScreen('home')}
            className={`flex flex-col items-center gap-1 transition-all ${activeScreen === 'home' ? 'text-[#FF7AA2] scale-105' : 'text-gray-300'}`}
          >
            <Home size={20} />
            <span className="text-[10px] font-bold">{i18n.t('dashboard') || 'Home'}</span>
          </button>
          
          <button 
            onClick={() => setActiveScreen('baby')}
            className={`flex flex-col items-center gap-1 transition-all ${activeScreen === 'baby' ? 'text-[#FF7AA2] scale-105' : 'text-gray-300'}`}
          >
            <Baby size={20} />
            <span className="text-[10px] font-bold">Growth</span>
          </button>

          <button 
            onClick={() => setActiveScreen('chat')}
            className={`flex flex-col items-center gap-1 transition-all ${activeScreen === 'chat' ? 'text-[#FF7AA2] scale-105' : 'text-gray-300'}`}
          >
            <MessageCircle size={20} />
            <span className="text-[10px] font-bold">{i18n.t('chat') || 'AI Chat'}</span>
          </button>

          <button 
            onClick={() => setActiveScreen('health')}
            className={`flex flex-col items-center gap-1 transition-all ${activeScreen === 'health' ? 'text-[#FF7AA2] scale-105' : 'text-gray-300'}`}
          >
            <Activity size={20} />
            <span className="text-[10px] font-bold">Health</span>
          </button>
          
          <button 
            onClick={() => setActiveScreen('settings')}
            className={`flex flex-col items-center gap-1 transition-all ${activeScreen === 'settings' ? 'text-[#FF7AA2] scale-105' : 'text-gray-300'}`}
          >
            <Settings size={20} />
            <span className="text-[10px] font-bold">{i18n.t('settings') || 'Settings'}</span>
          </button>
        </nav>
      )}
    </div>
  );
}
