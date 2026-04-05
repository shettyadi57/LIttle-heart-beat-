import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, VolumeX, User, Bot } from 'lucide-react';
import { callGemini } from '../services/gemini';
import { useAppStore } from '../store/useAppStore';
import { i18n } from '../i18n';

export default function ChatScreen() {
  const { profile, symptomLogs } = useAppStore();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: i18n.t('welcome') + "! How can I help you today?" }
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

    const aiResponse = await callGemini(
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

  return (
    <div className="flex flex-col h-full bg-[#FCE4EC]">
      <header className="bg-white p-4 border-b border-pink-100 flex items-center shadow-sm">
        <div className="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center mr-3">
          <Bot size={24} className="text-[#F06292]" />
        </div>
        <div>
          <h2 className="font-bold text-gray-800">{i18n.t('chat')}</h2>
          <p className="text-[10px] text-green-500 font-medium uppercase tracking-wider">Online</p>
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.map((msg, i) => (
          <div 
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] p-4 rounded-2xl shadow-sm relative ${
                msg.role === 'user' 
                  ? 'bg-[#E3F2FD] text-gray-800 rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              {msg.role === 'ai' && (
                <button 
                  onClick={() => speak(msg.text)}
                  className="mt-2 text-[#F06292] hover:opacity-70 transition-opacity"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-pink-200 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-pink-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-pink-100 flex items-center space-x-2">
        <button 
          onClick={startListening}
          className={`p-3 rounded-full transition-colors ${isListening ? 'bg-red-100 text-red-500' : 'bg-pink-50 text-[#F06292]'}`}
        >
          <Mic size={24} />
        </button>
        
        <textarea
          className="flex-1 bg-gray-50 p-3 rounded-2xl text-sm border border-gray-100 focus:outline-none focus:border-pink-300 resize-none h-12"
          placeholder="Type your question..."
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
          className="p-3 bg-[#F06292] text-white rounded-full disabled:opacity-50 shadow-md"
        >
          <Send size={24} />
        </button>
      </div>
    </div>
  );
}
