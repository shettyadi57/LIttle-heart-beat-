import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJ4A5rntRUyHtDOO_MoVp44bvtvi1Wvs8",
  authDomain: "desktop-eb6d7.firebaseapp.com",
  projectId: "desktop-eb6d7",
  storageBucket: "desktop-eb6d7.firebasestorage.app",
  messagingSenderId: "804477962790",
  appId: "1:804477962790:web:d21ef803e63f5650bdb4e7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword };
export type { User };
