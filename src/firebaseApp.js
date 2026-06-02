import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDvastH53kyf03MevpzoPBk1VaThNysXHM",
  authDomain: "participacion-proyecto.firebaseapp.com",
  projectId: "participacion-proyecto",
  storageBucket: "participacion-proyecto.firebasestorage.app",
  messagingSenderId: "1013021295737",
  appId: "1:1013021295737:web:ba3dcab2098877513380a8",
  measurementId: "G-22P5DH67VP",
};

export const firebaseApp = initializeApp(firebaseConfig);

export const analyticsReady = isSupported()
  .then((supported) => (supported ? getAnalytics(firebaseApp) : null))
  .catch(() => null);
