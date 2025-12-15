// src/services/teacherService.js
import { collection, query, where, getDocs, doc, getDoc, orderBy } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Get all teachers with visible profiles
 */
export const getAllTeachers = async () => {
  try {
    const teachersRef = collection(db, "users");
    const q = query(
      teachersRef,
      where("role", "==", "teacher"),
      where("profileVisible", "==", true),
      orderBy("fullName", "asc")
    );

    const querySnapshot = await getDocs(q);
    const teachers = [];

    querySnapshot.forEach((doc) => {
      teachers.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    console.log(`Found ${teachers.length} teachers`);
    return teachers;
  } catch (error) {
    console.error("Error getting teachers:", error);
    throw error;
  }
};

/**
 * Get teacher by ID
 */
export const getTeacherById = async (teacherId) => {
  try {
    const teacherRef = doc(db, "users", teacherId);
    const teacherSnap = await getDoc(teacherRef);

    if (teacherSnap.exists() && teacherSnap.data().role === "teacher") {
      return {
        id: teacherSnap.id,
        ...teacherSnap.data(),
      };
    }

    return null;
  } catch (error) {
    console.error("Error getting teacher:", error);
    throw error;
  }
};

/**
 * Get uploads by a specific teacher
 */
export const getTeacherUploads = async (teacherId) => {
  try {
    const uploadsRef = collection(db, "uploads");
    const q = query(
      uploadsRef,
      where("uploadedBy", "==", teacherId),
      where("uploaderRole", "==", "teacher"),
      orderBy("uploadedAt", "desc")
    );

    const querySnapshot = await getDocs(q);
    const uploads = [];

    querySnapshot.forEach((doc) => {
      uploads.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return uploads;
  } catch (error) {
    console.error("Error getting teacher uploads:", error);
    return [];
  }
};

/**
 * Search teachers by name, subject, or institution
 */
export const searchTeachers = async (searchQuery) => {
  try {
    const allTeachers = await getAllTeachers();
    
    if (!searchQuery.trim()) {
      return allTeachers;
    }

    const query = searchQuery.toLowerCase();
    return allTeachers.filter(teacher => 
      teacher.fullName?.toLowerCase().includes(query) ||
      teacher.teachingSubjects?.toLowerCase().includes(query) ||
      teacher.institution?.toLowerCase().includes(query) ||
      teacher.expertise?.some(subject => subject.toLowerCase().includes(query))
    );
  } catch (error) {
    console.error("Error searching teachers:", error);
    return [];
  }
};
