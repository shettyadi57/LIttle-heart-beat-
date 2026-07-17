import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import HealthChart from '../components/HealthChart';
import { Activity, Scale, Heart, Calendar, Target, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type HealthType = 'bp_systolic' | 'bp_diastolic' | 'sugar' | 'weight' | 'hemoglobin';

const HEALTH_TYPES = [
  { id: 'bp', label: 'Blood Pressure', unit: 'mmHg', emoji: '🩺', color: '#506072' },
  { id: 'sugar', label: 'Blood Sugar', unit: 'mg/dL', emoji: '🩸', color: '#665a6f' },
  { id: 'weight', label: 'Weight', unit: 'kg', emoji: '⚖️', color: '#556257' },
  { id: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', emoji: '🩸', color: '#506072' },
];

export default function PlannerScreen() {
  const { profile, setProfile, healthReadings, addHealthReading, reminderLogs, addReminderLog } = useAppStore();

  const [activeTab, setActiveTab] = useState<'log' | 'targets'>('log');

  // Log Form State
  const [selectedType, setSelectedType] = useState<'bp' | 'sugar' | 'weight' | 'hemoglobin'>('bp');
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [singleValue, setSingleValue] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);

  // Targets State
  const [bpTarget, setBpTarget] = useState(profile.bpTarget);
  const [sugarTarget, setSugarTarget] = useState(profile.sugarTarget);

  // Medication log state
  const [medSuccess, setMedSuccess] = useState<string | null>(null);

  const handleSaveTargets = () => {
    setProfile({ bpTarget, sugarTarget });
    alert("Health Targets Updated!");
  };

  const handleLogReading = () => {
    const timestamp = Date.now();
    
    if (selectedType === 'bp') {
      const sys = parseInt(systolic);
      const dia = parseInt(diastolic);
      if (isNaN(sys) || isNaN(dia)) return;
      
      addHealthReading({
        id: Math.random().toString(36).substr(2, 9),
        timestamp,
        type: 'bp_systolic',
        value: sys,
        notes,
      });
      addHealthReading({
        id: Math.random().toString(36).substr(2, 9),
        timestamp,
        type: 'bp_diastolic',
        value: dia,
        notes,
      });
    } else {
      const val = parseFloat(singleValue);
      if (isNaN(val)) return;

      addHealthReading({
        id: Math.random().toString(36).substr(2, 9),
        timestamp,
        type: selectedType as HealthType,
        value: val,
        notes,
      });
    }

    setSuccess(true);
    setSingleValue('');
    setNotes('');
    setTimeout(() => setSuccess(false), 2000);
  };

  const logMedication = (med: string) => {
    addReminderLog({
      id: Date.now().toString(),
      timestamp: Date.now(),
      type: 'medication',
      suggestion: `Took medication: ${med}`,
    });
    setMedSuccess(med);
    setTimeout(() => setMedSuccess(null), 2500);
  };

  // Get readings by type
  const getReadings = (type: HealthType) => {
    return healthReadings
      .filter(r => r.type === type)
      .map(r => ({ timestamp: r.timestamp, value: r.value }));
  };

  const bpSystolicReadings = getReadings('bp_systolic');
  const bpDiastolicReadings = getReadings('bp_diastolic');
  const sugarReadings = getReadings('sugar');
  const weightReadings = getReadings('weight');
  const hemoglobinReadings = getReadings('hemoglobin');

  const latestBP = bpSystolicReadings.length > 0 && bpDiastolicReadings.length > 0
    ? `${bpSystolicReadings[bpSystolicReadings.length - 1].value}/${bpDiastolicReadings[bpDiastolicReadings.length - 1].value}`
    : 'No logs';

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">🩺 Health Tracker</h1>
        <p className="text-gray-500 text-xs font-semibold">Monitor maternal vitals, diagnostics, and prenatal supplements</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#faf2ed] rounded-2xl p-1.5 border border-[#e8e1dc] mb-6">
        <button
          onClick={() => setActiveTab('log')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'log' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          ✏️ Log Vital
        </button>
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'targets' 
              ? 'bg-[#506072] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          📈 Targets & History
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-12">
        {activeTab === 'log' ? (
          <div className="space-y-4">
            {/* Supplement Logger Box */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
              <h3 className="text-xs font-bold text-gray-800 mb-3 uppercase tracking-wider">Log Prenatal Supplements</h3>
              <div className="grid grid-cols-3 gap-2.5">
                {['Folic Acid', 'Iron Pill', 'Calcium'].map(med => (
                  <button
                    key={med}
                    onClick={() => logMedication(med)}
                    className="p-3 bg-[#faf2ed] hover:bg-[#f4ede7] rounded-2xl flex flex-col items-center gap-1.5 border border-[#e8e1dc] text-[#506072] font-bold text-[10px] uppercase tracking-wider active:scale-95 transition-transform"
                  >
                    <span className="text-xl">💊</span>
                    <span>{med}</span>
                  </button>
                ))}
              </div>
              <AnimatePresence>
                {medSuccess && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[#556257] text-[10px] font-bold mt-3 text-center uppercase tracking-wider"
                  >
                    ✓ Logged {medSuccess} successfully!
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Log Vital Reading Form */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
              <h3 className="font-serif text-base font-bold text-gray-800 mb-4">Add Vital Reading</h3>

              {/* Selection Pills */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                {HEALTH_TYPES.map(ht => (
                  <button
                    key={ht.id}
                    onClick={() => setSelectedType(ht.id as any)}
                    className={`flex-shrink-0 px-4.5 py-2 rounded-full text-xs font-bold border transition-all ${
                      selectedType === ht.id
                        ? 'bg-[#506072] border-[#506072] text-white'
                        : 'bg-[#faf2ed] border-[#e8e1dc] text-gray-500'
                    }`}
                  >
                    {ht.emoji} {ht.label}
                  </button>
                ))}
              </div>

              {/* Form Input fields */}
              <div className="space-y-4">
                {selectedType === 'bp' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Systolic (mmHg)
                      </label>
                      <input
                        type="number"
                        value={systolic}
                        onChange={e => setSystolic(e.target.value)}
                        className="w-full bg-[#faf2ed] p-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-center font-serif font-black text-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Diastolic (mmHg)
                      </label>
                      <input
                        type="number"
                        value={diastolic}
                        onChange={e => setDiastolic(e.target.value)}
                        className="w-full bg-[#faf2ed] p-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-center font-serif font-black text-lg focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                      Reading ({HEALTH_TYPES.find(ht => ht.id === selectedType)?.unit})
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={singleValue}
                      onChange={e => setSingleValue(e.target.value)}
                      placeholder="e.g. 11.5"
                      className="w-full bg-[#faf2ed] p-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-center font-serif font-black text-lg focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    Notes
                  </label>
                  <input
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Fasting, after breakfast, walk completed..."
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-semibold focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleLogReading}
                  className={`w-full py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-sm transition-all ${
                    success 
                      ? 'bg-[#556257] text-white' 
                      : 'bg-[#506072] hover:bg-[#3d4a57] text-white'
                  }`}
                >
                  {success ? '✓ Saved Successfully' : 'Log Reading'}
                </button>
              </div>
            </div>

            {/* Trends lists */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm space-y-4">
              <div className="flex justify-between items-baseline mb-2">
                <span className="font-serif text-sm font-bold text-gray-800">Blood Pressure History</span>
                <span className="text-xs font-black text-[#506072]">Latest: {latestBP}</span>
              </div>
              {bpSystolicReadings.length >= 2 ? (
                <div className="space-y-3">
                  <HealthChart readings={bpSystolicReadings} color="#506072" label="Systolic Trend" unit="mmHg" />
                  <HealthChart readings={bpDiastolicReadings} color="#665a6f" label="Diastolic Trend" unit="mmHg" />
                </div>
              ) : (
                <div className="h-28 flex items-center justify-center bg-[#faf2ed] rounded-2xl border border-dashed border-[#e8e1dc]">
                  <p className="text-gray-400 text-xs font-semibold text-center leading-relaxed">
                    📈 Log at least 2 readings to see BP history charts
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Target Boundaries */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
              <h3 className="font-serif text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Target size={16} className="text-[#506072]" />
                <span>Target Boundaries</span>
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    {i18n.t('bp_target') || 'Blood Pressure Target'}
                  </label>
                  <input
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                    value={bpTarget}
                    onChange={e => setBpTarget(e.target.value)}
                    placeholder="e.g. 120/80"
                  />
                </div>

                <div>
                  <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    {i18n.t('sugar_target') || 'Blood Sugar Target'} (mg/dL)
                  </label>
                  <input
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                    value={sugarTarget}
                    onChange={e => setSugarTarget(e.target.value)}
                    placeholder="e.g. 140"
                  />
                </div>

                <button
                  onClick={handleSaveTargets}
                  className="w-full bg-[#506072] hover:bg-[#3d4a57] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-colors shadow-sm"
                >
                  Save Targets
                </button>
              </div>
            </div>

            {/* Smart Water Reminders Switch */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Hydration Reminders</h3>
                  <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Gentle reminders during active daylight hours</p>
                </div>
                <div
                  onClick={() => setProfile({ reminderInterval: profile.reminderInterval > 0 ? 0 : 3 })}
                  className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.reminderInterval > 0 ? 'bg-[#506072]' : 'bg-gray-200'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.reminderInterval > 0 ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </div>

              {profile.reminderInterval > 0 && (
                <div>
                  <p className="text-gray-500 mb-4 text-xs font-medium">Notify every {profile.reminderInterval} hours</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[2, 3, 4, 6].map(h => (
                      <button
                        key={h}
                        onClick={() => setProfile({ reminderInterval: h })}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                          profile.reminderInterval === h 
                            ? 'bg-[#faf2ed] border-[#506072] text-[#506072]' 
                            : 'bg-white border-[#e8e1dc] text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Activity Log */}
            <div className="bg-white rounded-3xl p-5 border border-[#e8e1dc] shadow-sm">
              <h3 className="font-serif text-sm font-bold text-gray-800 mb-4">Supplement Activity Log</h3>
              {reminderLogs.length === 0 ? (
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <Calendar size={32} className="text-gray-200 mb-2" />
                  <p className="text-gray-400 text-xs font-semibold">No supplement actions logged today</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {reminderLogs.slice(0, 5).map(log => (
                    <div key={log.id} className="bg-[#faf2ed] rounded-2xl p-3.5 border border-[#e8e1dc]/60 flex items-center gap-3">
                      <CheckCircle size={14} className="text-[#556257] flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-gray-800 font-bold text-xs">{log.suggestion}</p>
                        <p className="text-gray-400 text-[9px] font-bold mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
