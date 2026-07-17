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
import { getWeeksFromDueDate } from './data/babyData';
import {
  Home, Calendar, MessageCircle, Activity, Settings,
  Baby, BookOpen, LogOut, ShieldAlert, Apple, Heart,
  Dumbbell,
} from 'lucide-react';

type Screen =
  | 'home' | 'baby' | 'chat' | 'health' | 'settings'
  | 'exercises' | 'symptoms' | 'journal' | 'appointments'
  | 'emergency' | 'nutrition';

export default function App() {
  const { profile, onboardingComplete, setOnboardingComplete } = useAppStore();
  const [screen, setScreen] = useState<Screen>('home');
  const [loading, setLoading] = useState(true);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 800);

  useEffect(() => {
    i18n.locale = profile.language;
    const t = setTimeout(() => setLoading(false), 400);
    const onResize = () => setIsDesktop(window.innerWidth >= 800);
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, [profile.language]);

  const go = (s: string) => setScreen(s as Screen);

  const handleReset = () => {
    setOnboardingComplete(false);
    window.location.reload();
  };

  // ── Loading splash ──────────────────────────────────────
  if (loading) return (
    <div className="flex h-full items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="flex flex-col items-center gap-3">
        <span className="text-5xl animate-heartbeat">🫀</span>
        <p className="font-serif text-base font-semibold text-[#506072]">Nurture Calm</p>
        <p className="label-xs text-[#74777d]">Loading your companion…</p>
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
  const NAV: { s: Screen; label: string; icon: any; fill?: boolean }[] = [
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

  const week = getWeeksFromDueDate(profile.dueDate) || 24;

  // ── DESKTOP LAYOUT ────────────────────────────────────────
  if (isDesktop) return (
    <div className="flex h-full w-full overflow-hidden" style={{ background: 'var(--bg)' }}>
      <div className="bg-blob-1" /><div className="bg-blob-2" /><div className="bg-blob-3" />

      {/* Sidebar */}
      <aside className="relative z-20 w-72 flex-shrink-0 flex flex-col py-7 px-5 bg-white/60 backdrop-blur-xl border-r border-[#e8e1dc]" style={{ boxShadow: 'var(--shadow-sm)' }}>
        {/* Brand */}
        <div className="flex items-center gap-3 mb-7 px-1">
          <span className="text-2xl animate-heartbeat">🫀</span>
          <div>
            <h1 className="font-serif font-bold text-[#506072] text-base leading-tight">Nurture Calm</h1>
            <p className="label-xs text-[#74777d]" style={{ fontSize: '9px' }}>Premium Companion</p>
          </div>
        </div>

        {/* Profile card */}
        <div className="bg-[#f4ede7] rounded-2xl p-3.5 mb-6 flex items-center gap-3 border border-[#e8e1dc]">
          <span className="text-3xl">{profile.avatar || '🤰'}</span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1e1b18] truncate">{profile.name}</p>
            <p className="text-[10px] text-[#74777d] font-semibold mt-0.5">Week {week} · {week <= 12 ? '1st' : week <= 27 ? '2nd' : '3rd'} Trimester</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {NAV.map(item => {
            const active = screen === item.s;
            return (
              <button
                key={item.s}
                onClick={() => go(item.s)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#506072] text-white shadow-sm'
                    : 'text-[#44474c] hover:bg-[#f4ede7] hover:text-[#1e1b18]'
                }`}
              >
                <item.icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Emergency + Reset */}
        <div className="mt-4 space-y-2">
          <button
            onClick={() => go('emergency')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-[#ffdad6] text-[#ba1a1a] border border-[#ba1a1a]/20 hover:bg-[#f0b9b5] transition-colors"
          >
            <ShieldAlert size={13} /> Emergency
          </button>
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-[#74777d] border border-dashed border-[#c4c6cc] hover:text-[#44474c] hover:bg-[#faf2ed] transition-colors"
          >
            <LogOut size={12} /> Reset Profile
          </button>
        </div>
      </aside>

      {/* Main panel */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-8 py-8">
            <div className="bg-white/40 backdrop-blur-md rounded-[32px] border border-white/60 overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)', minHeight: '80vh' }}>
              <div className="p-6">
                {renderScreen()}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );

  // ── MOBILE LAYOUT ─────────────────────────────────────────
  return (
    <div className="flex flex-col h-full overflow-hidden relative" style={{ background: 'var(--bg)' }}>
      <div className="bg-blob-1" /><div className="bg-blob-2" />
      <main className="flex-1 overflow-y-auto relative z-10">
        {renderScreen()}
      </main>

      {/* Bottom tab bar */}
      {(['home','baby','chat','health','settings','symptoms','journal','appointments','nutrition'] as Screen[]).includes(screen) && (
        <nav className="relative z-50 flex justify-around items-center px-2 py-3 bg-white/90 backdrop-blur-md border-t border-[#e8e1dc]" style={{ boxShadow: 'var(--shadow-md)' }}>
          {BOTTOM_NAV.map(item => {
            const active = screen === item.s;
            return (
              <button
                key={item.s}
                onClick={() => go(item.s)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                  active ? 'text-[#506072]' : 'text-[#74777d]'
                }`}
              >
                {active
                  ? <div className="bg-[#d4e4fa] p-1.5 rounded-xl"><item.icon size={18} /></div>
                  : <item.icon size={18} />
                }
                <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
