import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface UserProfile {
  name: string;
  dueDate: string;
  emergencyContact: string;
  language: string;
  translateAI: boolean;
  bpTarget: string;
  sugarTarget: string;
  reminderInterval: number; // in hours
  avatar: string; // emoji avatar
  doctorName: string;
  hospitalName: string;
  bloodGroup: string;
  theme: 'pink' | 'purple' | 'teal';
}

export interface SymptomLog {
  id: string;
  timestamp: number;
  symptoms: string[];
  severity: number;
  notes: string;
}

export interface ReminderLog {
  id: string;
  timestamp: number;
  type: string;
  suggestion: string;
}

export interface HealthReading {
  id: string;
  timestamp: number;
  type: 'bp_systolic' | 'bp_diastolic' | 'sugar' | 'weight' | 'hemoglobin';
  value: number;
  notes: string;
}

export interface MoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 1 | 2 | 3 | 4 | 5; // 1=very sad, 5=very happy
  moodEmoji: string;
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  notes: string;
  timestamp: number;
}

export interface Appointment {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  doctor: string;
  hospital: string;
  notes: string;
  type: 'checkup' | 'scan' | 'test' | 'other';
  completed: boolean;
}

export interface WaterLog {
  date: string; // YYYY-MM-DD
  glasses: number; // target is 8-10
}

export interface DailyTask {
  id: string;
  label: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
}

interface AppState {
  profile: UserProfile;
  onboardingComplete: boolean;
  symptomLogs: SymptomLog[];
  reminderLogs: ReminderLog[];
  healthReadings: HealthReading[];
  moodLogs: MoodLog[];
  appointments: Appointment[];
  waterLogs: WaterLog[];
  exerciseStreak: number;
  lastExerciseDate: string | null;
  dailyTasks: DailyTask[];

  // Actions
  setProfile: (profile: Partial<UserProfile>) => void;
  setOnboardingComplete: (val: boolean) => void;
  addSymptomLog: (log: SymptomLog) => void;
  addReminderLog: (log: ReminderLog) => void;
  addHealthReading: (reading: HealthReading) => void;
  addMoodLog: (log: MoodLog) => void;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  setWaterGlasses: (date: string, glasses: number) => void;
  markExerciseDone: () => void;
  getTodayWater: () => number;
  getTodayMood: () => MoodLog | undefined;
  initDailyTasks: () => void;
  toggleDailyTask: (id: string) => void;
}

const DEFAULT_DAILY_TASKS = [
  { label: 'Take prenatal vitamins', id: 'vitamins' },
  { label: 'Drink 8 glasses of water', id: 'water' },
  { label: 'Do light exercise or walk', id: 'exercise' },
  { label: 'Log symptoms', id: 'symptoms' },
  { label: 'Eat iron-rich foods', id: 'iron' },
  { label: 'Count baby kicks (after week 20)', id: 'kicks' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: {
        name: '',
        dueDate: '',
        emergencyContact: '102',
        language: 'en',
        translateAI: true,
        bpTarget: '120/80',
        sugarTarget: '140',
        reminderInterval: 3,
        avatar: '👩',
        doctorName: '',
        hospitalName: '',
        bloodGroup: '',
        theme: 'pink',
      },
      onboardingComplete: false,
      symptomLogs: [],
      reminderLogs: [],
      healthReadings: [],
      moodLogs: [],
      appointments: [],
      waterLogs: [],
      exerciseStreak: 0,
      lastExerciseDate: null,
      dailyTasks: [],

      setProfile: (newProfile) =>
        set((state) => ({ profile: { ...state.profile, ...newProfile } })),

      setOnboardingComplete: (val) => set({ onboardingComplete: val }),

      addSymptomLog: (log) =>
        set((state) => ({ symptomLogs: [log, ...state.symptomLogs] })),

      addReminderLog: (log) =>
        set((state) => ({ reminderLogs: [log, ...state.reminderLogs] })),

      addHealthReading: (reading) =>
        set((state) => ({ healthReadings: [reading, ...state.healthReadings] })),

      addMoodLog: (log) =>
        set((state) => {
          const filtered = state.moodLogs.filter(m => m.date !== log.date);
          return { moodLogs: [log, ...filtered] };
        }),

      addAppointment: (appointment) =>
        set((state) => ({ appointments: [appointment, ...state.appointments] })),

      updateAppointment: (id, updates) =>
        set((state) => ({
          appointments: state.appointments.map(a => a.id === id ? { ...a, ...updates } : a),
        })),

      deleteAppointment: (id) =>
        set((state) => ({
          appointments: state.appointments.filter(a => a.id !== id),
        })),

      setWaterGlasses: (date, glasses) =>
        set((state) => {
          const filtered = state.waterLogs.filter(w => w.date !== date);
          return { waterLogs: [...filtered, { date, glasses }] };
        }),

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

      getTodayWater: () => {
        const today = new Date().toISOString().split('T')[0];
        const log = get().waterLogs.find(w => w.date === today);
        return log?.glasses ?? 0;
      },

      getTodayMood: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().moodLogs.find(m => m.date === today);
      },

      initDailyTasks: () => {
        const today = new Date().toISOString().split('T')[0];
        const todayTasks = get().dailyTasks.filter(t => t.date === today);
        if (todayTasks.length === 0) {
          const newTasks = DEFAULT_DAILY_TASKS.map(t => ({
            ...t,
            completed: false,
            date: today,
          }));
          set((state) => ({
            dailyTasks: [...state.dailyTasks.filter(t => t.date !== today), ...newTasks],
          }));
        }
      },

      toggleDailyTask: (id) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => ({
          dailyTasks: state.dailyTasks.map(t =>
            t.id === id && t.date === today ? { ...t, completed: !t.completed } : t,
          ),
        }));
      },
    }),
    {
      name: 'little-heartbeat-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
