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
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";

// Set default persistence to local (keeps user logged in)
const setDefaultPersistence = async () => {
  try {
    await setPersistence(auth, browserLocalPersistence);
    console.log("Default persistence set to local");
  } catch (error) {
    console.error("Error setting default persistence:", error);
  }
};

// Initialize default persistence
setDefaultPersistence();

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
