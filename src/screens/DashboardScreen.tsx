import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import PanicButton from '../components/PanicButton';
import { Heart, Bell, Activity, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardScreen({ onNavigate }: { onNavigate: (screen: string) => void }) {
  const { profile, symptomLogs, exerciseStreak } = useAppStore();

  const week = 24; 
  const daysLeft = 112;

  return (
    <div className="p-6 pt-12">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <p className="text-gray-500 text-lg">Hello, {profile.name || 'Mom'}</p>
          <h1 className="text-3xl font-bold text-gray-800">Week {week}</h1>
        </div>
        <button className="bg-white p-3 rounded-full shadow-sm text-[#F06292]">
          <Bell size={24} />
        </button>
      </div>

      {/* Baby Progress Card */}
      <div className="mb-8">
        <div className="bg-white rounded-[40px] p-8 shadow-xl flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Heart size={48} color="#F06292" />
          </div>
          
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="mb-5"
          >
            <div className="w-32 h-32 bg-pink-50 rounded-full flex items-center justify-center border-4 border-pink-100 overflow-hidden">
               <img 
                src="https://picsum.photos/seed/baby/200" 
                className="w-full h-full object-cover"
                alt="Baby progress"
               />
            </div>
          </motion.div>

          <h2 className="text-xl font-bold text-gray-800 mb-1 text-center">Your baby is the size of a Cantaloupe</h2>
          <p className="text-gray-400 mb-6">{daysLeft} days to go</p>

          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-2">
            <div className="bg-[#F06292] h-full w-[60%]" />
          </div>
          <div className="w-full flex justify-between">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">Conception</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">Birth</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => onNavigate('Planner')}
          className="bg-[#E3F2FD] p-6 rounded-[32px] shadow-sm text-left"
        >
          <Activity size={24} className="text-[#2196F3] mb-2" />
          <p className="text-blue-700 font-bold text-lg">BP</p>
          <p className="text-blue-500">{profile.bpTarget}</p>
        </button>

        <button 
          onClick={() => onNavigate('Exercises')}
          className="bg-orange-50 p-6 rounded-[32px] shadow-sm text-left"
        >
          <Activity size={24} className="text-[#FF9800] mb-2" />
          <p className="text-orange-700 font-bold text-lg">Streak</p>
          <p className="text-orange-500">{exerciseStreak} Days</p>
        </button>
      </div>

      {/* Recent Symptoms */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Recent Symptoms</h3>
          <button onClick={() => onNavigate('Symptoms')} className="text-pink-600 font-bold">
            View All
          </button>
        </div>
        
        {symptomLogs.length > 0 ? (
          <div className="bg-white rounded-3xl p-4 shadow-sm flex items-center">
            <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center mr-4">
              <Activity size={24} className="text-[#F06292]" />
            </div>
            <div className="flex-1">
              <p className="text-gray-800 font-bold">{symptomLogs[0].symptoms.join(', ')}</p>
              <p className="text-gray-400 text-xs">{new Date(symptomLogs[0].timestamp).toLocaleDateString()}</p>
            </div>
            <ChevronRight size={20} className="text-gray-300" />
          </div>
        ) : (
          <button 
            onClick={() => onNavigate('Symptoms')}
            className="w-full bg-white rounded-3xl p-6 flex flex-col items-center border border-dashed border-gray-200"
          >
            <p className="text-gray-400">No symptoms logged today</p>
          </button>
        )}
      </div>

      {/* Panic Button Floating */}
      <div className="fixed bottom-28 right-6 z-40">
        <PanicButton />
      </div>
    </div>
  );
}
