import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { i18n } from './i18n';
import DashboardScreen    from './screens/DashboardScreen';
import PlannerScreen      from './screens/PlannerScreen';
import ChatScreen         from './screens/ChatScreen';
import SymptomsScreen     from './screens/SymptomsScreen';
import SettingsScreen     from './screens/SettingsScreen';
import ExercisesScreen    from './screens/ExercisesScreen';
import OnboardingScreen   from './screens/OnboardingScreen';
import BabyScreen         from './screens/BabyScreen';
import JournalScreen      from './screens/JournalScreen';
import AppointmentsScreen from './screens/AppointmentsScreen';
import EmergencyScreen    from './screens/EmergencyScreen';
import NutritionScreen    from './screens/NutritionScreen';
import PanicButton        from './components/PanicButton';
import { getWeeksFromDueDate } from './data/babyData';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Calendar, MessageCircle, Activity, Settings,
  Baby, BookOpen, LogOut, ShieldAlert, Apple, Heart,
  Dumbbell, Bell, User
} from 'lucide-react';

type Screen =
  | 'home' | 'baby' | 'chat' | 'health' | 'settings'
  | 'exercises' | 'symptoms' | 'journal' | 'appointments'
  | 'emergency' | 'nutrition';

export default function App() {
  const { profile, onboardingComplete, setOnboardingComplete } = useAppStore();
  const [screen, setScreen] = useState<Screen>('home');
  const [loading, setLoading] = useState(true);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 900);

  useEffect(() => {
    i18n.locale = profile.language;
    const t = setTimeout(() => setLoading(false), 800);
    const onResize = () => setIsDesktop(window.innerWidth >= 900);
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, [profile.language]);

  const go = (s: string) => setScreen(s as Screen);

  const handleReset = () => {
    if (confirm("Are you sure you want to reset your profile? This will clear all data.")) {
      setOnboardingComplete(false);
      window.location.reload();
    }
  };

  // ── Loading splash ──────────────────────────────────────
  if (loading) return (
    <div className="flex h-full items-center justify-center bg-[#FFF8F7] relative overflow-hidden">
      <div className="bg-blob-1" /><div className="bg-blob-2" />
      <div className="flex flex-col items-center gap-4 relative z-10">
        <div className="relative flex items-center justify-center w-20 h-20 mb-2">
          <div className="absolute inset-0 bg-[#FFE7EC] rounded-full animate-pulse-ring" />
          <motion.div 
            className="w-16 h-16 bg-[#F58FA6] rounded-full flex items-center justify-center shadow-lg text-white text-3xl z-10"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          >
            🫀
          </motion.div>
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#2D2A32] tracking-wide">Nurture Calm</h1>
        <p className="text-xs font-semibold text-[#77738A] tracking-widest uppercase">Your Premium Pregnancy Companion</p>
      </div>
    </div>
  );

  // ── Onboarding gate ──────────────────────────────────────
  if (!onboardingComplete || !profile.name)
    return <OnboardingScreen onComplete={() => setScreen('home')} />;

  // ── Render active screen ─────────────────────────────────
  const renderScreen = () => {
    switch (screen) {
      case 'home':         return <DashboardScreen onNavigate={go} />;
      case 'baby':         return <BabyScreen onBack={() => go('home')} />;
      case 'chat':         return <ChatScreen />;
      case 'health':       return <PlannerScreen />;
      case 'settings':     return <SettingsScreen onNavigate={go} onSignOut={handleReset} />;
      case 'exercises':    return <ExercisesScreen onBack={() => go('home')} />;
      case 'symptoms':     return <SymptomsScreen />;
      case 'journal':      return <JournalScreen />;
      case 'appointments': return <AppointmentsScreen />;
      case 'emergency':    return <EmergencyScreen onBack={() => go('home')} />;
      case 'nutrition':    return <NutritionScreen />;
      default:             return <DashboardScreen onNavigate={go} />;
    }
  };

  // ── Sidebar nav items ─────────────────────────────────────
  const NAV: { s: Screen; label: string; icon: any }[] = [
    { s: 'home',         label: 'Dashboard',    icon: Home        },
    { s: 'baby',         label: 'Baby Growth',  icon: Baby        },
    { s: 'chat',         label: 'AI Companion', icon: MessageCircle },
    { s: 'health',       label: 'Health Track', icon: Activity    },
    { s: 'journal',      label: 'Mood Journal', icon: BookOpen    },
    { s: 'appointments', label: 'Appointments', icon: Calendar    },
    { s: 'nutrition',    label: 'Nutrition',    icon: Apple       },
    { s: 'exercises',    label: 'Safe Workouts',icon: Dumbbell    },
    { s: 'symptoms',     label: 'Symptom Log',  icon: Heart       },
    { s: 'settings',     label: 'Settings',     icon: Settings    },
  ];

  const BOTTOM_NAV: { s: Screen; label: string; icon: any }[] = [
    { s: 'home',   label: 'Home',   icon: Home          },
    { s: 'baby',   label: 'Baby',   icon: Baby          },
    { s: 'chat',   label: 'AI',     icon: MessageCircle },
    { s: 'health', label: 'Health', icon: Activity      },
    { s: 'settings', label: 'Settings', icon: Settings  },
  ];

  const week = getWeeksFromDueDate(profile.dueDate) || 28; // default 28 per user prompt

  // ── DESKTOP LAYOUT ────────────────────────────────────────
  if (isDesktop) return (
    <div className="flex h-full w-full overflow-hidden bg-[#FFF8F7] relative">
      <div className="bg-blob-1" /><div className="bg-blob-2" /><div className="bg-blob-3" />

      {/* Sidebar - Glassmorphism, Rounded aside */}
      <aside className="relative z-20 w-76 flex-shrink-0 flex flex-col py-8 px-6 bg-[#FFFDFB]/40 backdrop-blur-xl border-r border-[#FFE7EC]">
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 mb-8 px-2">
          <div className="w-10 h-10 bg-[#F58FA6] rounded-xl flex items-center justify-center shadow-md text-white text-xl animate-heartbeat">
            🫀
          </div>
          <div>
            <h1 className="font-serif font-bold text-[#2D2A32] text-lg leading-tight">Nurture Calm</h1>
            <p className="label-xs text-[#77738A]" style={{ fontSize: '9px', letterSpacing: '0.15em' }}>Maternal Companion</p>
          </div>
        </div>

        {/* Profile card */}
        <div className="bg-[#FFFDFB]/60 backdrop-blur-sm rounded-[24px] p-4 mb-6 flex items-center gap-4 border border-[#FFE7EC] shadow-xs">
          <span className="text-3xl filter drop-shadow-sm">{profile.avatar || '🤰'}</span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#2D2A32] truncate">{profile.name}</p>
            <p className="text-[10px] text-[#77738A] font-bold uppercase tracking-wider mt-0.5">
              Week {week} · {week <= 12 ? '1st' : week <= 27 ? '2nd' : '3rd'} Tri
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {NAV.map(item => {
            const active = screen === item.s;
            return (
              <button
                key={item.s}
                onClick={() => go(item.s)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  active
                    ? 'bg-[#F58FA6] text-white shadow-sm scale-102 font-bold'
                    : 'text-[#77738A] hover:bg-[#FFE7EC] hover:text-[#2D2A32]'
                }`}
              >
                <item.icon size={16} className={active ? 'text-white' : 'text-[#77738A]'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Emergency + Reset */}
        <div className="mt-6 space-y-2.5">
          <button
            onClick={() => go('emergency')}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl text-xs font-bold bg-[#FFEBEB] text-[#FF7B7B] border border-[#FF7B7B]/20 hover:bg-[#FFD1D1] active:scale-98 transition-all"
          >
            <ShieldAlert size={14} /> Emergency SOS
          </button>
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-[10px] font-bold text-[#77738A] border border-dashed border-[#FFE7EC] hover:text-[#2D2A32] hover:bg-white/40 transition-colors"
          >
            <LogOut size={12} /> Reset Profile
          </button>
        </div>
      </aside>

      {/* Main Panel Content Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-10 py-10">
            <motion.div 
              key={screen}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="glass-card-static rounded-[32px] overflow-hidden min-h-[82vh] shadow-lg border border-white/40"
            >
              <div className="p-8">
                {renderScreen()}
              </div>
            </motion.div>
          </div>
        </main>
      </div>

      {/* Floating Panic/Breathing Button */}
      {screen !== 'emergency' && (
        <div className="fixed bottom-8 right-8 z-50">
          <PanicButton />
        </div>
      )}
    </div>
  );

  // ── MOBILE LAYOUT ─────────────────────────────────────────
  return (
    <div className="flex flex-col h-full overflow-hidden relative bg-[#FFF8F7]">
      <div className="bg-blob-1" /><div className="bg-blob-2" />
      
      <main className="flex-1 overflow-y-auto relative z-10 px-5 pt-6 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Panic Button for Mobile */}
      {screen !== 'emergency' && (
        <div className="fixed bottom-28 right-6 z-45">
          <PanicButton />
        </div>
      )}

      {/* Floating bottom glass navigation tab bar */}
      {(['home','baby','chat','health','settings','symptoms','journal','appointments','nutrition','exercises'] as Screen[]).includes(screen) && (
        <nav className="fixed bottom-5 left-5 right-5 z-50 flex justify-around items-center px-4 py-2.5 bg-[#FFFDFB]/75 backdrop-blur-lg border border-[#FFE7EC] rounded-full shadow-lg">
          {BOTTOM_NAV.map(item => {
            const active = screen === item.s;
            return (
              <button
                key={item.s}
                onClick={() => go(item.s)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl transition-all duration-200 ${
                  active ? 'text-[#F58FA6]' : 'text-[#77738A]'
                }`}
              >
                {active
                  ? <div className="bg-[#FFE7EC] p-2 rounded-full text-[#F58FA6] shadow-xs scale-115"><item.icon size={16} /></div>
                  : <item.icon size={16} />
                }
                <span className="text-[8px] font-extrabold tracking-widest uppercase mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
