import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { firebaseApp } from "./firebaseApp";

export const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogleAccount() {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function registerWithEmail({ email, password, displayName }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  if (displayName) {
    await updateProfile(credential.user, { displayName });
  }

  return credential.user;
}

export async function loginWithEmail({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export function logoutFirebaseUser() {
  return signOut(auth);
}
