import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBGGMOvcv1D0aPJsqn4zoDgrBl8hVZa_Oc",
  authDomain: "asha-app-ea332.firebaseapp.com",
  projectId: "asha-app-ea332",
  storageBucket: "asha-app-ea332.firebasestorage.app",
  messagingSenderId: "954821784373",
  appId: "1:954821784373:web:6df2f663b35aedb58c527c",
  measurementId: "G-015R3MC01M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, persistence enabled in first tab only');
  } else if (err.code === 'unimplemented') {
    console.warn('Browser does not support offline persistence');
  }
});

export default app;
