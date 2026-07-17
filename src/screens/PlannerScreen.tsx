import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import HealthChart from '../components/HealthChart';
import { Activity, Droplets, Scale, Heart, Bell, Calendar, Clock, Plus, Target, CheckCircle, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type HealthType = 'bp_systolic' | 'bp_diastolic' | 'sugar' | 'weight' | 'hemoglobin';

const HEALTH_TYPES = [
  { id: 'bp', label: 'Blood Pressure', unit: 'mmHg', emoji: '🩺', color: '#F06292' },
  { id: 'sugar', label: 'Blood Sugar', unit: 'mg/dL', emoji: '🩸', color: '#3B82F6' },
  { id: 'weight', label: 'Weight', unit: 'kg', emoji: '⚖️', color: '#7C3AED' },
  { id: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', emoji: '🩸', color: '#10B981' },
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

  // Combined BP data for chart (we'll just plot systolic for simplicity, or dual charts)
  const latestBP = bpSystolicReadings.length > 0 && bpDiastolicReadings.length > 0
    ? `${bpSystolicReadings[bpSystolicReadings.length - 1].value}/${bpDiastolicReadings[bpDiastolicReadings.length - 1].value}`
    : 'No logs';

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-pink-400 to-[#E91E8C] px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <h1 className="text-2xl font-black mb-1">🩺 Health Tracker</h1>
        <p className="text-pink-100 text-sm">Monitor vitals and medications</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-gray-100">
        <button
          onClick={() => setActiveTab('log')}
          className={`flex-1 py-3 text-sm font-bold transition-colors border-b-2 ${
            activeTab === 'log' ? 'border-[#F06292] text-[#F06292]' : 'border-transparent text-gray-400'
          }`}
        >
          ✏️ Log Vital
        </button>
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 py-3 text-sm font-bold transition-colors border-b-2 ${
            activeTab === 'targets' ? 'border-[#F06292] text-[#F06292]' : 'border-transparent text-gray-400'
          }`}
        >
          📈 Targets & Reminders
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {activeTab === 'log' && (
          <div className="space-y-4">
            {/* Quick Pill Log */}
            <div className="bg-white rounded-[28px] p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 mb-3">Log Prenatal Supplements</h3>
              <div className="grid grid-cols-3 gap-2">
                {['Folic Acid', 'Iron Pill', 'Calcium'].map(med => (
                  <button
                    key={med}
                    onClick={() => logMedication(med)}
                    className="p-3 bg-pink-50 rounded-2xl flex flex-col items-center gap-1 border border-pink-100 text-[#F06292] font-semibold text-xs active:scale-95 transition-transform"
                  >
                    <span>💊</span>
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
                    className="text-green-600 text-xs font-bold mt-2 text-center"
                  >
                    ✓ Logged: {medSuccess}!
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Log form */}
            <div className="bg-white rounded-[28px] p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Add Vital Reading</h3>

              {/* Type Select */}
              <div className="flex gap-2 overflow-x-auto pb-1 mb-4">
                {HEALTH_TYPES.map(ht => (
                  <button
                    key={ht.id}
                    onClick={() => setSelectedType(ht.id as any)}
                    className={`flex-shrink-0 px-3.5 py-2 rounded-full text-xs font-bold border transition-all ${
                      selectedType === ht.id
                        ? 'bg-pink-500 border-pink-500 text-white'
                        : 'bg-gray-50 border-gray-100 text-gray-600'
                    }`}
                  >
                    {ht.emoji} {ht.label}
                  </button>
                ))}
              </div>

              {/* Form Input fields */}
              <div className="space-y-3">
                {selectedType === 'bp' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Systolic (Top)
                      </label>
                      <input
                        type="number"
                        value={systolic}
                        onChange={e => setSystolic(e.target.value)}
                        className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-center font-bold text-lg focus:outline-none focus:border-pink-300"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Diastolic (Bottom)
                      </label>
                      <input
                        type="number"
                        value={diastolic}
                        onChange={e => setDiastolic(e.target.value)}
                        className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-center font-bold text-lg focus:outline-none focus:border-pink-300"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                      Reading ({HEALTH_TYPES.find(ht => ht.id === selectedType)?.unit})
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={singleValue}
                      onChange={e => setSingleValue(e.target.value)}
                      placeholder="e.g. 11.5"
                      className="w-full bg-gray-50 p-3.5 rounded-xl border border-gray-100 text-center font-bold text-lg focus:outline-none focus:border-pink-300"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    Notes
                  </label>
                  <input
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Before food, feeling tired, etc."
                    className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm focus:outline-none focus:border-pink-300"
                  />
                </div>

                <button
                  onClick={handleLogReading}
                  className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all ${
                    success ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-pink-400 to-[#E91E8C] text-white shadow-pink-100'
                  }`}
                >
                  {success ? '✓ Saved!' : 'Log Vital Reading'}
                </button>
              </div>
            </div>

            {/* Trends Section */}
            <div className="section-header">
              <h3 className="section-title">Vitals Trends</h3>
              <span className="text-xs text-gray-400 font-bold">Past 7 logs</span>
            </div>

            {/* Systolic BP Trend */}
            <div className="space-y-3">
              <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-50">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Blood Pressure</span>
                  <span className="text-sm font-black text-pink-600">Latest: {latestBP} mmHg</span>
                </div>
                {bpSystolicReadings.length >= 2 ? (
                  <div className="space-y-2">
                    <HealthChart readings={bpSystolicReadings} color="#F06292" label="Systolic Trend" unit="mmHg" />
                    <HealthChart readings={bpDiastolicReadings} color="#7C3AED" label="Diastolic Trend" unit="mmHg" />
                  </div>
                ) : (
                  <div className="h-28 flex items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-100">
                    <p className="text-gray-400 text-xs font-semibold text-center">📈 Log at least 2 readings to see BP trend</p>
                  </div>
                )}
              </div>

              {/* Sugar Trend */}
              <HealthChart readings={sugarReadings} color="#3B82F6" label="Blood Sugar" unit="mg/dL" />

              {/* Weight Trend */}
              <HealthChart readings={weightReadings} color="#7C3AED" label="Body Weight" unit="kg" />

              {/* Hemoglobin Trend */}
              <HealthChart readings={hemoglobinReadings} color="#10B981" label="Hemoglobin" unit="g/dL" />
            </div>
          </div>
        )}

        {activeTab === 'targets' && (
          <div className="space-y-4">
            {/* Target Card */}
            <div className="bg-white rounded-[28px] p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1.5">
                <Target size={16} className="text-pink-500" /> Vitals Target Boundaries
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    {i18n.t('bp_target')}
                  </label>
                  <input
                    className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 font-semibold focus:outline-none focus:border-pink-300"
                    value={bpTarget}
                    onChange={e => setBpTarget(e.target.value)}
                    placeholder="e.g. 120/80"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                    {i18n.t('sugar_target')} (mg/dL)
                  </label>
                  <input
                    className="w-full bg-gray-50 p-3 rounded-xl border border-gray-100 font-semibold focus:outline-none focus:border-pink-300"
                    value={sugarTarget}
                    onChange={e => setSugarTarget(e.target.value)}
                    placeholder="e.g. 140"
                  />
                </div>

                <button
                  onClick={handleSaveTargets}
                  className="w-full bg-[#F06292] text-white p-3.5 rounded-xl font-bold shadow-md hover:bg-[#ec407a] transition-colors"
                >
                  Save Vitals Targets
                </button>
              </div>
            </div>

            {/* Smart Reminder Intervals */}
            <div className="bg-white rounded-[28px] p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-800">Smart Water Reminders</h3>
                  <p className="text-xs text-gray-400">Gentle notifications during active hours</p>
                </div>
                <div
                  onClick={() => setProfile({ reminderInterval: profile.reminderInterval > 0 ? 0 : 3 })}
                  className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${profile.reminderInterval > 0 ? 'bg-[#F06292]' : 'bg-gray-200'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profile.reminderInterval > 0 ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </div>

              {profile.reminderInterval > 0 && (
                <div>
                  <p className="text-gray-500 mb-4 text-xs font-medium">Interval: every {profile.reminderInterval} hours</p>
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

            {/* Reminder Log */}
            <div className="section-header">
              <h3 className="section-title">Activity Log</h3>
            </div>
            {reminderLogs.length === 0 ? (
              <div className="bg-white rounded-[28px] p-8 flex flex-col items-center border border-dashed border-gray-200">
                <Calendar size={36} className="text-gray-200 mb-2" />
                <p className="text-gray-400 text-xs font-semibold">No reminders logged today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {reminderLogs.slice(0, 8).map(log => (
                  <div key={log.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
                    <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-gray-800 font-bold text-xs">{log.suggestion}</p>
                      <p className="text-gray-400 text-[10px] mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
