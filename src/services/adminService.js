// src/services/adminService.js
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDoc, 
  query, 
  where, 
  writeBatch 
} from "firebase/firestore";
import { db } from "./firebase";

// === USER MANAGEMENT ===

// Get all users + Check if they are banned
export const getAllUsers = async () => {
  try {
    // 1. Fetch all user profiles
    const usersSnap = await getDocs(collection(db, "users"));
    const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // 2. Fetch all banned emails
    const bannedSnap = await getDocs(collection(db, "banned_users"));
    const bannedEmails = new Set(bannedSnap.docs.map(doc => doc.id));

    // 3. Merge status
    return users.map(user => ({
      ...user,
      isBanned: bannedEmails.has(user.email)
    }));
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};

// === BAN / UNBAN ACTIONS ===

// Ban a user (Prevent login)
export const banUser = async (email) => {
  try {
    // We use the email as the document ID for easy lookup
    await setDoc(doc(db, "banned_users", email), {
      bannedAt: new Date(),
      reason: "Admin action"
    });
    return { success: true };
  } catch (error) {
    console.error("Error banning user:", error);
    throw error;
  }
};

// Unban a user (Allow login)
export const unbanUser = async (email) => {
  try {
    await deleteDoc(doc(db, "banned_users", email));
    return { success: true };
  } catch (error) {
    console.error("Error unbanning user:", error);
    throw error;
  }
};

// Check if a specific email is banned (For Login Check)
export const checkBanStatus = async (email) => {
  if (!email) return false;
  try {
    const banSnap = await getDoc(doc(db, "banned_users", email));
    return banSnap.exists();
  } catch (error) {
    console.error("Error checking ban status:", error);
    return false;
  }
};

// === DATA WIPE ACTIONS ===

// Delete User Data (Profile + Uploads)
export const deleteUserData = async (userId) => {
  try {
    const batch = writeBatch(db);

    // 1. Delete Profile
    const userRef = doc(db, "users", userId);
    batch.delete(userRef);

    // 2. Find and Delete User's Uploads
    // Note: In a real production app, you might need recursive delete for large datasets
    // For now, we will mark them as 'deleted' or delete the doc references
    const uploadsQuery = query(collection(db, "uploads"), where("uploadedBy", "==", userId));
    const uploadsSnap = await getDocs(uploadsQuery);
    
    uploadsSnap.forEach((doc) => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    console.error("Error wiping user data:", error);
    throw error;
  }
};