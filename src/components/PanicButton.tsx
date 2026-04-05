import React, { useState } from 'react';
import { AlertCircle, Phone, X, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PanicButton() {
  const [showPanic, setShowPanic] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);

  return (
    <>
      <button 
        onClick={() => setShowPanic(true)}
        className="bg-red-500 w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
      >
        <AlertCircle size={32} className="text-white" />
      </button>

      <AnimatePresence>
        {showPanic && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-[100] backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-md relative flex flex-col items-center shadow-2xl"
            >
              <button 
                onClick={() => { setShowPanic(false); setIsBreathing(false); }}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>

              <h2 className="text-2xl font-bold text-red-600 mb-2">You are safe.</h2>
              <p className="text-gray-600 text-center mb-8">Take deep breaths. Help is just a tap away.</p>

              {!isBreathing ? (
                <div className="w-full space-y-4">
                  <button 
                    onClick={() => setIsBreathing(true)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white p-5 rounded-3xl flex items-center justify-center font-bold text-lg transition-colors shadow-md"
                  >
                    <Wind size={24} className="mr-3" />
                    Start Breathing Exercise
                  </button>

                  <a 
                    href="tel:102"
                    className="w-full bg-red-600 hover:bg-red-700 text-white p-5 rounded-3xl flex items-center justify-center font-bold text-lg transition-colors shadow-md no-underline"
                  >
                    <Phone size={24} className="mr-3" />
                    Call Emergency (102)
                  </a>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <motion.div
                    animate={{
                      scale: [1, 1.5, 1],
                    }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-40 h-40 rounded-full bg-blue-50 flex items-center justify-center border-4 border-blue-100"
                  >
                    <span className="text-blue-600 font-bold text-xl">Breathe</span>
                  </motion.div>
                  <p className="mt-8 text-blue-500 font-medium text-lg">Inhale... Exhale...</p>
                  <button 
                    onClick={() => setIsBreathing(false)}
                    className="mt-8 text-gray-400 hover:text-gray-600 font-medium"
                  >
                    Stop Exercise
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
