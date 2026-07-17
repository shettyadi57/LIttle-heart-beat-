import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, CheckCircle, Calendar, Clock, Trash2, MapPin, FileText } from 'lucide-react';
import type { Appointment } from '../store/useAppStore';

const APPOINTMENT_TYPES = [
  { id: 'checkup', label: 'Routine Checkup', emoji: '🩺' },
  { id: 'scan', label: 'Ultrasound Scan', emoji: '📡' },
  { id: 'test', label: 'Blood Test / Lab', emoji: '🔬' },
  { id: 'other', label: 'Other', emoji: '📋' },
];

const COMMON_TESTS = [
  { week: '8-10', name: 'NT Scan + Blood Test', desc: 'Nuchal Translucency screening' },
  { week: '11-13', name: 'First Trimester Screen', desc: 'Blood test for chromosomal abnormalities' },
  { week: '16-20', name: 'Anomaly Scan (Level 2)', desc: 'Detailed anatomy scan' },
  { week: '24-28', name: 'Glucose Tolerance Test', desc: 'Gestational diabetes screening' },
  { week: '28', name: 'Complete Blood Count', desc: 'Hemoglobin, RBC check' },
  { week: '32-34', name: '3rd Trimester Growth Scan', desc: 'Baby position and growth' },
  { week: '36', name: 'Group B Strep Test', desc: 'GBS swab test' },
  { week: '36-40', name: 'Weekly Checkups', desc: 'Monitor for labor signs' },
];

export default function AppointmentsScreen() {
  const { appointments, addAppointment, updateAppointment, deleteAppointment } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'schedule'>('upcoming');

  // Form state
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [doctor, setDoctor] = useState('');
  const [hospital, setHospital] = useState('');
  const [notes, setNotes] = useState('');
  const [type, setType] = useState<Appointment['type']>('checkup');

  const resetForm = () => {
    setTitle(''); setDate(''); setTime(''); setDoctor('');
    setHospital(''); setNotes(''); setType('checkup');
  };

  const handleAdd = () => {
    if (!title || !date) return;
    addAppointment({
      id: Date.now().toString(),
      title, date, time, doctor, hospital, notes, type,
      completed: false,
    });
    resetForm();
    setShowForm(false);
  };

  const upcoming = appointments
    .filter(a => !a.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const past = appointments
    .filter(a => a.completed || new Date(a.date) < new Date())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const typeInfo = (t: string) => APPOINTMENT_TYPES.find(a => a.id === t) || APPOINTMENT_TYPES[3];

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-teal-400 to-cyan-500 px-5 pt-12 pb-6 text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-2xl font-black mb-1">🗓️ Appointments</h1>
            <p className="text-teal-100 text-sm">{upcoming.length} upcoming</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-11 h-11 bg-white bg-opacity-20 rounded-full flex items-center justify-center"
          >
            <Plus size={22} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-gray-100">
        {['upcoming', 'schedule'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t as 'upcoming' | 'schedule')}
            className={`flex-1 py-3 text-sm font-bold capitalize transition-colors border-b-2 ${
              activeTab === t ? 'border-teal-500 text-teal-600' : 'border-transparent text-gray-400'
            }`}
          >
            {t === 'upcoming' ? '📅 My Appointments' : '🔬 Test Schedule'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'upcoming' && (
          <div>
            {/* Add button */}
            <button
              onClick={() => setShowForm(true)}
              className="w-full bg-gradient-to-r from-teal-400 to-cyan-500 text-white rounded-[24px] p-4 flex items-center justify-center gap-2 font-bold shadow-md mb-5"
            >
              <Plus size={18} />
              Add Appointment
            </button>

            {upcoming.length === 0 && past.length === 0 && (
              <div className="text-center py-12">
                <div className="text-5xl mb-3">📅</div>
                <p className="text-gray-400 font-medium text-sm">No appointments yet</p>
                <p className="text-gray-300 text-xs mt-1">Add your doctor visits to stay organized</p>
              </div>
            )}

            {upcoming.length > 0 && (
              <>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Upcoming</h3>
                <div className="space-y-3 mb-6">
                  {upcoming.map(appt => (
                    <motion.div
                      key={appt.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-[24px] p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
                          {typeInfo(appt.type).emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-800 text-sm">{appt.title}</h3>
                          <div className="flex items-center gap-1 mt-1">
                            <Calendar size={12} className="text-teal-500" />
                            <span className="text-xs text-gray-500">{formatDate(appt.date)}</span>
                            {appt.time && (
                              <>
                                <Clock size={12} className="text-teal-500 ml-2" />
                                <span className="text-xs text-gray-500">{appt.time}</span>
                              </>
                            )}
                          </div>
                          {appt.doctor && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="text-xs text-gray-400">Dr. {appt.doctor}</span>
                            </div>
                          )}
                          {appt.hospital && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <MapPin size={11} className="text-gray-400" />
                              <span className="text-xs text-gray-400">{appt.hospital}</span>
                            </div>
                          )}
                          {appt.notes && (
                            <div className="flex items-start gap-1 mt-1">
                              <FileText size={11} className="text-gray-400 mt-0.5" />
                              <span className="text-xs text-gray-400 line-clamp-2">{appt.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => updateAppointment(appt.id, { completed: true })}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-50 text-green-600 text-xs font-bold border border-green-100"
                        >
                          <CheckCircle size={14} />
                          Mark Done
                        </button>
                        <button
                          onClick={() => deleteAppointment(appt.id)}
                          className="w-9 flex items-center justify-center rounded-xl bg-red-50 text-red-400 border border-red-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            )}

            {past.length > 0 && (
              <>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Completed</h3>
                <div className="space-y-2">
                  {past.map(appt => (
                    <div key={appt.id} className="bg-white rounded-[20px] p-4 opacity-60 flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-xl">
                        {typeInfo(appt.type).emoji}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-600 line-through">{appt.title}</p>
                        <p className="text-xs text-gray-400">{formatDate(appt.date)}</p>
                      </div>
                      <CheckCircle size={16} className="text-green-400" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div>
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 mb-5">
              <p className="text-blue-700 text-xs leading-relaxed font-medium">
                📋 Standard antenatal tests in India. Your doctor may recommend additional tests based on your specific needs.
              </p>
            </div>

            <div className="space-y-3">
              {COMMON_TESTS.map((test, i) => (
                <div key={i} className="bg-white rounded-[22px] p-4 shadow-sm flex items-start gap-4">
                  <div className="bg-teal-50 rounded-2xl px-3 py-2 flex-shrink-0 min-w-[64px] text-center">
                    <p className="text-teal-700 font-black text-xs">Wk</p>
                    <p className="text-teal-600 font-bold text-sm">{test.week}</p>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-sm">{test.name}</h3>
                    <p className="text-gray-500 text-xs mt-0.5">{test.desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      setTitle(test.name);
                      setType('test');
                      setShowForm(true);
                    }}
                    className="text-teal-500 flex-shrink-0"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Appointment Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-end"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30 }}
              className="w-full bg-white rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-gray-800">Add Appointment</h2>
                <button onClick={() => { setShowForm(false); resetForm(); }} className="text-gray-400">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Type */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Type</p>
                  <div className="grid grid-cols-2 gap-2">
                    {APPOINTMENT_TYPES.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setType(t.id as Appointment['type'])}
                        className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2 transition-all ${
                          type === t.id ? 'border-teal-400 bg-teal-50' : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                        <span className="text-xl">{t.emoji}</span>
                        <span className={`text-xs font-bold ${type === t.id ? 'text-teal-600' : 'text-gray-600'}`}>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Appointment Title *</p>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. NT Scan, Routine Checkup"
                    className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Date *</p>
                    <input
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Time</p>
                    <input
                      type="time"
                      value={time}
                      onChange={e => setTime(e.target.value)}
                      className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400"
                    />
                  </div>
                </div>

                {/* Doctor */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Doctor Name</p>
                  <input
                    value={doctor}
                    onChange={e => setDoctor(e.target.value)}
                    placeholder="Dr. Name"
                    className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>

                {/* Hospital */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Hospital / Clinic</p>
                  <input
                    value={hospital}
                    onChange={e => setHospital(e.target.value)}
                    placeholder="Hospital name"
                    className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>

                {/* Notes */}
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Notes</p>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Anything to remember..."
                    rows={3}
                    className="w-full bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:border-teal-400 resize-none"
                  />
                </div>

                <button
                  onClick={handleAdd}
                  disabled={!title || !date}
                  className="w-full bg-gradient-to-r from-teal-400 to-cyan-500 text-white py-4 rounded-2xl font-bold shadow-lg disabled:opacity-50"
                >
                  Add Appointment ✓
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
