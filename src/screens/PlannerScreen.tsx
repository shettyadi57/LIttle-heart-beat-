import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import HealthChart from '../components/HealthChart';
import { Activity, Scale, Heart, Calendar, Target, CheckCircle, Clock, Plus, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type HealthType = 'bp_systolic' | 'bp_diastolic' | 'sugar' | 'weight' | 'hemoglobin';

const HEALTH_TYPES = [
  { id: 'bp', label: 'Blood Pressure', unit: 'mmHg', emoji: '🩺', color: '#F58FA6' },
  { id: 'sugar', label: 'Blood Sugar', unit: 'mg/dL', emoji: '🩸', color: '#8E7D9E' },
  { id: 'weight', label: 'Weight', unit: 'kg', emoji: '⚖️', color: '#8BCF9D' },
  { id: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', emoji: '🧪', color: '#2D2A32' },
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
    alert("Health Targets Updated! 📈");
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

  const typeConfig = HEALTH_TYPES.find(ht => ht.id === selectedType) || HEALTH_TYPES[0];

  return (
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header - Large Rounded Card */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-1">🩺 Health & Vitals Tracker</h1>
        <p className="text-xs font-semibold text-[#77738A]">Monitor vitals, prenatals, and health diagnostics</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
        <button
          onClick={() => setActiveTab('log')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            activeTab === 'log' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          ✏️ Log Vitals
        </button>
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            activeTab === 'targets' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          📈 Targets & Charts
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-12">
        <AnimatePresence mode="wait">
          {activeTab === 'log' ? (
            <motion.div
              key="log-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Supplement Tracker */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs font-bold text-[#2D2A32] uppercase tracking-widest">Log Supplements</h3>
                  <span className="text-[9px] text-[#8BCF9D] font-extrabold uppercase tracking-widest bg-[#E8F6ED] px-2 py-0.5 rounded">Daily Intake</span>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  {['Folic Acid', 'Iron Pill', 'Calcium'].map(med => (
                    <button
                      key={med}
                      onClick={() => logMedication(med)}
                      className="p-4 bg-[#FFF8F7] hover:bg-[#FFE7EC]/40 border border-[#FFE7EC] rounded-2xl flex flex-col items-center gap-2 active:scale-95 transition-transform"
                    >
                      <span className="text-2xl select-none">💊</span>
                      <span className="text-[10px] font-extrabold text-[#77738A] uppercase tracking-wider">{med}</span>
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {medSuccess && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-[#8BCF9D] text-[10px] font-extrabold mt-4 text-center uppercase tracking-wider"
                    >
                      ✓ Saved log for {medSuccess}!
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Log Vital Reading Form */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-6">
                <h3 className="font-serif text-base font-bold text-[#2D2A32]">Record Vital Diagnostics</h3>

                {/* Vitals Selection Pills */}
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {HEALTH_TYPES.map(ht => (
                    <button
                      key={ht.id}
                      onClick={() => setSelectedType(ht.id as any)}
                      className={`flex-shrink-0 px-4 py-2.5 rounded-full text-xs font-bold border transition-all duration-200 ${
                        selectedType === ht.id
                          ? 'bg-[#F58FA6] border-[#F58FA6] text-white shadow-xs'
                          : 'bg-[#FFF8F7] border-[#FFE7EC] text-[#77738A] hover:bg-white'
                      }`}
                    >
                      <span className="mr-1.5 select-none">{ht.emoji}</span>
                      {ht.label}
                    </button>
                  ))}
                </div>

                {/* Input Fields */}
                <div className="space-y-4">
                  {selectedType === 'bp' ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label-xs block mb-1.5">Systolic (mmHg)</label>
                        <input
                          type="number"
                          value={systolic}
                          onChange={e => setSystolic(e.target.value)}
                          className="w-full p-3.5 rounded-2xl text-center font-serif font-black text-xl border border-[#FFE7EC]"
                        />
                      </div>
                      <div>
                        <label className="label-xs block mb-1.5">Diastolic (mmHg)</label>
                        <input
                          type="number"
                          value={diastolic}
                          onChange={e => setDiastolic(e.target.value)}
                          className="w-full p-3.5 rounded-2xl text-center font-serif font-black text-xl border border-[#FFE7EC]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="label-xs block mb-1.5">Reading ({typeConfig.unit})</label>
                      <input
                        type="number"
                        step="0.1"
                        value={singleValue}
                        onChange={e => setSingleValue(e.target.value)}
                        placeholder={`e.g. ${selectedType === 'sugar' ? '120' : selectedType === 'weight' ? '65.5' : '11.5'}`}
                        className="w-full p-3.5 rounded-2xl text-center font-serif font-black text-xl border border-[#FFE7EC]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="label-xs block mb-1.5">Notes & Context</label>
                    <input
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="e.g. Fasting, post-meal, after walk..."
                      className="w-full px-4 py-3.5 rounded-2xl text-xs font-semibold border border-[#FFE7EC]"
                    />
                  </div>

                  <button
                    onClick={handleLogReading}
                    className={`w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xs transition-all duration-300 ${
                      success 
                        ? 'bg-[#8BCF9D] text-white' 
                        : 'bg-[#F58FA6] hover:bg-[#E58097] text-white active:scale-[0.99]'
                    }`}
                  >
                    {success ? '✓ Diagnostic Recorded' : 'Save Diagnostic'}
                  </button>
                </div>
              </div>

              {/* BP trends card */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs space-y-4">
                <div className="flex justify-between items-baseline mb-2">
                  <h4 className="font-serif text-sm font-bold text-[#2D2A32]">Blood Pressure History</h4>
                  <span className="text-xs font-black text-[#F58FA6]">Latest: {latestBP}</span>
                </div>
                {bpSystolicReadings.length >= 2 ? (
                  <div className="space-y-4">
                    <HealthChart readings={bpSystolicReadings} color="#F58FA6" label="Systolic Trend" unit="mmHg" />
                    <HealthChart readings={bpDiastolicReadings} color="#8E7D9E" label="Diastolic Trend" unit="mmHg" />
                  </div>
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center bg-[#FFF8F7] rounded-[24px] border border-dashed border-[#FFE7EC]">
                    <span className="text-2xl mb-1 select-none">📈</span>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider text-center">
                      Log at least 2 readings to view chart trends
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="targets-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Targets setting */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <h3 className="font-serif text-base font-bold text-[#2D2A32] mb-5 flex items-center gap-2">
                  <Target size={16} className="text-[#F58FA6]" />
                  Target Boundaries
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="label-xs block mb-1.5">{i18n.t('bp_target') || 'Blood Pressure Target'}</label>
                    <input
                      className="w-full px-4 py-3.5 rounded-2xl text-xs font-bold border border-[#FFE7EC]"
                      value={bpTarget}
                      onChange={e => setBpTarget(e.target.value)}
                      placeholder="e.g. 120/80"
                    />
                  </div>

                  <div>
                    <label className="label-xs block mb-1.5">{i18n.t('sugar_target') || 'Blood Sugar Target'} (mg/dL)</label>
                    <input
                      className="w-full px-4 py-3.5 rounded-2xl text-xs font-bold border border-[#FFE7EC]"
                      value={sugarTarget}
                      onChange={e => setSugarTarget(e.target.value)}
                      placeholder="e.g. 140"
                    />
                  </div>

                  <button
                    onClick={handleSaveTargets}
                    className="w-full bg-[#2D2A32] hover:bg-[#2D2A32]/90 text-white py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-colors shadow-xs"
                  >
                    Save Vitals Target
                  </button>
                </div>
              </div>

              {/* Water reminder interval scheduler */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-xs font-bold text-[#2D2A32] uppercase tracking-widest">Hydration Scheduler</h3>
                    <p className="text-[10px] text-[#77738A] font-bold uppercase mt-0.5">Gentle reminders during day hours</p>
                  </div>
                  <div
                    onClick={() => setProfile({ reminderInterval: profile.reminderInterval > 0 ? 0 : 3 })}
                    className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.reminderInterval > 0 ? 'bg-[#F58FA6]' : 'bg-gray-200'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.reminderInterval > 0 ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>

                {profile.reminderInterval > 0 && (
                  <div>
                    <p className="text-xs text-[#77738A] font-semibold mb-4">Notify every {profile.reminderInterval} hours</p>
                    <div className="grid grid-cols-4 gap-2.5">
                      {[2, 3, 4, 6].map(h => (
                        <button
                          key={h}
                          onClick={() => setProfile({ reminderInterval: h })}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all duration-200 ${
                            profile.reminderInterval === h 
                              ? 'bg-[#FFF8F7] border-[#F58FA6] text-[#F58FA6]' 
                              : 'bg-white border-[#FFE7EC] text-[#77738A] hover:bg-[#FFF8F7]'
                          }`}
                        >
                          {h}h
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Activity Supplement log history */}
              <div className="bg-[#FFFDFB] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs">
                <h3 className="font-serif text-sm font-bold text-[#2D2A32] mb-4">Supplement Intake Log</h3>
                
                {reminderLogs.length === 0 ? (
                  <div className="p-8 flex flex-col items-center justify-center text-center bg-[#FFF8F7] rounded-2xl border border-dashed border-[#FFE7EC]">
                    <Calendar size={28} className="text-gray-300 mb-2" />
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">No intake logs logged today</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {reminderLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="bg-[#FFF8F7] rounded-2xl p-4 border border-[#FFE7EC]/60 flex items-center gap-3.5">
                        <CheckCircle size={15} className="text-[#8BCF9D] shrink-0" />
                        <div className="flex-1">
                          <p className="text-xs font-bold text-[#2D2A32]">{log.suggestion}</p>
                          <p className="text-[9px] text-[#77738A] font-bold mt-0.5 flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
