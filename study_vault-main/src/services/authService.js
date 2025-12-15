import {
  auth,
  googleProvider,
  db
} from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  setPersistence,
  browserLocalPersistence,
  updateProfile,
  deleteUser // NEW: Import deleteUser
} from "firebase/auth";
import { doc, setDoc, getDoc, deleteDoc, serverTimestamp } from "firebase/firestore"; // NEW: Import deleteDoc
import { getUserUploads, deleteUpload } from "./uploadService"; // NEW: Import upload services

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

// Create user profile in Firestore
const createUserProfile = async (user, additionalData = {}) => {
  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      const { displayName, email, photoURL } = user;
      const createdAt = serverTimestamp();
      
      await setDoc(userRef, {
        displayName: displayName || additionalData.fullName || "",
        email,
        photoURL: photoURL || "",
        institution: additionalData.institution || "",
        academicYear: additionalData.academicYear || "",
        studentType: additionalData.studentType || "",
        schoolClass: additionalData.schoolClass || "",
        subjectInterests: additionalData.subjectInterests || "",
        createdAt,
        updatedAt: createdAt,
        ...additionalData
      });
      
      console.log("User profile created successfully");
    }
    
    return userRef;
  } catch (error) {
    console.error("Error creating user profile:", error);
    throw error;
  }
};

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
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create user profile if it doesn't exist
    await createUserProfile(user);
    
    return result;
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
};

// Register with Google OAuth
export const registerWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create user profile for new Google users
    await createUserProfile(user);
    
    return result;
  } catch (error) {
    console.error("Google registration error:", error);
    throw error;
  }
};

// Update user profile
export const updateUserProfile = async (profileData) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("No authenticated user");
    
    // Update Firebase Auth profile
    if (profileData.displayName || profileData.photoURL) {
      await updateProfile(user, {
        displayName: profileData.displayName,
        photoURL: profileData.photoURL
      });
    }
    
    // Update Firestore user document
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    console.log("Profile updated successfully");
    return true;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
};

// Get user profile
export const getUserProfile = async (userId) => {
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      console.log("No user profile found");
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
};

// Reset password via email
export const sendPasswordReset = (email) => {
  return sendPasswordResetEmail(auth, email);
};

// Logout user
export const logoutUser = () => {
  return signOut(auth);
};

// Create user profile after email registration
export const createUserProfileAfterRegistration = (user, profileData) => {
  return createUserProfile(user, profileData);
};

// NEW: Delete Account Function
export const deleteAccount = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error("No user logged in");

  try {
    console.log("Starting account deletion process...");

    // 1. Delete User Uploads (Files + Metadata)
    // We import this from uploadService to avoid code duplication
    console.log("Fetching and deleting user uploads...");
    const uploads = await getUserUploads(user.uid);
    
    // Process deletions in parallel for speed
    const deletePromises = uploads.map(upload => 
      deleteUpload(upload.id, upload.storagePath)
        .catch(err => console.error(`Failed to delete upload ${upload.id}:`, err))
    );
    await Promise.all(deletePromises);

    // 2. Delete User Profile Document in Firestore
    console.log("Deleting user profile...");
    const userRef = doc(db, "users", user.uid);
    await deleteDoc(userRef);

    // 3. Delete Authentication Record
    // Note: If the user hasn't logged in recently, this might throw 'auth/requires-recent-login'
    console.log("Deleting auth account...");
    await deleteUser(user);
    
    console.log("Account deleted successfully");
    return true;
  } catch (error) {
    console.error("Error deleting account:", error);
    throw error;
  }
};