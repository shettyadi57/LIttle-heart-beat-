import React, { useState } from 'react';
import { Play, CheckCircle, Info, ChevronLeft } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';

const EXERCISES = [
  {
    trimester: 1,
    items: [
      { id: '1_1', name: 'Pelvic Tilts', duration: '5 mins', desc: 'Strengthens core and improves posture.' },
      { id: '1_2', name: 'Gentle Walking', duration: '15 mins', desc: 'Great for cardiovascular health.' },
    ]
  },
  {
    trimester: 2,
    items: [
      { id: '2_1', name: 'Prenatal Yoga', duration: '20 mins', desc: 'Improves flexibility and reduces stress.' },
      { id: '2_2', name: 'Butterfly Stretch', duration: '10 mins', desc: 'Helps open up the hips.' },
    ]
  },
  {
    trimester: 3,
    items: [
      { id: '3_1', name: 'Kegel Exercises', duration: '5 mins', desc: 'Strengthens pelvic floor muscles.' },
      { id: '3_2', name: 'Wall Squats', duration: '10 mins', desc: 'Prepares lower body for labor.' },
    ]
  }
];

export default function ExercisesScreen({ onBack }: { onBack: () => void }) {
  const { markExerciseDone, exerciseStreak } = useAppStore();
  const [activeTrimester, setActiveTrimester] = useState(1);

  return (
    <div className="p-6 bg-[#F5F7FA] min-h-full">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="mr-4 text-gray-400">
          <ChevronLeft size={28} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800 flex-1">{i18n.t('exercises')}</h1>
        <div className="bg-orange-100 px-4 py-2 rounded-full">
          <span className="text-orange-600 font-bold text-xs">🔥 {exerciseStreak} Day Streak</span>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-blue-50 p-4 rounded-2xl flex items-start mb-6 border border-blue-100">
        <Info size={20} className="text-[#2196F3] mr-3 mt-0.5 flex-shrink-0" />
        <p className="text-blue-700 text-xs leading-relaxed">{i18n.t('consult_doctor')}</p>
      </div>

      {/* Trimester Tabs */}
      <div className="flex space-x-2 mb-6">
        {[1, 2, 3].map(t => (
          <button 
            key={t}
            onClick={() => setActiveTrimester(t)}
            className={`flex-1 p-3 rounded-2xl font-bold border transition-all ${activeTrimester === t ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-white border-gray-100 text-gray-400'}`}
          >
            T{t}
          </button>
        ))}
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        {EXERCISES.find(e => e.trimester === activeTrimester)?.items.map(item => (
          <div key={item.id} className="bg-white rounded-[32px] p-6 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">{item.name}</h3>
                <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{item.duration}</p>
              </div>
              <button className="bg-pink-50 p-3 rounded-full text-[#F06292] hover:bg-pink-100 transition-colors">
                <Play size={20} />
              </button>
            </div>
            
            <p className="text-gray-600 mb-6 text-sm leading-relaxed">{item.desc}</p>

            <button 
              onClick={markExerciseDone}
              className="w-full bg-green-50 text-green-700 p-4 rounded-2xl flex items-center justify-center font-bold border border-green-100 hover:bg-green-100 transition-colors"
            >
              <CheckCircle size={20} className="mr-2" />
              Mark as Done
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
