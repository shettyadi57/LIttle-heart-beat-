import React, { useState } from 'react';
import { Calendar, Clock, Droplets, Activity, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';

export default function PlannerScreen() {
  const { profile, setProfile, reminderLogs } = useAppStore();
  const [bp, setBp] = useState(profile.bpTarget);
  const [sugar, setSugar] = useState(profile.sugarTarget);

  const handleSave = () => {
    setProfile({ bpTarget: bp, sugarTarget: sugar });
    alert("Settings saved!");
  };

  return (
    <div className="p-6 bg-[#F5F7FA] min-h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{i18n.t('planner')}</h1>

      {/* Targets Card */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Health Targets</h2>
        
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-pink-50 rounded-2xl flex items-center justify-center mr-4">
            <Activity size={20} className="text-[#F06292]" />
          </div>
          <div className="flex-1">
            <label className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">{i18n.t('bp_target')}</label>
            <input 
              className="w-full text-lg font-medium text-gray-800 border-b border-gray-100 py-1 focus:outline-none focus:border-pink-200"
              value={bp}
              onChange={(e) => setBp(e.target.value)}
              placeholder="e.g. 120/80"
            />
          </div>
        </div>

        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center mr-4">
            <Droplets size={20} className="text-[#4FC3F7]" />
          </div>
          <div className="flex-1">
            <label className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">{i18n.t('sugar_target')}</label>
            <input 
              className="w-full text-lg font-medium text-gray-800 border-b border-gray-100 py-1 focus:outline-none focus:border-blue-200"
              value={sugar}
              onChange={(e) => setSugar(e.target.value)}
              placeholder="e.g. 140"
            />
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="w-full bg-[#F06292] text-white p-4 rounded-2xl font-bold text-base shadow-md hover:bg-[#ec407a] transition-colors"
        >
          {i18n.t('save')}
        </button>
      </div>

      {/* Reminder Settings */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-700">Smart Reminders</h2>
          <div 
            onClick={() => setProfile({ reminderInterval: profile.reminderInterval > 0 ? 0 : 3 })}
            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.reminderInterval > 0 ? 'bg-[#F06292]' : 'bg-gray-200'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.reminderInterval > 0 ? 'translate-x-6' : 'translate-x-0'}`} />
          </div>
        </div>
        
        {profile.reminderInterval > 0 && (
          <div>
            <p className="text-gray-500 mb-4 text-sm">Interval: every {profile.reminderInterval} hours</p>
            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 6].map(h => (
                <button 
                  key={h}
                  onClick={() => setProfile({ reminderInterval: h })}
                  className={`p-3 rounded-xl text-xs font-bold border transition-all ${profile.reminderInterval === h ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-gray-50 border-gray-100 text-gray-600'}`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Log */}
      <h2 className="text-lg font-bold text-gray-700 mb-4">Recent Activity</h2>
      {reminderLogs.length === 0 ? (
        <div className="bg-white rounded-[32px] p-10 flex flex-col items-center border border-dashed border-gray-200">
          <Calendar size={48} className="text-gray-200 mb-3" />
          <p className="text-gray-400 text-sm">No logs yet. Start your journey!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reminderLogs.map(log => (
            <div key={log.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center">
              <CheckCircle size={20} className="text-green-500 mr-3" />
              <div className="flex-1">
                <p className="text-gray-800 font-medium text-sm">{log.suggestion}</p>
                <p className="text-gray-400 text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
