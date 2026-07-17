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
    <div className="flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="bg-[#f4ede7] rounded-3xl p-6 border border-[#e8e1dc] shadow-sm relative overflow-hidden mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#1e1b18] mb-1">🗓️ Appointments</h1>
            <p className="text-gray-500 text-xs font-semibold">{upcoming.length} upcoming visits scheduled</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-10 h-10 bg-white hover:bg-gray-50 rounded-full flex items-center justify-center text-[#506072] border border-[#e8e1dc] shadow-sm transition-transform active:scale-95"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#faf2ed] rounded-2xl p-1.5 border border-[#e8e1dc] mb-6">
        {['upcoming', 'schedule'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t as 'upcoming' | 'schedule')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === t 
                ? 'bg-[#506072] text-white shadow-sm' 
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {t === 'upcoming' ? '📅 Appointments' : '🔬 Antenatal tests'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-12">
        {activeTab === 'upcoming' ? (
          <div className="space-y-4">
            {/* Add Button */}
            <button
              onClick={() => setShowForm(true)}
              className="w-full bg-[#506072] hover:bg-[#3d4a57] text-white rounded-2xl p-3.5 flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest shadow-sm"
            >
              <Plus size={16} />
              Add Appointment
            </button>

            {upcoming.length === 0 && past.length === 0 && (
              <div className="text-center py-12">
                <span className="text-4xl">📅</span>
                <p className="text-gray-400 font-bold text-xs uppercase tracking-wider mt-3">No appointments yet</p>
                <p className="text-gray-300 text-xs mt-1">Add your doctor visits to stay organised</p>
              </div>
            )}

            {upcoming.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Upcoming</h3>
                {upcoming.map(appt => (
                  <motion.div
                    key={appt.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl p-4 shadow-sm border border-[#e8e1dc]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-[#faf2ed] border border-[#e8e1dc] rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
                        {typeInfo(appt.type).emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-800 text-sm">{appt.title}</h3>
                        
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-gray-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="text-[#506072]" />
                            {formatDate(appt.date)}
                          </span>
                          {appt.time && (
                            <span className="flex items-center gap-1">
                              <Clock size={12} className="text-[#506072]" />
                              {appt.time}
                            </span>
                          )}
                        </div>

                        {appt.doctor && (
                          <p className="text-xs text-gray-500 font-bold mt-1.5">Dr. {appt.doctor}</p>
                        )}
                        
                        {appt.hospital && (
                          <div className="flex items-center gap-1 mt-1 text-[11px] text-gray-400 font-medium">
                            <MapPin size={11} />
                            <span>{appt.hospital}</span>
                          </div>
                        )}
                        
                        {appt.notes && (
                          <div className="flex items-start gap-1 mt-2 p-2.5 bg-[#faf2ed] rounded-xl border border-[#e8e1dc]/60">
                            <FileText size={11} className="text-gray-400 mt-0.5" />
                            <span className="text-[11px] text-gray-500 leading-relaxed italic">"{appt.notes}"</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4 pt-3 border-t border-[#e8e1dc]/60">
                      <button
                        onClick={() => updateAppointment(appt.id, { completed: true })}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#d8e6d8] hover:bg-[#c5d5c5] text-[#3d4a40] font-bold text-[10px] uppercase tracking-wider border border-[#bccabd]/45"
                      >
                        <CheckCircle size={13} />
                        Mark Completed
                      </button>
                      <button
                        onClick={() => deleteAppointment(appt.id)}
                        className="w-10 flex items-center justify-center rounded-xl bg-[#ffdad6] hover:bg-[#f0b9b5] text-[#ba1a1a] border border-[#ba1a1a]/20"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {past.length > 0 && (
              <div className="space-y-2.5 mt-5">
                <h3 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Completed</h3>
                {past.map(appt => (
                  <div key={appt.id} className="bg-[#faf2ed]/70 border border-[#e8e1dc]/50 rounded-2xl p-4 flex items-center justify-between opacity-65">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white border border-[#e8e1dc] rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                        {typeInfo(appt.type).emoji}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-500 line-through">{appt.title}</p>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">{formatDate(appt.date)}</p>
                      </div>
                    </div>
                    <CheckCircle size={16} className="text-[#556257] fill-[#d8e6d8]" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-[#faf2ed] p-4 rounded-2xl border border-[#e8e1dc] flex items-start gap-3">
              <span className="text-xl flex-shrink-0">🔬</span>
              <p className="text-gray-500 text-xs font-semibold leading-relaxed">
                Standard pregnancy screening schedule in India. Always discuss with your doctor to customize this list.
              </p>
            </div>

            <div className="space-y-3">
              {COMMON_TESTS.map((test, i) => (
                <div key={i} className="bg-white rounded-3xl p-4 border border-[#e8e1dc] shadow-sm flex items-start gap-4">
                  <div className="bg-[#faf2ed] border border-[#e8e1dc] rounded-2xl px-3 py-2.5 flex-shrink-0 min-w-[70px] text-center">
                    <p className="text-gray-400 font-bold text-[8px] uppercase tracking-widest">Weeks</p>
                    <p className="text-[#506072] font-serif font-bold text-sm mt-0.5">{test.week}</p>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-sm">{test.name}</h3>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{test.desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      setTitle(test.name);
                      setType('test');
                      setShowForm(true);
                    }}
                    className="text-[#506072] p-2 bg-[#faf2ed] hover:bg-[#f4ede7] border border-[#e8e1dc] rounded-full"
                  >
                    <Plus size={16} />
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
              className="w-full bg-[#fff8f3] rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto border-t border-[#e8e1dc]"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-lg font-bold text-gray-800">Add Appointment</h2>
                <button onClick={() => { setShowForm(false); resetForm(); }} className="text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Category select */}
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-2">Category</p>
                  <div className="grid grid-cols-2 gap-2">
                    {APPOINTMENT_TYPES.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setType(t.id as Appointment['type'])}
                        className={`p-3 rounded-2xl border text-left flex items-center gap-2 transition-all ${
                          type === t.id 
                            ? 'border-[#506072] bg-[#faf2ed] text-gray-800' 
                            : 'border-[#e8e1dc] bg-white text-gray-400 hover:bg-[#faf2ed]/20'
                        }`}
                      >
                        <span className="text-xl">{t.emoji}</span>
                        <span className="text-xs font-bold uppercase tracking-wider">{t.label.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Appointment Title *</p>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Anomaly Scan (Level 2), Doctor Checkup"
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                  />
                </div>

                {/* Date / Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Date *</p>
                    <input
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Time</p>
                    <input
                      type="time"
                      value={time}
                      onChange={e => setTime(e.target.value)}
                      className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Doctor */}
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Doctor's Name</p>
                  <input
                    value={doctor}
                    onChange={e => setDoctor(e.target.value)}
                    placeholder="Dr. Meera Rao"
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                  />
                </div>

                {/* Hospital */}
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Hospital / Clinic</p>
                  <input
                    value={hospital}
                    onChange={e => setHospital(e.target.value)}
                    placeholder="City Maternity Hospital"
                    className="w-full bg-[#faf2ed] px-4 py-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-bold focus:outline-none"
                  />
                </div>

                {/* Notes */}
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Notes</p>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Write instructions, fasting requirements, questions to ask..."
                    rows={3}
                    className="w-full bg-[#faf2ed] p-3 rounded-xl border border-transparent focus:border-[#e8e1dc] text-xs font-medium focus:outline-none resize-none"
                  />
                </div>

                <button
                  onClick={handleAdd}
                  disabled={!title || !date}
                  className="w-full bg-[#506072] hover:bg-[#3d4a57] text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-md disabled:opacity-40 transition-all mt-2"
                >
                  Save Appointment ✓
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
