import React, { useState } from 'react';
import { auth, googleProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from '../firebase';
import { Heart, LogIn, Mail, Lock, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoginScreen() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Google Login failed:", error);
      if (error.code === 'auth/configuration-not-found') {
        alert("Google Sign-In is not enabled in your Firebase Console. Please enable it under Authentication > Sign-in method.");
      } else {
        alert("Failed to sign in with Google. " + error.message);
      }
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
        alert("Account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      console.error("Email Auth failed:", error);
      if (error.code === 'auth/configuration-not-found') {
        alert("Email/Password provider is not enabled in your Firebase Console. Please enable it under Authentication > Sign-in method.");
      } else if (error.code === 'auth/email-already-in-use') {
        alert("This email is already in use. Please sign in instead.");
      } else if (error.code === 'auth/weak-password') {
        alert("Password should be at least 6 characters.");
      } else if (error.code === 'auth/invalid-credential') {
        alert("Invalid email or password.");
      } else {
        alert("Authentication failed: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FCE4EC] items-center justify-center p-6 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[40px] p-8 shadow-2xl flex flex-col items-center w-full max-w-md my-8"
      >
        <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mb-6 border-4 border-pink-100">
          <Heart size={40} className="text-[#F06292] fill-[#F06292]" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-1 text-center">Little Heartbeat</h1>
        <p className="text-gray-500 text-sm text-center mb-8">Your premium AI pregnancy companion</p>

        <form onSubmit={handleEmailAuth} className="w-full space-y-4 mb-6">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-2xl focus:outline-none focus:border-pink-300 text-sm"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 p-4 pl-12 rounded-2xl focus:outline-none focus:border-pink-300 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F06292] text-white p-4 rounded-2xl flex items-center justify-center font-bold text-base shadow-md hover:bg-[#ec407a] transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                {isRegistering ? <UserPlus size={20} className="mr-2" /> : <LogIn size={20} className="mr-2" />}
                {isRegistering ? 'Create Account' : 'Sign In'}
              </>
            )}
          </button>
        </form>

        <div className="w-full flex items-center mb-6">
          <div className="flex-1 h-[1px] bg-gray-100" />
          <span className="px-4 text-xs text-gray-400 uppercase font-bold">OR</span>
          <div className="flex-1 h-[1px] bg-gray-100" />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white border border-gray-200 text-gray-700 p-4 rounded-2xl flex items-center justify-center font-bold text-base shadow-sm hover:bg-gray-50 transition-all active:scale-95 mb-6"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 mr-3" alt="Google" />
          Continue with Google
        </button>

        <button 
          onClick={() => setIsRegistering(!isRegistering)}
          className="text-pink-600 font-bold text-sm hover:underline"
        >
          {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
        </button>

        <p className="mt-8 text-[10px] text-gray-400 text-center uppercase tracking-widest">
          Secure & Private Pregnancy Care
        </p>
      </motion.div>
    </div>
  );
}
