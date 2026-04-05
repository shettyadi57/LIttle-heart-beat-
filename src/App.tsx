import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { i18n } from './i18n';
import DashboardScreen from './screens/DashboardScreen';
import PlannerScreen from './screens/PlannerScreen';
import ChatScreen from './screens/ChatScreen';
import SymptomsScreen from './screens/SymptomsScreen';
import SettingsScreen from './screens/SettingsScreen';
import ExercisesScreen from './screens/ExercisesScreen';
import LoginScreen from './screens/LoginScreen';
import { auth, onAuthStateChanged, User } from './firebase';
import { Home, Calendar, MessageCircle, Activity, Settings, Heart } from 'lucide-react';

export default function App() {
  const { profile } = useAppStore();
  const [activeTab, setActiveTab] = useState('home');
  const [showExercises, setShowExercises] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    i18n.locale = profile.language;
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile.language]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#FCE4EC]">
        <div className="animate-pulse">
          <Heart size={48} className="text-[#F06292] fill-[#F06292]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const renderScreen = () => {
    if (showExercises) return <ExercisesScreen onBack={() => setShowExercises(false)} />;
    
    switch (activeTab) {
      case 'home': return <DashboardScreen onNavigate={(screen: string) => {
        if (screen === 'Exercises') setShowExercises(true);
        else if (screen === 'Planner') setActiveTab('planner');
        else if (screen === 'Symptoms') setActiveTab('symptoms');
      }} />;
      case 'planner': return <PlannerScreen />;
      case 'chat': return <ChatScreen />;
      case 'symptoms': return <SymptomsScreen />;
      case 'settings': return <SettingsScreen />;
      default: return <DashboardScreen onNavigate={() => {}} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FCE4EC] overflow-hidden">
      <main className="flex-1 overflow-y-auto pb-24">
        {renderScreen()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-pink-100 px-4 py-3 flex justify-around items-center rounded-t-[30px] shadow-lg z-50">
        <button 
          onClick={() => { setActiveTab('home'); setShowExercises(false); }}
          className={`flex flex-col items-center ${activeTab === 'home' && !showExercises ? 'text-[#F06292]' : 'text-gray-300'}`}
        >
          <Home size={24} />
          <span className="text-[10px] mt-1 font-medium">{i18n.t('dashboard')}</span>
        </button>
        <button 
          onClick={() => { setActiveTab('planner'); setShowExercises(false); }}
          className={`flex flex-col items-center ${activeTab === 'planner' ? 'text-[#F06292]' : 'text-gray-300'}`}
        >
          <Calendar size={24} />
          <span className="text-[10px] mt-1 font-medium">{i18n.t('planner')}</span>
        </button>
        <button 
          onClick={() => { setActiveTab('chat'); setShowExercises(false); }}
          className={`flex flex-col items-center ${activeTab === 'chat' ? 'text-[#F06292]' : 'text-gray-300'}`}
        >
          <MessageCircle size={24} />
          <span className="text-[10px] mt-1 font-medium">{i18n.t('chat')}</span>
        </button>
        <button 
          onClick={() => { setActiveTab('symptoms'); setShowExercises(false); }}
          className={`flex flex-col items-center ${activeTab === 'symptoms' ? 'text-[#F06292]' : 'text-gray-300'}`}
        >
          <Activity size={24} />
          <span className="text-[10px] mt-1 font-medium">{i18n.t('symptoms')}</span>
        </button>
        <button 
          onClick={() => { setActiveTab('settings'); setShowExercises(false); }}
          className={`flex flex-col items-center ${activeTab === 'settings' ? 'text-[#F06292]' : 'text-gray-300'}`}
        >
          <Settings size={24} />
          <span className="text-[10px] mt-1 font-medium">{i18n.t('settings')}</span>
        </button>
      </nav>
    </div>
  );
}
