import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, User, Bot, Sparkles, AlertTriangle } from 'lucide-react';
import { callGroq } from '../services/groq';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';
import { motion, AnimatePresence } from 'framer-motion';

const SUGGESTED_CHIPS = [
  'Why does my back hurt?',
  'Can I eat mango?',
  'Baby movement today',
  'Safe exercises',
  'Morning sickness',
  'Nutrition advice',
  'Emotional support',
];

export default function ChatScreen() {
  const { profile, symptomLogs } = useAppStore();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: "Hello! I am your companion, Little HeartBeat. I'm here to support you with pregnancy tips, dietary advice, or just comfort you when you need a didi (elder sister) to talk to. 🌸" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride || input;
    if (!messageText.trim()) return;

    const newMessages = [...messages, { role: 'user' as const, text: messageText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    const recentSymptoms = symptomLogs.slice(0, 3).map(log => 
      `${new Date(log.timestamp).toLocaleDateString()}: ${log.symptoms.join(', ')} (Severity: ${log.severity})`
    ).join('\n');
    
    const context = `User Name: ${profile.name}\nDue Date: ${profile.dueDate}\nRecent Symptoms:\n${recentSymptoms}`;

    const aiResponse = await callGroq(
      messageText, 
      profile.translateAI ? profile.language : 'en',
      context
    );

    setMessages([...newMessages, { role: 'ai', text: aiResponse }]);
    setLoading(false);
  };

  const startListening = () => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    
    setIsListening(true);
    const recognition = new SpeechRecognition();
    recognition.lang = profile.language;
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const speak = (text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = profile.language;
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Helper to check if emergency is detected in the response to display panic warning
  const containsEmergency = (text: string) => {
    const lower = text.toLowerCase();
    return lower.includes('doctor immediately') || lower.includes('emergency') || lower.includes('panic button') || lower.includes('danger sign');
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB]">
      {/* Header */}
      <header className="bg-white p-4 border-b border-pink-100 flex items-center shadow-sm relative">
        <div className="relative mr-3">
          {/* Glowing ring */}
          <div className="absolute inset-0 bg-[#FF7AA2] rounded-full filter blur-sm opacity-55 animate-pulse" />
          <div className="w-10 h-10 bg-gradient-to-tr from-[#FF7AA2] to-[#8F6AFF] rounded-full flex items-center justify-center relative z-10">
            <Bot size={22} className="text-white" />
          </div>
          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white z-20" />
        </div>
        <div>
          <h2 className="font-black text-gray-800 text-sm">Little HeartBeat AI</h2>
          <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">Compassionate Companion</p>
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.map((msg, i) => {
          const isEmergency = msg.role === 'ai' && containsEmergency(msg.text);
          return (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-[85%] p-4 rounded-[24px] shadow-sm relative ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-r from-[#FF7AA2] to-[#FF5E8E] text-white rounded-tr-none' 
                    : isEmergency 
                    ? 'bg-red-50 border border-red-200 text-gray-800 rounded-tl-none' 
                    : 'bg-white border border-pink-50 text-gray-800 rounded-tl-none'
                }`}
              >
                {isEmergency && (
                  <div className="flex items-center gap-1.5 text-red-600 font-bold text-xs mb-2">
                    <AlertTriangle size={14} />
                    <span>Potential Warning Symptoms Detected</span>
                  </div>
                )}
                
                <p className="text-xs leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                
                {msg.role === 'ai' && (
                  <div className="flex items-center gap-2 mt-2.5">
                    <button 
                      onClick={() => speak(msg.text)}
                      className={`text-[#FF7AA2] hover:opacity-75 ${isSpeaking ? 'animate-pulse' : ''}`}
                    >
                      <Volume2 size={15} />
                    </button>
                    <span className="text-[9px] text-gray-400 font-bold uppercase">AI Didi</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-pink-50 p-4 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex space-x-1.5 items-center">
                <div className="w-2 h-2 bg-[#FF7AA2] rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-[#FFD6E5] rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-[#8F6AFF] rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompt Chips */}
      {messages.length === 1 && (
        <div className="px-4 py-2">
          <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">
            <Sparkles size={12} className="text-[#FF7AA2]" /> Suggested Questions
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_CHIPS.map((chip, idx) => (
              <motion.button
                key={idx}
                onClick={() => handleSend(chip)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white border border-pink-100 hover:border-[#FF7AA2] text-[#FF7AA2] px-3.5 py-2 rounded-full text-xs font-semibold shadow-sm text-left"
              >
                {chip}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input controls */}
      <div className="p-4 bg-white border-t border-pink-100 flex items-center gap-2">
        <button 
          onClick={startListening}
          className={`p-3 rounded-full transition-colors ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'bg-pink-50 text-[#FF7AA2]'}`}
        >
          <Mic size={20} />
        </button>
        
        <textarea
          className="flex-1 bg-gray-50 p-3 rounded-2xl text-xs border border-gray-100 focus:outline-none focus:border-pink-300 resize-none h-11 text-gray-800"
          placeholder="Ask AI Didi a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        <button 
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="p-3 bg-[#FF7AA2] text-white rounded-full disabled:opacity-50 shadow-md active:scale-95 transition-transform"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
