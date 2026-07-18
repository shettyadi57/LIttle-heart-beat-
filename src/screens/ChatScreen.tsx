import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Volume2, VolumeX, AlertTriangle, Sparkles, Smile, Bot } from 'lucide-react';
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
    ['doctor immediately','emergency','danger sign','panic','bleeding','severe pain','high fever'].some(k => t.toLowerCase().includes(k));

  return (
    <div className="flex flex-col h-[70vh] bg-transparent">
      
      {/* Companion Header */}
      <header className="flex items-center gap-4 px-5 py-4 bg-[#FFFDFB]/70 border-b border-[#FFE7EC] rounded-t-[32px]">
        <div className="relative">
          <div className="absolute inset-0 bg-[#F58FA6]/30 rounded-full blur-sm" />
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#2D2A32] to-[#77738A] flex items-center justify-center shadow-xs">
            <span className="text-white text-lg select-none">🤖</span>
          </div>
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#8BCF9D] rounded-full border-2 border-white" />
        </div>
        <div>
          <h2 className="font-serif font-bold text-[#2D2A32] text-sm flex items-center gap-1.5">
            Nurture Calm AI
            <Sparkles size={12} className="text-[#F58FA6] animate-pulse" />
          </h2>
          <p className="text-[9px] text-[#8BCF9D] font-extrabold uppercase tracking-widest">Compassionate Companion</p>
        </div>
      </header>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4 bg-white/30 backdrop-blur-md border-x border-[#FFE7EC]">
        {messages.map((msg, i) => {
          const isAI = msg.role === 'ai';
          const warn = isAI && isWarning(msg.text);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1,  y: 0  }}
              className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[85%] px-5 py-4 shadow-xs text-xs font-semibold leading-relaxed whitespace-pre-wrap ${
                  !isAI
                    ? 'bg-[#2D2A32] text-white rounded-3xl rounded-tr-sm'
                    : warn
                    ? 'bg-[#FFEBEB] border border-[#FF7B7B]/20 text-[#2D2A32] rounded-3xl rounded-tl-sm'
                    : 'bg-[#FFFDFB] border border-[#FFE7EC] text-[#2D2A32] rounded-3xl rounded-tl-sm'
                }`}
              >
                {warn && (
                  <div className="flex items-center gap-2 text-[#FF7B7B] font-extrabold text-[10px] uppercase tracking-wider mb-2">
                    <AlertTriangle size={13} />
                    <span>Maternal Advisory Notice</span>
                  </div>
                )}
                
                {msg.text}

                {isAI && (
                  <div className="flex items-center gap-3 mt-3 pt-2 border-t border-[#FFE7EC]/45">
                    <button 
                      onClick={() => toggleSpeech(msg.text)} 
                      className={`flex items-center justify-center p-1 rounded-md transition-colors ${speaking ? 'text-[#F58FA6] bg-[#FFE7EC]' : 'text-[#77738A] hover:text-[#2D2A32]'}`}
                    >
                      {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    </button>
                    <span className="text-[8px] font-extrabold tracking-widest text-[#77738A] uppercase">AI Assistant</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#FFFDFB] border border-[#FFE7EC] px-5 py-4 rounded-3xl rounded-tl-sm shadow-xs flex items-center gap-2">
              <div className="flex space-x-1.5 items-center justify-center">
                {[0, 0.15, 0.3].map((d, i) => (
                  <div 
                    key={i} 
                    className="w-2.5 h-2.5 bg-[#F58FA6] rounded-full animate-bounce" 
                    style={{ animationDelay: `${d}s`, animationDuration: '0.9s' }} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion Chips */}
      {messages.length === 1 && (
        <div className="px-5 py-3.5 bg-white/40 border-x border-[#FFE7EC] overflow-x-auto whitespace-nowrap">
          <p className="label-xs mb-2 flex items-center gap-1.5">
            <Sparkles size={11} className="text-[#F58FA6]" /> Suggested Questions
          </p>
          <div className="flex gap-2.5">
            {CHIPS.map((c, i) => (
              <button
                key={i}
                onClick={() => send(c)}
                className="bg-[#FFFDFB] hover:bg-[#FFF8F7] border border-[#FFE7EC] text-[#2D2A32] text-[10px] font-extrabold uppercase tracking-wider px-4 py-2.5 rounded-full transition-all shadow-xs shrink-0"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Action Panel */}
      <div className="px-5 py-4 bg-[#FFFDFB]/70 border-t border-[#FFE7EC] rounded-b-[32px] flex items-end gap-3.5">
        <button
          onClick={startListen}
          className={`p-3.5 rounded-full transition-all duration-300 flex-shrink-0 relative ${
            listening
              ? 'bg-[#FFEBEB] text-[#FF7B7B]'
              : 'bg-[#FFE7EC] text-[#2D2A32] hover:bg-[#FFE7EC]/80'
          }`}
        >
          {listening && (
            <div className="absolute inset-0 bg-[#FF7B7B]/20 rounded-full animate-pulse-ring" />
          )}
          <Mic size={16} className="relative z-10" />
        </button>

        <textarea
          rows={1}
          className="flex-1 px-4 py-3.5 bg-[#FFF8F7] rounded-2xl text-xs font-semibold leading-relaxed text-[#2D2A32] resize-none focus:bg-[#FFFDFB]"
          style={{ maxHeight: 80 }}
          placeholder="Ask your AI Didi companion..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
        />

        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="p-3.5 bg-[#2D2A32] text-white rounded-full disabled:opacity-35 hover:bg-[#2D2A32]/90 active:scale-95 transition-all flex-shrink-0 shadow-xs"
        >
          <Send size={16} />
        </button>
      </div>

    </div>
  );
}
