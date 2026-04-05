import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserProfile {
  name: string;
  dueDate: string;
  emergencyContact: string;
  language: string;
  translateAI: boolean;
  bpTarget: string;
  sugarTarget: string;
  reminderInterval: number; // in hours
}

interface SymptomLog {
  id: string;
  timestamp: number;
  symptoms: string[];
  severity: number;
  notes: string;
}

interface ReminderLog {
  id: string;
  timestamp: number;
  type: string;
  suggestion: string;
}

interface AppState {
  profile: UserProfile;
  symptomLogs: SymptomLog[];
  reminderLogs: ReminderLog[];
  exerciseStreak: number;
  lastExerciseDate: string | null;
  
  setProfile: (profile: Partial<UserProfile>) => void;
  addSymptomLog: (log: SymptomLog) => void;
  addReminderLog: (log: ReminderLog) => void;
  markExerciseDone: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: {
        name: '',
        dueDate: '',
        emergencyContact: '102',
        language: 'en',
        translateAI: true,
        bpTarget: '120/80',
        sugarTarget: '140',
        reminderInterval: 3,
      },
      symptomLogs: [],
      reminderLogs: [],
      exerciseStreak: 0,
      lastExerciseDate: null,

      setProfile: (newProfile) => 
        set((state) => ({ profile: { ...state.profile, ...newProfile } })),
      
      addSymptomLog: (log) => 
        set((state) => ({ symptomLogs: [log, ...state.symptomLogs] })),
      
      addReminderLog: (log) => 
        set((state) => ({ reminderLogs: [log, ...state.reminderLogs] })),
      
      markExerciseDone: () => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          if (state.lastExerciseDate === today) return state;
          return {
            exerciseStreak: state.exerciseStreak + 1,
            lastExerciseDate: today,
          };
        });
      },
    }),
    {
      name: 'little-heartbeat-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
