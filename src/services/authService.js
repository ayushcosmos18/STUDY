// src/services/authService.js
import {
  auth,
  googleProvider,
} from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

// Register with email & password (no email verification)
export const registerUser = async (email, password) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential;
};

// Login with email & password
export const loginUser = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Login with Google OAuth
export const loginWithGoogle = () => {
  return signInWithPopup(auth, googleProvider);
};

// Reset password via email
export const sendPasswordReset = (email) => {
  return sendPasswordResetEmail(auth, email);
};

// Logout user
export const logoutUser = () => {
  return signOut(auth);
};
