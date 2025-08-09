
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "medivision-ai-edaj3",
  appId: "1:372301032050:web:d81a117b64dd7d788e70eb",
  storageBucket: "medivision-ai-edaj3.firebasestorage.app",
  apiKey: "AIzaSyC8zvEVRQBdiYTp_MYvEvc76F1WdGBHp_U",
  authDomain: "medivision-ai-edaj3.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "372301032050"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
