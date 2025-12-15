// src/services/userService.js
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

// Save user profile data after registration
export const saveUserProfile = async (userId, profileData) => {
  try {
    console.log("Saving user profile for:", userId);
    await setDoc(doc(db, "users", userId), {
      ...profileData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log("User profile saved successfully");
    return { success: true };
  } catch (error) {
    console.error("Error saving user profile:", error);
    throw error;
  }
};

// Get user profile with better error handling
export const getUserProfile = async (userId) => {
  try {
    console.log("Getting user profile for:", userId);
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      console.log("User profile found:", data);
      return data;
    } else {
      console.warn("No user profile document found for:", userId);
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    // Don't throw error, return null instead
    return null;
  }
};

// Update user profile
export const updateUserProfile = async (userId, updateData) => {
  try {
    const docRef = doc(db, "users", userId);
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: new Date(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};
