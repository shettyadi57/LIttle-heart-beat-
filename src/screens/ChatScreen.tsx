import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Volume2, VolumeX, AlertTriangle, Sparkles } from 'lucide-react';
import { callGroq } from '../services/groq';
import { useAppStore } from '../store/useAppStore';

const CHIPS = [
  'Why does my back hurt?',
  'Can I eat mango?',
  'Baby movement today',
  'Safe exercises',
  'Morning sickness tips',
  'Nutrition advice',
  'Feeling anxious',
];

export default function ChatScreen() {
  const { profile, symptomLogs } = useAppStore();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    {
      role: 'ai',
      text: `Hello${profile.name ? ', ' + profile.name.split(' ')[0] : ''}! I'm your Nurture Calm companion 🌸\n\nI'm here to support you with pregnancy tips, dietary advice, symptom guidance, or just a warm conversation whenever you need it.`,
    },
  ]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (override?: string) => {
    const text = override ?? input;
    if (!text.trim() || loading) return;
    const next = [...messages, { role: 'user' as const, text }];
    setMessages(next);
    setInput('');
    setLoading(true);

    const ctx = [
      profile.name    && `Patient: ${profile.name}`,
      profile.dueDate && `Due Date: ${profile.dueDate}`,
      symptomLogs.length && `Recent symptoms: ${symptomLogs.slice(0,2).map(l => l.symptoms.join(', ')).join('; ')}`,
    ].filter(Boolean).join('\n');

    const reply = await callGroq(text, profile.translateAI ? profile.language : 'en', ctx);
    setMessages([...next, { role: 'ai', text: reply }]);
    setLoading(false);
  };

  const toggleSpeech = (text: string) => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = profile.language;
    u.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  const startListen = () => {
    // @ts-ignore
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Speech recognition not supported in this browser.');
    setListening(true);
    const r = new SR();
    r.lang = profile.language;
    r.onresult = (e: any) => { setInput(e.results[0][0].transcript); setListening(false); };
    r.onerror  = () => setListening(false);
    r.onend    = () => setListening(false);
    r.start();
  };

  const isWarning = (t: string) =>
    ['doctor immediately','emergency','danger sign','panic'].some(k => t.toLowerCase().includes(k));

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg)' }}>
      {/* ── Header ── */}
      <header className="flex items-center gap-3 px-5 py-4 bg-white/70 backdrop-blur-md border-b border-[#e8e1dc]">
        <div className="relative">
          <div className="absolute inset-0 bg-[#9babc0] rounded-full blur-sm opacity-40" />
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#506072] to-[#9babc0] flex items-center justify-center shadow-sm">
            <span className="text-white text-lg">🤖</span>
          </div>
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#556257] rounded-full border-2 border-white" />
        </div>
        <div>
          <h2 className="font-serif font-bold text-[#1e1b18] text-sm">Nurture Calm AI</h2>
          <p className="text-[10px] text-[#556257] font-bold uppercase tracking-wider">Compassionate Companion</p>
        </div>
        <div className="ml-auto">
          <Sparkles size={16} className="text-[#9babc0]" />
        </div>
      </header>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {messages.map((msg, i) => {
          const warn = msg.role === 'ai' && isWarning(msg.text);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1,  y: 0  }}
              transition={{ duration: 0.25 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[86%] px-4 py-3.5 shadow-sm text-sm leading-relaxed font-medium whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#506072] text-white rounded-3xl rounded-tr-lg'
                    : warn
                    ? 'bg-[#ffdad6] border border-[#ba1a1a]/20 text-[#1e1b18] rounded-3xl rounded-tl-lg'
                    : 'bg-white border border-[#e8e1dc] text-[#1e1b18] rounded-3xl rounded-tl-lg'
                }`}
              >
                {warn && (
                  <div className="flex items-center gap-1.5 text-[#ba1a1a] font-bold text-xs mb-2">
                    <AlertTriangle size={13} />
                    <span>Potential warning detected</span>
                  </div>
                )}
                {msg.text}
                {msg.role === 'ai' && (
                  <div className="flex items-center gap-2 mt-2.5">
                    <button onClick={() => toggleSpeech(msg.text)} className="text-[#9babc0] hover:text-[#506072] transition-colors">
                      {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                    <span className="label-xs text-[#74777d]" style={{ textTransform: 'none', fontSize: '10px' }}>AI Companion</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#e8e1dc] px-5 py-4 rounded-3xl rounded-tl-lg shadow-sm">
              <div className="flex space-x-1.5">
                {[0, 0.18, 0.36].map((d, i) => (
                  <div key={i} className="w-2 h-2 bg-[#9babc0] rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Suggestion Chips ── */}
      {messages.length === 1 && (
        <div className="px-4 pb-3">
          <p className="label-xs text-[#74777d] mb-2.5 flex items-center gap-1.5">
            <Sparkles size={11} className="text-[#9babc0]" /> Suggested questions
          </p>
          <div className="flex flex-wrap gap-2">
            {CHIPS.map((c, i) => (
              <button
                key={i}
                onClick={() => send(c)}
                className="bg-white border border-[#c4c6cc] hover:border-[#506072] hover:bg-[#f4ede7] text-[#506072] text-xs font-semibold px-3.5 py-2 rounded-full transition-all shadow-sm"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input Bar ── */}
      <div className="px-4 py-3 bg-white/80 backdrop-blur-md border-t border-[#e8e1dc] flex items-end gap-2.5">
        <button
          onClick={startListen}
          className={`p-3 rounded-full transition-all flex-shrink-0 ${
            listening
              ? 'bg-[#ffdad6] text-[#ba1a1a] animate-pulse'
              : 'bg-[#f4ede7] text-[#506072] hover:bg-[#e8e1dc]'
          }`}
        >
          <Mic size={18} />
        </button>

        <textarea
          rows={1}
          className="flex-1 bg-[#f4ede7] border border-transparent focus:border-[#c4c6cc] px-4 py-2.5 rounded-2xl text-sm font-medium text-[#1e1b18] resize-none transition-colors"
          style={{ maxHeight: 100, lineHeight: '1.5' }}
          placeholder="Ask your AI companion…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
        />

        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="p-3 bg-[#506072] text-white rounded-full disabled:opacity-40 hover:bg-[#3d4a57] active:scale-95 transition-all flex-shrink-0 shadow-sm"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
