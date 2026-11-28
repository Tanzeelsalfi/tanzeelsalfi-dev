import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

export const ADMIN_EMAIL = "tabish.bsr999@gmail.com";

const firebaseConfig = {
  apiKey: "AIzaSyBwfq_1O3fDuAkM-bq4O26qs-30Krnrx-M",
  authDomain: "tanzeelsalfi-dev.firebaseapp.com",
  projectId: "tanzeelsalfi-dev",
  storageBucket: "tanzeelsalfi-dev.firebasestorage.app",
  messagingSenderId: "553147893416",
  appId: "1:553147893416:web:7ad684b3790e564b50a49d",
};

function getFirebaseApp(): FirebaseApp | null {
  if (typeof window === "undefined") {
    return null;
  }
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}
