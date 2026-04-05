import React, { useState } from 'react';
import { Thermometer, Activity, Brain, Heart, Plus, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { callGemini } from '../services/gemini';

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
    const result = await callGemini(prompt, profile.language);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="p-6 bg-[#F5F7FA] min-h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{i18n.t('symptoms')}</h1>

      {/* Logger Card */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4">{i18n.t('log_symptom')}</h2>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {COMMON_SYMPTOMS.map(s => (
            <button 
              key={s.id}
              onClick={() => toggleSymptom(s.id)}
              className={`flex items-center px-4 py-2 rounded-full border transition-all ${
                selected.includes(s.id) ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-gray-50 border-gray-100 text-gray-600'
              }`}
            >
              <s.icon size={16} className={`mr-2 ${selected.includes(s.id) ? 'text-[#F06292]' : 'text-gray-400'}`} />
              <span className="text-sm font-medium">{s.label}</span>
            </button>
          ))}
          <button className="flex items-center px-4 py-2 rounded-full border bg-gray-50 border-gray-100 text-gray-400">
            <Plus size={16} className="mr-2" />
            <span className="text-sm font-medium">Custom</span>
          </button>
        </div>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600 font-medium text-sm">{i18n.t('severity')}</span>
            <span className="text-pink-600 font-bold">{severity}/5</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="5" 
            value={severity} 
            onChange={(e) => setSeverity(parseInt(e.target.value))}
            className="w-full accent-[#F06292]"
          />
        </div>

        <button 
          onClick={handleLog}
          disabled={selected.length === 0}
          className="w-full bg-[#F06292] text-white p-4 rounded-2xl font-bold text-base shadow-md disabled:opacity-50"
        >
          Log Entry
        </button>
      </div>

      {/* AI Analysis */}
      {loading && (
        <div className="bg-blue-50 rounded-[32px] p-6 border border-blue-100 mb-6 animate-pulse">
          <div className="h-4 bg-blue-200 rounded w-1/3 mb-2" />
          <div className="h-3 bg-blue-100 rounded w-full mb-1" />
          <div className="h-3 bg-blue-100 rounded w-2/3" />
        </div>
      )}

      {analysis && !loading && (
        <div className="bg-blue-50 rounded-[32px] p-6 border border-blue-100 mb-6">
          <div className="flex items-center mb-2">
            <Brain size={20} className="text-[#2196F3] mr-2" />
            <h3 className="text-blue-700 font-bold">{i18n.t('ai_analysis')}</h3>
          </div>
          <p className="text-blue-600 leading-relaxed text-sm">{analysis}</p>
        </div>
      )}

      {/* History */}
      <h2 className="text-lg font-bold text-gray-700 mb-4">History</h2>
      <div className="space-y-3">
        {symptomLogs.map(log => (
          <div key={log.id} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400 text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
              <div className={`px-2 py-0.5 rounded-md ${log.severity > 3 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                <span className="text-[10px] font-bold">Level {log.severity}</span>
              </div>
            </div>
            <p className="text-gray-800 font-medium text-sm">{log.symptoms.join(', ')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
