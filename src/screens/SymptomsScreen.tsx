import React, { useState } from 'react';
import { Thermometer, Activity, Brain, Heart, Plus, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { callGroq } from '../services/groq';
import { motion, AnimatePresence } from 'framer-motion';

const COMMON_SYMPTOMS = [
  { id: 'back_pain', label: 'Back Pain', icon: Heart, color: 'text-red-500 bg-red-50' },
  { id: 'nausea', label: 'Nausea', icon: Thermometer, color: 'text-orange-500 bg-orange-50' },
  { id: 'swelling', label: 'Swelling', icon: Activity, color: 'text-blue-500 bg-blue-50' },
  { id: 'headache', label: 'Headache', icon: Brain, color: 'text-purple-500 bg-purple-50' },
  { id: 'fatigue', label: 'Fatigue', icon: Activity, color: 'text-amber-500 bg-amber-50' },
];

export default function SymptomsScreen() {
  const { symptomLogs, addSymptomLog, profile } = useAppStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [severity, setSeverity] = useState(3);
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleLog = async () => {
    if (selected.length === 0) return;
    
    const newLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      symptoms: selected.map(id => COMMON_SYMPTOMS.find(s => s.id === id)?.label || id),
      severity,
      notes: '',
    };

    addSymptomLog(newLog);
    setSelected([]);
    setSeverity(3);

    setLoading(true);
    const prompt = `I just logged these symptoms: ${newLog.symptoms.join(', ')} with a severity of ${severity}/5. Can you analyze this trend and provide gentle advice?`;
    const result = await callGroq(prompt, profile.language);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB] pb-28">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#FF7AA2] to-[#FFD6E5] px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <h1 className="text-2xl font-black mb-1 relative z-10">{i18n.t('symptoms') || 'Symptoms'} Logger</h1>
        <p className="text-pink-100 text-sm relative z-10">Track logs and get instant AI guidance</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Logger Card */}
        <div className="bg-white rounded-[28px] p-5 shadow-sm border border-pink-50 space-y-4">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Select Today's Symptoms</h2>
          
          <div className="flex flex-wrap gap-2">
            {COMMON_SYMPTOMS.map(s => {
              const isSelected = selected.includes(s.id);
              return (
                <button 
                  key={s.id}
                  onClick={() => toggleSymptom(s.id)}
                  className={`flex items-center px-4 py-2.5 rounded-full border text-xs font-bold transition-all ${
                    isSelected 
                      ? 'bg-pink-100 border-[#FF7AA2] text-[#FF7AA2] scale-102' 
                      : 'bg-gray-50 border-gray-100 text-gray-600'
                  }`}
                >
                  <s.icon size={14} className={`mr-1.5 ${isSelected ? 'text-[#FF7AA2]' : 'text-gray-400'}`} />
                  {s.label}
                </button>
              );
            })}
            <button className="flex items-center px-4 py-2.5 rounded-full border bg-gray-50 border-gray-100 text-gray-400 text-xs font-bold">
              <Plus size={14} className="mr-1" />
              Custom
            </button>
          </div>

          <div className="border-t border-gray-50 pt-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600 font-bold text-xs uppercase tracking-wider">Severity Level</span>
              <span className="text-[#FF7AA2] font-black text-sm">{severity} / 5</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={severity} 
              onChange={(e) => setSeverity(parseInt(e.target.value))}
              className="w-full accent-[#FF7AA2]"
            />
            <div className="flex justify-between text-[9px] text-gray-400 font-bold mt-1 uppercase">
              <span>Mild</span>
              <span>Moderate</span>
              <span>Severe</span>
            </div>
          </div>

          <button 
            onClick={handleLog}
            disabled={selected.length === 0}
            className="w-full bg-[#FF7AA2] text-white p-4 rounded-2xl font-bold text-sm shadow-md disabled:opacity-50 active:scale-95 transition-transform"
          >
            Log Entry
          </button>
        </div>

        {/* AI Analysis */}
        <AnimatePresence>
          {loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-purple-50 rounded-[28px] p-5 border border-purple-100 animate-pulse"
            >
              <div className="h-4 bg-purple-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-purple-100 rounded w-full mb-1" />
              <div className="h-3 bg-purple-100 rounded w-2/3" />
            </motion.div>
          )}

          {analysis && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-[28px] p-5 border border-purple-100"
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-[#8F6AFF]" />
                <h3 className="text-[#8F6AFF] font-bold text-sm">AI Didi Guidance</h3>
              </div>
              <p className="text-gray-700 leading-relaxed text-xs font-semibold">{analysis}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        <div className="space-y-3">
          <div className="section-header">
            <h3 className="section-title">Logged History</h3>
            <span className="text-xs text-gray-400 font-bold">Timeline</span>
          </div>

          {symptomLogs.length === 0 && (
            <div className="bg-white rounded-[24px] p-8 text-center border border-pink-50">
              <span className="text-3xl">📋</span>
              <p className="text-gray-400 text-xs font-semibold mt-2">No symptom logs found</p>
            </div>
          )}

          {symptomLogs.map(log => (
            <div key={log.id} className="bg-white rounded-[24px] p-4 shadow-sm border border-pink-50 flex items-center justify-between">
              <div>
                <p className="text-gray-800 font-bold text-sm">{log.symptoms.join(', ')}</p>
                <p className="text-gray-400 text-[10px] mt-0.5">
                  {new Date(log.timestamp).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} at {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black ${
                log.severity >= 4 ? 'bg-red-50 text-red-600' : log.severity >= 3 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
              }`}>
                L{log.severity} Severity
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
