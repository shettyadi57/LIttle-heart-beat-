import React, { useState } from 'react';
import { AlertCircle, Phone, X, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PanicButton() {
  const [showPanic, setShowPanic] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);

  return (
    <>
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring behind the button */}
        <div className="absolute w-14 h-14 bg-[#A94A42] rounded-full animate-pulse-ring pointer-events-none" />
        <button 
          onClick={() => setShowPanic(true)}
          className="relative z-10 bg-[#A94A42] hover:bg-[#8D3B34] w-14 h-14 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all text-white"
        >
          <AlertCircle size={24} />
        </button>
      </div>

      <AnimatePresence>
        {showPanic && (
          <div className="fixed inset-0 bg-[#2D3945]/40 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
            {/* Backdrop click trigger */}
            <div className="absolute inset-0 cursor-pointer" onClick={() => { setShowPanic(false); setIsBreathing(false); }} />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-[#FAF6F2] border border-[#EAE1DA] rounded-[36px] p-8 w-full max-w-md relative flex flex-col items-center shadow-2xl z-10"
            >
              <button 
                onClick={() => { setShowPanic(false); setIsBreathing(false); }}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>

              <div className="w-12 h-12 bg-[#F8E2E0] text-[#A94A42] rounded-full flex items-center justify-center mb-4 shadow-xs">
                <AlertCircle size={22} className="animate-bounce" />
              </div>

              <h2 className="font-serif text-xl font-bold text-[#2D3945] mb-1.5">You are safe, Mama.</h2>
              <p className="text-[#605751] text-xs font-semibold text-center mb-8">Take a deep breath. Support is just a tap away.</p>

              {!isBreathing ? (
                <div className="w-full space-y-3.5">
                  <button 
                    onClick={() => setIsBreathing(true)}
                    className="w-full bg-[#FAF6F2] hover:bg-[#EFE6DE]/40 text-[#2D3945] p-4.5 border border-[#EAE1DA] rounded-2xl flex items-center justify-center font-bold text-xs uppercase tracking-widest transition-all active:scale-[0.99] shadow-xs"
                  >
                    <Wind size={16} className="mr-2 text-[#6E8270]" />
                    Anxiety Breathing Reliever
                  </button>

                  <a 
                    href="tel:102"
                    className="w-full bg-[#A94A42] hover:bg-[#8D3B34] text-white p-4.5 rounded-2xl flex items-center justify-center font-bold text-xs uppercase tracking-widest transition-all active:scale-[0.99] shadow-md no-underline text-center"
                  >
                    <Phone size={16} className="mr-2" />
                    Call Emergency SOS (102)
                  </a>
                </div>
              ) : (
                <div className="flex flex-col items-center w-full">
                  {/* Rippling circle */}
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <motion.div
                      animate={{
                        scale: [1, 1.25, 1],
                      }}
                      transition={{
                        duration: 7,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="absolute w-36 h-36 rounded-full bg-[#FAF6F2] border-4 border-[#C5D5C6] flex items-center justify-center shadow-inner"
                    >
                      <span className="text-[#6E8270] font-extrabold text-sm uppercase tracking-widest">Breathe</span>
                    </motion.div>
                  </div>
                  
                  <p className="mt-8 text-[#6E8270] font-extrabold text-xs uppercase tracking-widest animate-pulse">Inhale... Exhale...</p>
                  
                  <button 
                    onClick={() => setIsBreathing(false)}
                    className="mt-6 text-gray-400 hover:text-gray-700 text-xs font-bold uppercase tracking-wider"
                  >
                    ← Back to Panel
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
