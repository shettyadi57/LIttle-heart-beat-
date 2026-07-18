import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, CheckCircle, Calendar, Clock, Trash2, MapPin, FileText } from 'lucide-react';
import type { Appointment } from '../store/useAppStore';

const APPOINTMENT_TYPES = [
  { id: 'checkup', label: 'Routine Checkup', emoji: '🩺' },
  { id: 'scan', label: 'Ultrasound Scan', emoji: '📡' },
  { id: 'test', label: 'Blood Test / Lab', emoji: '🔬' },
  { id: 'other', label: 'Other Care', emoji: '📋' },
];

const COMMON_TESTS = [
  { week: '8-10', name: 'NT Scan + Dual Marker', desc: 'Nuchal Translucency screening for fetal health indicators.' },
  { week: '11-13', name: 'First Trimester Screen', desc: 'Routine maternal blood tests and initial physiological scans.' },
  { week: '16-20', name: 'Anomaly Scan (Level 2)', desc: 'Detailed morphological scan to examine fetal organ systems.' },
  { week: '24-28', name: 'Glucose Tolerance Test', desc: 'Important gestational diabetes screening diagnostics.' },
  { week: '28', name: 'Complete Blood Count', desc: 'Checking hemoglobin, iron parameters, and maternal blood profiles.' },
  { week: '32-34', name: 'Growth Scan (Trimester 3)', desc: 'Assesses baby position, growth curves, and amniotic fluid index.' },
  { week: '36', name: 'Group B Strep Test', desc: 'Routine GBS swab analysis before labor onset.' },
  { week: '36-40', name: 'Weekly Prenatal Visits', desc: 'Critical weekly checks assessing cervix indicators and baby position.' },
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
    <div className="flex flex-col h-full bg-transparent space-y-6">
      
      {/* Header */}
      <div className="bg-[#FFF8F7] rounded-[32px] p-6 border border-[#FFE7EC] shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#2D2A32] mb-1">🗓️ Appointments Schedule</h1>
            <p className="text-xs font-semibold text-[#77738A]">{upcoming.length} upcoming diagnostic visits</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-10 h-10 bg-white border border-[#FFE7EC] rounded-full flex items-center justify-center text-[#2D2A32] hover:scale-105 active:scale-95 transition-transform shadow-xs"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#FFE7EC]/60 rounded-2xl p-1.5 border border-[#FFE7EC]">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            activeTab === 'upcoming' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          📅 Scheduled Visits
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            activeTab === 'schedule' 
              ? 'bg-[#F58FA6] text-white shadow-xs' 
              : 'text-[#77738A] hover:text-[#2D2A32]'
          }`}
        >
          🔬 Antenatal Testing Timeline
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-12">
        <AnimatePresence mode="wait">
          {activeTab === 'upcoming' ? (
            <motion.div
              key="upcoming-list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {/* Add trigger card */}
              <button
                onClick={() => setShowForm(true)}
                className="w-full bg-[#F58FA6] hover:bg-[#E58097] active:scale-[0.99] text-white rounded-2xl py-3.5 flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest shadow-xs transition-all"
              >
                <Plus size={15} />
                Schedule New Visit
              </button>

              {upcoming.length === 0 && past.length === 0 && (
                <div className="text-center py-12 bg-white rounded-[32px] border border-[#FFE7EC] shadow-xs">
                  <span className="text-4xl select-none">🗓️</span>
                  <p className="text-[#2D2A32] font-extrabold text-[10px] uppercase tracking-widest mt-4">No visits scheduled</p>
                  <p className="text-gray-400 text-xs mt-1 font-semibold">Organise doctor checkups, scans, and blood tests</p>
                </div>
              )}

              {/* Upcoming list */}
              {upcoming.length > 0 && (
                <div className="space-y-4">
                  <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block mb-1">Upcoming Care</span>
                  {upcoming.map(appt => (
                    <motion.div
                      key={appt.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-[32px] p-5 border border-[#FFE7EC] shadow-xs flex flex-col justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 select-none shadow-xs">
                          {typeInfo(appt.type).emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-[#2D2A32] text-sm">{appt.title}</h3>
                          
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[10px] text-[#77738A] font-extrabold uppercase tracking-wider">
                            <span className="flex items-center gap-1">
                              <Calendar size={11} className="text-[#F58FA6]" />
                              {formatDate(appt.date)}
                            </span>
                            {appt.time && (
                              <span className="flex items-center gap-1">
                                <Clock size={11} className="text-[#F58FA6]" />
                                {appt.time}
                              </span>
                            )}
                          </div>

                          {appt.doctor && (
                            <p className="text-xs text-[#2D2A32] font-extrabold mt-2.5">Dr. {appt.doctor}</p>
                          )}
                          
                          {appt.hospital && (
                            <div className="flex items-center gap-1 mt-1 text-[11px] text-[#77738A] font-semibold">
                              <MapPin size={11} />
                              <span>{appt.hospital}</span>
                            </div>
                          )}
                          
                          {appt.notes && (
                            <div className="flex items-start gap-2 mt-3 p-3 bg-[#FFF8F7] rounded-2xl border border-[#FFE7EC]/60">
                              <FileText size={12} className="text-gray-400 mt-0.5 shrink-0" />
                              <span className="text-[11px] text-[#77738A] leading-relaxed italic">"{appt.notes}"</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card actions */}
                      <div className="flex gap-2 mt-5 pt-4 border-t border-[#FFE7EC]/60">
                        <button
                          onClick={() => updateAppointment(appt.id, { completed: true })}
                          className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#E8F6ED] hover:bg-[#D4ECD9] text-[#8BCF9D] font-bold text-[10px] uppercase tracking-wider border border-[#8BCF9D]/30 transition-colors"
                        >
                          <CheckCircle size={12} />
                          Complete Visit
                        </button>
                        <button
                          onClick={() => deleteAppointment(appt.id)}
                          className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#FFEBEB] hover:bg-[#FFD1D1] text-[#FF7B7B] border border-[#FF7B7B]/20 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Completed list */}
              {past.length > 0 && (
                <div className="space-y-2.5 mt-6">
                  <span className="text-[9px] text-[#77738A] font-bold uppercase tracking-widest block mb-1">History Logs</span>
                  {past.map(appt => (
                    <div key={appt.id} className="bg-white/40 border border-[#FFE7EC]/50 rounded-2xl p-4 flex items-center justify-between opacity-65">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-white border border-[#FFE7EC] rounded-xl flex items-center justify-center text-xl flex-shrink-0 select-none">
                          {typeInfo(appt.type).emoji}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-500 line-through">{appt.title}</p>
                          <p className="text-[9px] text-[#77738A] font-bold mt-0.5 uppercase tracking-wider">{formatDate(appt.date)}</p>
                        </div>
                      </div>
                      <CheckCircle size={16} className="text-[#8BCF9D] fill-[#E8F6ED]" />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="schedule-roadmap"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Disclaimer */}
              <div className="bg-[#FFF8F7] p-4.5 rounded-[24px] border border-[#FFE7EC] flex items-start gap-3">
                <span className="text-xl select-none shrink-0">🔬</span>
                <p className="text-gray-500 text-xs font-semibold leading-relaxed">
                  General prenatal testing guidelines suggested in India. Please verify and personalize tests directly with your doctor.
                </p>
              </div>

              {/* Standard test logs */}
              <div className="space-y-3.5">
                {COMMON_TESTS.map((test, i) => (
                  <div key={i} className="bg-white rounded-[32px] p-5 border border-[#FFE7EC] shadow-xs flex items-start gap-4 hover:border-gray-300 transition-colors">
                    <div className="bg-[#FFF8F7] border border-[#FFE7EC] rounded-2xl px-3.5 py-3 shrink-0 min-w-[80px] text-center shadow-xs">
                      <span className="text-gray-400 font-extrabold text-[8px] uppercase tracking-wider block">Week</span>
                      <span className="text-[#2D2A32] font-serif font-black text-sm block mt-0.5 leading-none">{test.week}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[#2D2A32] text-xs md:text-sm">{test.name}</h3>
                      <p className="text-gray-500 text-xs mt-1 leading-relaxed font-semibold">{test.desc}</p>
                    </div>
                    <button
                      onClick={() => {
                        setTitle(test.name);
                        setType('test');
                        setShowForm(true);
                      }}
                      className="text-[#2D2A32] p-2 bg-[#FFF8F7] hover:bg-[#FFE7EC]/50 border border-[#FFE7EC] rounded-full active:scale-95 transition-transform"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Appointment Modal Drawer */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/45 z-50 flex items-end justify-center">
            {/* Modal backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setShowForm(false); resetForm(); }}
              className="absolute inset-0"
            />
            {/* Modal Drawer Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="relative w-full max-w-lg bg-[#FFFDFB] rounded-t-[36px] p-6 max-h-[85vh] overflow-y-auto border-t border-[#FFE7EC] shadow-2xl flex flex-col z-10"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#FFE7EC]/75">
                <h2 className="font-serif text-lg font-bold text-[#2D2A32]">Schedule Appointment</h2>
                <button onClick={() => { setShowForm(false); resetForm(); }} className="text-gray-400 hover:text-gray-650">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Category selectors */}
                <div>
                  <label className="label-xs block mb-2">Care Category</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {APPOINTMENT_TYPES.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setType(t.id as Appointment['type'])}
                        className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all duration-200 ${
                          type === t.id 
                            ? 'border-[#F58FA6] bg-[#FFE7EC]/60 text-[#2D2A32]' 
                            : 'border-[#FFE7EC] bg-white text-gray-400 hover:bg-[#FFF8F7]/30'
                        }`}
                      >
                        <span className="text-2xl select-none">{t.emoji}</span>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest">{t.label.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="label-xs block mb-1.5">Visit Title *</label>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Level 2 Anomaly Scan, Maternal Checkup"
                    className="w-full px-4 py-3 rounded-xl text-xs font-bold"
                  />
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-xs block mb-1.5">Date *</label>
                    <input
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="label-xs block mb-1.5">Time</label>
                    <input
                      type="time"
                      value={time}
                      onChange={e => setTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>

                {/* Doctor */}
                <div>
                  <label className="label-xs block mb-1.5">Doctor Name</label>
                  <input
                    value={doctor}
                    onChange={e => setDoctor(e.target.value)}
                    placeholder="e.g. Dr. Meera Rao"
                    className="w-full px-4 py-3 rounded-xl text-xs font-bold"
                  />
                </div>

                {/* Hospital */}
                <div>
                  <label className="label-xs block mb-1.5">Hospital / Clinic</label>
                  <input
                    value={hospital}
                    onChange={e => setHospital(e.target.value)}
                    placeholder="e.g. City Maternity Hospital"
                    className="w-full px-4 py-3 rounded-xl text-xs font-bold"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="label-xs block mb-1.5">Instructions & Notes</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Fasting required for GTT, carry level 1 reports..."
                    rows={3}
                    className="w-full p-3 rounded-xl text-xs font-medium resize-none"
                  />
                </div>

                <button
                  onClick={handleAdd}
                  disabled={!title || !date}
                  className="w-full bg-[#F58FA6] hover:bg-[#E58097] text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-md disabled:opacity-40 active:scale-[0.99] transition-all mt-2.5"
                >
                  Confirm Schedule ✓
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
