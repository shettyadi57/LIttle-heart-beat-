import React, { useState } from 'react';
import { Thermometer, Activity, Brain, Heart, Plus, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { callGroq } from '../services/groq';
import { motion, AnimatePresence } from 'framer-motion';

const COMMON_SYMPTOMS = [
  { id: 'back_pain', label: 'Back Pain', icon: Heart },
  { id: 'nausea', label: 'Nausea', icon: Thermometer },
  { id: 'swelling', label: 'Swelling', icon: Activity },
  { id: 'headache', label: 'Headache', icon: Brain },
  { id: 'fatigue', label: 'Fatigue', icon: Activity },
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
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">{i18n.t('symptoms') || 'Symptom Logger'}</h1>
        <p className="text-gray-500 text-xs font-semibold">Track physical changes and get instant AI guidance</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-12">
        {/* Logger Card */}
        <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Select Symptoms</h2>
          
          <div className="flex flex-wrap gap-2">
            {COMMON_SYMPTOMS.map(s => {
              const isSelected = selected.includes(s.id);
              return (
                <button 
                  key={s.id}
                  onClick={() => toggleSymptom(s.id)}
                  className={`flex items-center px-4 py-2.5 rounded-full border text-xs font-bold transition-all ${
                    isSelected 
                      ? 'bg-[#506072] border-[#506072] text-white' 
                      : 'bg-[#faf2ed] border-transparent text-gray-600'
                  }`}
                >
                  <s.icon size={13} className="mr-1.5" />
                  {s.label}
                </button>
              );
            })}
            <button className="flex items-center px-4 py-2.5 rounded-full border bg-white border-[#e8e1dc] text-gray-400 text-xs font-bold cursor-not-allowed">
              <Plus size={13} className="mr-1" />
              Custom
            </button>
          </div>

          <div className="border-t border-[#e8e1dc] pt-4">
            <div className="flex justify-between mb-2">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Severity Level</span>
              <span className="text-[#506072] font-black text-sm">{severity} / 5</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={severity} 
              onChange={(e) => setSeverity(parseInt(e.target.value))}
              className="w-full accent-[#506072]"
            />
            <div className="flex justify-between text-[9px] text-gray-400 font-bold mt-1 uppercase tracking-wider">
              <span>Mild</span>
              <span>Moderate</span>
              <span>Severe</span>
            </div>
          </div>

          <button 
            onClick={handleLog}
            disabled={selected.length === 0}
            className="w-full bg-[#506072] hover:bg-[#3d4a57] text-white p-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-md disabled:opacity-50 transition-all"
          >
            Log Entry
          </button>
        </div>

        {/* AI Analysis response */}
        <AnimatePresence>
          {loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#ebdaf4] rounded-3xl p-5 border border-[#d6c1e2] animate-pulse"
            >
              <div className="h-4 bg-[#6b5e74] bg-opacity-20 rounded w-1/3 mb-2" />
              <div className="h-3 bg-[#6b5e74] bg-opacity-10 rounded w-full mb-1" />
              <div className="h-3 bg-[#6b5e74] bg-opacity-10 rounded w-2/3" />
            </motion.div>
          )}

          {analysis && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#ebdaf4] rounded-3xl p-5 border border-[#d6c1e2] bg-opacity-80"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <Sparkles size={16} className="text-[#665a6f]" />
                <h3 className="text-[#6b5e74] text-xs font-bold uppercase tracking-wider">AI companion Analysis</h3>
              </div>
              <p className="text-gray-700 leading-relaxed text-xs font-semibold">{analysis}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Symptoms Logs History */}
        <div className="space-y-3.5">
          <h3 className="font-serif text-sm font-bold text-gray-800">Logged History</h3>

          {symptomLogs.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-[#e8e1dc]">
              <span className="text-3xl">📋</span>
              <p className="text-gray-400 text-xs font-semibold mt-2">No symptom logs found today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {symptomLogs.map(log => (
                <div key={log.id} className="bg-[#faf2ed] rounded-2xl p-4 border border-[#e8e1dc]/60 flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-bold text-xs">{log.symptoms.join(', ')}</p>
                    <p className="text-gray-400 text-[9px] font-bold mt-0.5">
                      {new Date(log.timestamp).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <div className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                    log.severity >= 4 
                      ? 'bg-[#ffdad6] border-[#ba1a1a]/20 text-[#ba1a1a]' 
                      : log.severity >= 3 
                      ? 'bg-amber-50 border-amber-200 text-amber-600' 
                      : 'bg-[#d8e6d8] border-[#bccabd]/40 text-[#3d4a40]'
                  }`}>
                    Lvl {log.severity} Severity
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
