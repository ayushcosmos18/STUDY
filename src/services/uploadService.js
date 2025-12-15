// src/services/uploadService.js
import { supabase } from "./supabase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  arrayUnion, 
  arrayRemove
} from "firebase/firestore";
import { db } from "./firebase";

const STORAGE_BUCKET = "studyvault-files";

export const uploadFile = async (file, metadata, onProgress) => {
  try {
    console.log("=== STARTING UPLOAD PROCESS ===");
    console.log("File:", file.name, "Size:", file.size);
    console.log("Metadata:", metadata);

    // Step 1: Upload to Supabase Storage
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueFileName = `${timestamp}_${randomId}_${sanitizedFileName}`;

    console.log("Uploading to Supabase:", uniqueFileName);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uniqueFileName, file, {
        cacheControl: "3600",
        upsert: false,
        onUploadProgress: (progress) => {
          if (progress && progress.loaded && progress.total) {
            const percent = (progress.loaded / progress.total) * 100;
            console.log(`Upload progress: ${percent.toFixed(2)}%`);
            if (onProgress) onProgress(percent);
          }
        },
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      throw new Error(`Supabase upload failed: ${uploadError.message}`);
    }

    console.log("✅ Supabase upload successful:", uploadData);

    // Step 2: Get public URL
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(uniqueFileName);

    if (!urlData || !urlData.publicUrl) {
      throw new Error("Failed to generate public URL");
    }

    console.log("✅ Public URL generated:", urlData.publicUrl);

    // Step 3: Save metadata to Firebase Firestore
    console.log("=== SAVING METADATA TO FIRESTORE ===");

    const firestoreData = {
      // Required fields that match security rules
      title: metadata.title,
      description: metadata.description || "",
      subject: metadata.subject,
      tags: metadata.tags || [],
      uploadedBy: metadata.uploadedBy,
      uploaderName: metadata.uploaderName,
      university: metadata.university || "",
      academicYear: metadata.academicYear || "",
      isPublic: metadata.isPublic !== false,

      // NEW: Required filter fields
      board: metadata.board,
      gradeLevel: metadata.gradeLevel,
      examType: metadata.examType,
      uploaderRole: metadata.uploaderRole, // 'teacher' or 'student'

      // File information
      fileName: file.name,
      storageFileName: uniqueFileName,
      fileSize: file.size,
      fileType: file.type,

      // Storage information
      downloadURL: urlData.publicUrl,
      storagePath: uniqueFileName,
      storageBucket: STORAGE_BUCKET,
      storageProvider: "supabase",

      // Metadata with proper Firestore timestamp
      uploadedAt: serverTimestamp(),
      createdAt: new Date(),
      updatedAt: new Date(),
      downloads: 0,
      likes: 0,
    };

    console.log("Firestore data to save:", firestoreData);

    try {
      const uploadDoc = await addDoc(collection(db, "uploads"), firestoreData);
      console.log("✅ Metadata saved to Firestore with ID:", uploadDoc.id);

      return {
        id: uploadDoc.id,
        downloadURL: urlData.publicUrl,
        storagePath: uniqueFileName,
        ...firestoreData,
      };
    } catch (firestoreError) {
      console.error("❌ Firestore save error:", firestoreError);

      // Cleanup Supabase file on error
      try {
        await supabase.storage.from(STORAGE_BUCKET).remove([uniqueFileName]);
        console.log("🧹 Cleaned up Supabase file after Firestore error");
      } catch (cleanupError) {
        console.warn("Failed to cleanup Supabase file:", cleanupError);
      }

      if (firestoreError.code === "permission-denied") {
        throw new Error("Permission denied: Please check Firestore security rules");
      } else if (firestoreError.code === "unauthenticated") {
        throw new Error("Authentication required: Please log in again");
      } else {
        throw new Error(`Database error: ${firestoreError.message}`);
      }
    }
  } catch (error) {
    console.error("❌ Complete upload error:", error);
    throw error;
  }
};


// Enhanced get all uploads with better error handling
export const getAllUploads = async (limitCount = 50) => {
  try {
    console.log("Fetching all uploads from Firestore...");

    const uploadsRef = collection(db, "uploads");
    const q = query(
      uploadsRef,
      orderBy("uploadedAt", "desc"),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const uploads = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      uploads.push({
        id: doc.id,
        ...data,
        // Ensure uploadedAt is properly formatted
        uploadedAt:
          data.uploadedAt?.toDate?.() || data.uploadedAt || data.createdAt,
      });
    });

    console.log(`✅ Found ${uploads.length} uploads`);
    return uploads;
  } catch (error) {
    console.error("Error getting all uploads:", error);

    if (error.code === "permission-denied") {
      throw new Error("Permission denied: Cannot read uploads");
    }
    throw error;
  }
};

// Get user's uploads
export const getUserUploads = async (userId) => {
  try {
    console.log("Fetching user uploads for:", userId);

    const uploadsRef = collection(db, "uploads");
    const q = query(
      uploadsRef,
      where("uploadedBy", "==", userId)
      // orderBy("uploadedAt", "desc") <--- REMOVE THIS LINE
    );

    const querySnapshot = await getDocs(q);
    const uploads = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      uploads.push({
        id: doc.id,
        ...data,
        uploadedAt:
          data.uploadedAt?.toDate?.() || data.uploadedAt || data.createdAt,
      });
    });
    uploads.sort((a, b) => {
      const dateA = new Date(a.uploadedAt);
      const dateB = new Date(b.uploadedAt);
      return dateB - dateA; // Descending order (newest first)
    });

    console.log(`✅ Found ${uploads.length} uploads for user`);
    return uploads;
  } catch (error) {
    console.error("Error getting user uploads:", error);
    if (error.code === "permission-denied") {
      throw new Error("Permission denied: Cannot read your uploads");
    }
    throw error;
  }
};

// Enhanced personalized uploads
export const getPersonalizedUploads = async (userProfile, limitCount = 20) => {
  try {
    console.log("Getting personalized uploads for:", userProfile.institution);

    // First try to get all uploads, then filter client-side for now
    const allUploads = await getAllUploads(100);

    // Filter based on user's profile
    const filtered = allUploads.filter((upload) => {
      const sameUniversity = upload.university === userProfile.institution;
      const sameYear = upload.academicYear === userProfile.academicYear;
      const relatedSubject = userProfile.subjectInterests
        .split(",")
        .some((interest) => upload.subject?.includes(interest.trim()));

      return sameUniversity || sameYear || relatedSubject;
    });

    // Return filtered results or fallback to recent uploads
    const result =
      filtered.length > 0
        ? filtered.slice(0, limitCount)
        : allUploads.slice(0, limitCount);

    console.log(`✅ Personalized uploads: ${result.length}`);
    return result;
  } catch (error) {
    console.error("Error getting personalized uploads:", error);
    // Fallback to all uploads
    return await getAllUploads(limitCount);
  }
};

export const updateUpload = async (uploadId, updateData) => {
  try {
    const uploadRef = doc(db, "uploads", uploadId);
    await updateDoc(uploadRef, {
      ...updateData,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating upload:", error);
    throw error;
  }
};

// Delete upload
export const deleteUpload = async (uploadId, storagePath) => {
  try {
    // Delete from Supabase Storage first
    const { error: deleteError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([storagePath]);

    if (deleteError) {
      console.warn("Error deleting from Supabase:", deleteError);
    }

    // Delete metadata from Firebase Firestore
    await deleteDoc(doc(db, "uploads", uploadId));

    return { success: true };
  } catch (error) {
    console.error("Error deleting upload:", error);
    throw error;
  }
};

export const grantAccess = async (fileId, userId) => {
  try {
    const fileRef = doc(db, "uploads", fileId);
    await updateDoc(fileRef, {
      allowedUsers: arrayUnion(userId)
    });
    return { success: true };
  } catch (error) {
    console.error("Error granting access:", error);
    throw error;
  }
};

// Revoke access from a user
export const revokeAccess = async (fileId, userId) => {
  try {
    const fileRef = doc(db, "uploads", fileId);
    await updateDoc(fileRef, {
      allowedUsers: arrayRemove(userId)
    });
    return { success: true };
  } catch (error) {
    console.error("Error revoking access:", error);
    throw error;
  }
};

// Check if a user has access to a file
export const checkAccess = (file, userId) => {
  // 1. If public, everyone has access
  if (file.isPublic) return true;
  
  // 2. If owner, has access
  if (file.uploadedBy === userId) return true;
  
  // 3. If in allowed list, has access
  if (file.allowedUsers && file.allowedUsers.includes(userId)) return true;
  
  return false;
};
