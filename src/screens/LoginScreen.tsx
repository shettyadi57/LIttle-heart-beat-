import React, { useState } from 'react';
import { Heart, LogIn, Mail, Lock, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

interface LoginScreenProps {
  onLogin: (email: string) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleMockLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    // Simulate network delay
    setTimeout(() => {
      setLoading(false);
      onLogin(email);
    }, 800);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin('googlemama@example.com');
    }, 800);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8FB] items-center justify-center p-6 overflow-y-auto">
      {/* Background blur blobs */}
      <div className="bg-blob-1" />
      <div className="bg-blob-2" />

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white bg-opacity-80 backdrop-blur-md rounded-[40px] p-8 shadow-xl flex flex-col items-center w-full max-w-md my-8 border border-pink-50 relative z-10"
      >
        <div className="w-20 h-20 bg-pink-50 rounded-2xl flex items-center justify-center mb-6 border-4 border-pink-100">
          <Heart size={40} className="text-[#FF7AA2] fill-[#FF7AA2]" />
        </div>
        
        <h1 className="text-2xl font-black text-gray-800 mb-1 text-center">Little HeartBeat</h1>
        <p className="text-gray-400 text-xs font-bold text-center mb-8 uppercase tracking-wider">
          Premium Pregnancy Companion
        </p>

        <form onSubmit={handleMockLogin} className="w-full space-y-4 mb-6">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-2xl focus:outline-none focus:border-pink-300 text-xs font-bold"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-2xl focus:outline-none focus:border-pink-300 text-xs font-bold"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FF7AA2] text-white p-4 rounded-2xl flex items-center justify-center font-bold text-sm shadow-md hover:bg-[#ff5e8e] transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                {isRegistering ? <UserPlus size={18} className="mr-2" /> : <LogIn size={18} className="mr-2" />}
                {isRegistering ? 'Create Account' : 'Sign In'}
              </>
            )}
          </button>
        </form>

        <div className="w-full flex items-center mb-6">
          <div className="flex-1 h-[1px] bg-gray-100" />
          <span className="px-4 text-[10px] text-gray-400 uppercase font-black">OR</span>
          <div className="flex-1 h-[1px] bg-gray-100" />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white border border-gray-200 text-gray-700 p-4 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm hover:bg-gray-50 transition-all active:scale-95 mb-6"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 mr-3" alt="Google" />
          Continue with Google
        </button>

        <button 
          onClick={() => setIsRegistering(!isRegistering)}
          className="text-[#FF7AA2] font-black text-xs hover:underline"
        >
          {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
        </button>

        <p className="mt-8 text-[9px] text-gray-400 text-center uppercase tracking-widest font-black">
          🔒 Secure & Private Local Sandbox
        </p>
      </motion.div>
    </div>
  );
}
