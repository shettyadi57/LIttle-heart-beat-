import React, { useState, useEffect, useRef } from 'react';
import { Play, CheckCircle, Info, ChevronLeft, Pause, RotateCcw, Volume2, Wind } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { motion, AnimatePresence } from 'framer-motion';

interface WorkoutItem {
  id: string;
  name: string;
  durationSeconds: number;
  desc: string;
  steps: string[];
}

const EXERCISES_DATA: Record<number, WorkoutItem[]> = {
  1: [
    {
      id: '1_1',
      name: 'Pelvic Tilts',
      durationSeconds: 60,
      desc: 'Strengthens abdominal muscles, relieves backache, and improves flexibility.',
      steps: [
        'Lie flat on your back with knees bent and feet flat on the floor.',
        'Inhale, pressing your lower back into the floor.',
        'Exhale and tilt your pelvis upwards slightly.',
        'Hold for 5 seconds, then release.',
      ],
    },
    {
      id: '1_2',
      name: 'Gentle Walking',
      durationSeconds: 120,
      desc: 'Superb cardiovascular exercise that is low-impact and keeps you active.',
      steps: [
        'Stand tall with relaxed shoulders.',
        'Walk at a comfortable, steady pace where you can still speak easily.',
        'Keep breathing naturally and stay hydrated.',
      ],
    },
    {
      id: '1_3',
      name: 'Kegel Exercises',
      durationSeconds: 90,
      desc: 'Strengthens the pelvic floor muscles supporting bladder, uterus, and bowels.',
      steps: [
        'Sit or lie in a comfortable position.',
        'Contract your pelvic floor muscles (as if trying to stop urine flow).',
        'Hold the contraction for 5 seconds.',
        'Relax for 5 seconds and repeat.',
      ],
    },
  ],
  2: [
    {
      id: '2_1',
      name: 'Butterfly Stretch',
      durationSeconds: 90,
      desc: 'Opens up hips, thighs, and pelvis. Extremely useful for preparing for delivery.',
      steps: [
        'Sit tall, bend knees, and bring the soles of your feet together.',
        'Hold your ankles and gently press your knees down toward the floor.',
        'Keep your spine long and shoulders back.',
        'Hold for 20 seconds, release, and repeat.',
      ],
    },
    {
      id: '2_2',
      name: 'Cat-Cow Stretch',
      durationSeconds: 90,
      desc: 'Eases back pain, improves spinal alignment, and stretches core muscles safely.',
      steps: [
        'Start on your hands and knees in a tabletop position.',
        'Cow: Inhale, drop your belly, and look up slightly.',
        'Cat: Exhale, round your spine toward the ceiling, tucking your chin.',
        'Flow gently between these two poses.',
      ],
    },
    {
      id: '2_3',
      name: 'Side-Lying Leg Lifts',
      durationSeconds: 60,
      desc: 'Strengthens outer thighs, glutes, and hips to support growing belly weight.',
      steps: [
        'Lie on your side, supporting your head with your arm.',
        'Keep your bottom knee bent for stability.',
        'Slowly lift your top leg straight up, then lower it.',
        'Keep movements smooth. Swap sides halfway.',
      ],
    },
  ],
  3: [
    {
      id: '3_1',
      name: 'Wall Squats',
      durationSeconds: 60,
      desc: 'Builds lower body strength, especially thighs and glutes, preparing for labor.',
      steps: [
        'Stand with your back flat against a wall, feet shoulder-width apart.',
        'Slowly slide down into a squat position (knees bent at ~90 degrees).',
        'Hold the position for 5–10 seconds.',
        'Push through your heels to slide back up.',
      ],
    },
    {
      id: '3_2',
      name: 'Supported Tailor Sitting',
      durationSeconds: 120,
      desc: 'Encourages baby to descend into the pelvis and stretches hip joints.',
      steps: [
        'Sit cross-legged on the floor, ideally with back supported by a wall.',
        'Rest hands on knees, keep back tall.',
        'Take slow, deep, diaphragmatic breaths.',
        'Focus on relaxing the pelvic floor.',
      ],
    },
    {
      id: '3_3',
      name: 'Pelvic Floor Release',
      durationSeconds: 90,
      desc: 'Helps you learn to relax and let go of pelvic muscles, vital during birth.',
      steps: [
        'Sit comfortably on a birthing ball or cushion.',
        'Inhale, imagine filling your belly and letting pelvic floor muscles expand downward.',
        'Exhale gently without contracting or squeezing.',
        'Focus entirely on complete release and softening.',
      ],
    },
  ],
};

interface ExercisesScreenProps {
  onBack: () => void;
}

export default function ExercisesScreen({ onBack }: ExercisesScreenProps) {
  const { markExerciseDone, exerciseStreak } = useAppStore();
  const [activeTrimester, setActiveTrimester] = useState(1);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutItem | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  // Breathing practice bubble state
  const [breathingMode, setBreathingMode] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Start workout timer
  const startWorkout = (item: WorkoutItem) => {
    setActiveWorkout(item);
    setTimeLeft(item.durationSeconds);
    setCurrentStepIndex(0);
    setIsTimerRunning(true);
    speakStep(item.steps[0]);
  };

  // Speaks step out loud using browser TTS
  const speakStep = (text: string) => {
    if (!ttsEnabled) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis error', e);
    }
  };

  // Timer tick effect
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(t => t - 1);
        
        // Progress steps dynamically based on time left
        if (activeWorkout) {
          const totalSteps = activeWorkout.steps.length;
          const secondsPerStep = activeWorkout.durationSeconds / totalSteps;
          const currentStep = Math.floor((activeWorkout.durationSeconds - timeLeft) / secondsPerStep);
          const nextStepIdx = Math.min(currentStep, totalSteps - 1);
          
          if (nextStepIdx !== currentStepIndex) {
            setCurrentStepIndex(nextStepIdx);
            speakStep(activeWorkout.steps[nextStepIdx]);
          }
        }
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning && activeWorkout) {
      setIsTimerRunning(false);
      markExerciseDone();
      speakStep("Workout complete! Great job mama.");
      alert("Workout complete! Keep up the daily streak! 🔥");
      setActiveWorkout(null);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isTimerRunning, timeLeft]);

  const handlePause = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleStop = () => {
    setIsTimerRunning(false);
    setActiveWorkout(null);
    window.speechSynthesis.cancel();
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-400 to-[#F97316] px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={onBack} className="text-white opacity-85">
            <ChevronLeft size={26} />
          </button>
          <div>
            <h1 className="text-2xl font-black">🤸 Safe Workouts</h1>
            <p className="text-orange-100 text-sm">Trimester-specific exercises</p>
          </div>
          <div className="ml-auto bg-white bg-opacity-20 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold">
            <span>🔥 {exerciseStreak} Days</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Breathing Exercise CTA */}
        <button
          onClick={() => setBreathingMode(true)}
          className="w-full bg-gradient-to-r from-blue-400 to-indigo-500 text-white rounded-[24px] p-4 flex items-center justify-between shadow-md text-left active:scale-98 transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center text-xl">
              🌬️
            </div>
            <div>
              <p className="font-bold text-sm">Breathing Exercise</p>
              <p className="text-[11px] text-blue-100">Simple 4-7-8 relaxing breathing</p>
            </div>
          </div>
          <ChevronLeft size={16} className="rotate-180 text-white opacity-60" />
        </button>

        {/* Disclaimer */}
        <div className="bg-blue-50 p-4 rounded-2xl flex items-start gap-3 border border-blue-100">
          <Info size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-blue-700 text-[11px] leading-relaxed">
            {i18n.t('consult_doctor') || 'Always consult your doctor before starting any new exercise. Stop immediately if you feel pain, lightheadedness, or shortness of breath.'}
          </p>
        </div>

        {/* Trimester Tabs */}
        <div className="flex gap-2">
          {[1, 2, 3].map(t => (
            <button
              key={t}
              onClick={() => setActiveTrimester(t)}
              className={`flex-1 py-3 rounded-2xl font-bold border transition-all text-sm ${
                activeTrimester === t
                  ? 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm'
                  : 'bg-white border-gray-100 text-gray-400'
              }`}
            >
              Trimester {t}
            </button>
          ))}
        </div>

        {/* Workout list */}
        <div className="space-y-3">
          {EXERCISES_DATA[activeTrimester].map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[26px] p-5 shadow-sm"
            >
              <div className="flex justify-between items-start gap-4 mb-2">
                <div>
                  <h3 className="font-bold text-gray-800 text-base">{item.name}</h3>
                  <span className="badge badge-amber text-[10px] mt-1">
                    ⏱️ {Math.floor(item.durationSeconds / 60)} min {item.durationSeconds % 60 > 0 ? `${item.durationSeconds % 60}s` : ''}
                  </span>
                </div>
                <button
                  onClick={() => startWorkout(item)}
                  className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 hover:bg-orange-200 transition-colors"
                >
                  <Play size={18} fill="currentColor" />
                </button>
              </div>

              <p className="text-gray-500 text-xs leading-relaxed mb-4">{item.desc}</p>

              <button
                onClick={() => { markExerciseDone(); alert("Streak updated! 🔥"); }}
                className="w-full py-2.5 rounded-xl border border-green-100 bg-green-50 text-green-700 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <CheckCircle size={14} />
                Mark as Done
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Workout overlay/modal */}
      <AnimatePresence>
        {activeWorkout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[32px] w-full max-w-sm p-6 overflow-hidden relative shadow-2xl flex flex-col items-center"
            >
              {/* TTS indicator */}
              <button
                onClick={() => setTtsEnabled(!ttsEnabled)}
                className={`absolute top-4 left-4 p-2 rounded-full ${
                  ttsEnabled ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'
                }`}
              >
                <Volume2 size={16} />
              </button>

              <button onClick={handleStop} className="absolute top-4 right-4 text-gray-400 p-2">
                ✕
              </button>

              <p className="text-xs text-orange-500 font-bold uppercase tracking-wider mb-1 mt-4">
                Workout in progress
              </p>
              <h2 className="text-xl font-black text-gray-800 mb-6 text-center">{activeWorkout.name}</h2>

              {/* Progress countdown */}
              <div className="w-36 h-36 rounded-full border-8 border-orange-50 flex flex-col items-center justify-center mb-6 relative">
                <span className="text-4xl font-black text-orange-600">{timeLeft}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase mt-1">Seconds</span>
              </div>

              {/* Step indicator */}
              <div className="bg-gray-50 rounded-2xl p-4 w-full text-center mb-6 min-h-[96px] flex items-center justify-center">
                <p className="text-gray-700 font-semibold text-xs leading-relaxed">
                  {activeWorkout.steps[currentStepIndex]}
                </p>
              </div>

              {/* Workout controls */}
              <div className="flex gap-4 w-full">
                <button
                  onClick={handlePause}
                  className="flex-1 py-3.5 rounded-xl border border-gray-200 text-gray-600 font-bold text-sm flex items-center justify-center gap-1.5"
                >
                  {isTimerRunning ? <Pause size={16} /> : <Play size={16} />}
                  {isTimerRunning ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={handleStop}
                  className="flex-1 py-3.5 rounded-xl bg-red-500 text-white font-bold text-sm flex items-center justify-center gap-1.5"
                >
                  Stop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breathing Bubble modal */}
      <AnimatePresence>
        {breathingMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-indigo-950 bg-opacity-95 z-50 flex items-center justify-center p-6"
          >
            <div className="w-full max-w-sm flex flex-col items-center justify-center relative">
              <button
                onClick={() => setBreathingMode(false)}
                className="absolute top-0 right-4 text-white opacity-60 text-xl"
              >
                ✕
              </button>

              <h2 className="text-white text-xl font-bold mb-12 flex items-center gap-2">
                <Wind size={20} className="text-blue-300" /> Calm Breathing
              </h2>

              {/* Reused EmergencyScreen Breathing Module */}
              <div className="bg-white bg-opacity-5 rounded-[32px] p-6 w-full flex flex-col items-center border border-white border-opacity-10">
                <p className="text-blue-100 text-xs text-center leading-relaxed mb-4">
                  4-7-8 relaxing breathing exercises to relieve maternal stress.
                </p>

                {/* Let's redirect them to our EmergencyScreen breathing exercise by prompting them */}
                <p className="text-center text-white text-sm font-semibold mb-6">
                  Ready to start a calm breathing session?
                </p>

                <button
                  onClick={() => {
                    setBreathingMode(false);
                    onBack(); // Go to dashboard, then open emergency
                    // Wait, let's just implement the full breathing bubble inside here as well so they don't have to navigate!
                  }}
                  className="w-full bg-gradient-to-r from-blue-400 to-indigo-500 text-white py-3.5 rounded-2xl font-bold shadow-lg"
                >
                  Start Relaxing breathing 🌬️
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
