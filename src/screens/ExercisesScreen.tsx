import React, { useState, useEffect, useRef } from 'react';
import { Play, CheckCircle, Info, ChevronLeft, Pause, RotateCcw, Volume2, VolumeX, Flame } from 'lucide-react';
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
      desc: 'Strengthens abdominal muscles, relieves backache, and improves pelvic floor flexibility.',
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

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startWorkout = (item: WorkoutItem) => {
    setActiveWorkout(item);
    setTimeLeft(item.durationSeconds);
    setCurrentStepIndex(0);
    setIsTimerRunning(true);
    speakStep(item.steps[0]);
  };

  const speakStep = (text: string) => {
    if (!ttsEnabled) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis error', e);
    }
  };

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(t => t - 1);
        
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
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <button 
              onClick={onBack} 
              className="w-9 h-9 rounded-full bg-white border border-[#FFE7EC] hover:scale-105 transition-transform flex items-center justify-center text-[#2D2A32]"
            >
              <ChevronLeft size={16} />
            </button>
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-0.5">🧘 Safe Workouts</h1>
              <p className="text-xs font-semibold text-[#77738A]">Trimester-specific prenatal stretching plans</p>
            </div>
          </div>
          
          {/* Flame streak badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFE7EC] border border-[#F58FA6]/30 rounded-full text-xs font-extrabold text-[#F58FA6] uppercase tracking-wider shadow-xs">
            <Flame size={14} className="animate-pulse" />
            {exerciseStreak} Days Streak
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-12">
        {/* Warning Disclaimer */}
        <div className="bg-[#FFF8F7] p-4.5 rounded-[24px] border border-[#FFE7EC] flex items-start gap-3">
          <Info size={16} className="text-[#2D2A32] flex-shrink-0 mt-0.5" />
          <p className="text-gray-500 text-xs font-semibold leading-relaxed">
            {i18n.t('consult_doctor') || 'Always consult your physician before starting any exercise. Stop immediately if you experience dizziness, back pain, or shortness of breath.'}
          </p>
        </div>

        {/* Trimester Tabs */}
        <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
          {[1, 2, 3].map(t => (
            <button
              key={t}
              onClick={() => setActiveTrimester(t)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                activeTrimester === t
                  ? 'bg-[#F58FA6] text-white shadow-xs'
                  : 'text-[#77738A] hover:text-[#2D2A32]'
              }`}
            >
              Trimester {t}
            </button>
          ))}
        </div>

        {/* Workout list */}
        <div className="space-y-4">
          {EXERCISES_DATA[activeTrimester].map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[32px] p-5 border border-[#FFE7EC] shadow-xs"
            >
              <div className="flex justify-between items-start gap-4 mb-3">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#2D2A32]">{item.name}</h3>
                  <span className="inline-block mt-1 bg-[#FFF8F7] border border-[#FFE7EC] text-[#77738A] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    ⏱️ {Math.floor(item.durationSeconds / 60)} min {item.durationSeconds % 60 > 0 ? `${item.durationSeconds % 60}s` : ''}
                  </span>
                </div>
                <button
                  onClick={() => startWorkout(item)}
                  className="w-10 h-10 bg-[#FFF8F7] hover:bg-[#FFE7EC]/40 border border-[#FFE7EC] rounded-full flex items-center justify-center text-[#2D2A32] shadow-xs active:scale-95 transition-all"
                >
                  <Play size={15} fill="currentColor" />
                </button>
              </div>

              <p className="text-gray-500 text-xs font-semibold leading-relaxed mb-4">{item.desc}</p>

              <button
                onClick={() => { markExerciseDone(); alert("Streak updated! 🔥"); }}
                className="w-full py-3 rounded-xl border border-[#8BCF9D] bg-[#E8F6ED] text-[#8BCF9D] font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-99 transition-transform"
              >
                <CheckCircle size={13} />
                Mark as Completed
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Active Workout Timer Full Screen Overlay */}
      <AnimatePresence>
        {activeWorkout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#FFF8F7]/95 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white rounded-[36px] w-full max-w-sm p-6 border border-[#FFE7EC] relative shadow-2xl flex flex-col items-center"
            >
              {/* TTS Voice toggles */}
              <button
                onClick={() => setTtsEnabled(!ttsEnabled)}
                className={`absolute top-6 left-6 p-2 rounded-xl border transition-all duration-200 ${
                  ttsEnabled ? 'bg-[#FFF8F7] border-[#2D2A32] text-[#2D2A32]' : 'bg-white border-gray-200 text-gray-400'
                }`}
              >
                {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>

              <button onClick={handleStop} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 p-2 text-xs font-bold uppercase tracking-wider">
                ✕ Exit
              </button>

              <p className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest mb-1.5 mt-8">
                Workout Session Active
              </p>
              <h2 className="font-serif text-lg font-bold text-[#2D2A32] mb-6 text-center">{activeWorkout.name}</h2>

              {/* Progress Count ring */}
              <div className="w-40 h-40 rounded-full bg-[#FFF8F7] border-4 border-[#FFE7EC] flex flex-col items-center justify-center mb-6 relative shadow-inner">
                <span className="font-serif text-5xl font-black text-[#2D2A32] tracking-tight">{timeLeft}</span>
                <span className="text-[9px] text-[#77738A] font-bold uppercase mt-1">Seconds</span>
              </div>

              {/* Instructions steps card */}
              <div className="bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl p-4.5 w-full text-center mb-6 min-h-[100px] flex items-center justify-center shadow-xs">
                <p className="text-[#2D2A32] font-semibold text-xs leading-relaxed">
                  {activeWorkout.steps[currentStepIndex]}
                </p>
              </div>

              {/* Controls */}
              <div className="flex gap-3 w-full">
                <button
                  onClick={handlePause}
                  className="flex-1 py-3.5 rounded-xl border border-[#FFE7EC] text-[#2D2A32] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#FFF8F7] transition-colors"
                >
                  {isTimerRunning ? <Pause size={13} /> : <Play size={13} />}
                  {isTimerRunning ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={handleStop}
                  className="flex-1 py-3.5 rounded-xl bg-[#FF7B7B] hover:bg-[#E56A6A] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center shadow-xs transition-colors"
                >
                  Stop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
