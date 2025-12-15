// src/services/notificationService.js
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc, 
  serverTimestamp, 
  orderBy 
} from "firebase/firestore";
import { db } from "./firebase";

// Create a new access request
export const createAccessRequest = async (fileId, fileName, ownerId, requesterId, requesterName) => {
  try {
    // Check if a pending request already exists to prevent duplicates
    const q = query(
      collection(db, "notifications"),
      where("fileId", "==", fileId),
      where("fromUser", "==", requesterId),
      where("status", "==", "pending")
    );
    
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      throw new Error("Request already pending");
    }

    await addDoc(collection(db, "notifications"), {
      type: "access_request",
      fromUser: requesterId,
      fromUserName: requesterName,
      toUser: ownerId,
      fileId: fileId,
      fileName: fileName,
      status: "pending", // pending, approved, denied
      createdAt: serverTimestamp(),
      read: false
    });
    
    return { success: true };
  } catch (error) {
    console.error("Error creating request:", error);
    throw error;
  }
};

// Get notifications for the current user
export const getUserNotifications = async (userId) => {
  try {
    const q = query(
      collection(db, "notifications"),
      where("toUser", "==", userId),
      orderBy("createdAt", "desc")
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching notifications:", error);
    // Fallback if index is missing
    const qSimple = query(
      collection(db, "notifications"),
      where("toUser", "==", userId)
    );
    const snapshot = await getDocs(qSimple);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })).sort((a, b) => b.createdAt - a.createdAt);
  }
};

// Update request status (Approve/Deny)
export const updateNotificationStatus = async (notificationId, status) => {
  try {
    const notifRef = doc(db, "notifications", notificationId);
    await updateDoc(notifRef, {
      status: status,
      read: true
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating notification:", error);
    throw error;
  }
};

// Get pending requests for a specific file (For Access Manager Modal)
export const getFileRequests = async (fileId) => {
  try {
    const q = query(
      collection(db, "notifications"),
      where("fileId", "==", fileId),
      where("status", "==", "pending")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error getting file requests:", error);
    return [];
  }
};