import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db } from './firebase';

// Handle Firestore errors, especially missing indexes
const handleFirestoreError = (error, operation) => {
  if (error.code === 'failed-precondition' && error.message.includes('index')) {
    console.error(`❌ Missing Firestore index for ${operation}:`, error.message);
    throw new Error(`Database indexes are still building. Please wait a few minutes and try again.`);
  }
  throw error;
};

// ============ DOUBTS OPERATIONS ============

// Create a new doubt
export const createDoubt = async (doubtData) => {
  try {
    const docRef = await addDoc(collection(db, 'doubts'), {
      ...doubtData,
      timestamp: serverTimestamp(),
      lastActivity: serverTimestamp(),
      status: 'open',
      answersCount: 0
    });
    
    console.log('Doubt created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating doubt:', error);
    handleFirestoreError(error, 'createDoubt');
  }
};

// Get all doubts (with optional subject filter)
export const getDoubts = async (subjectFilter = null, limitCount = 20) => {
  try {
    let q;
    
    if (subjectFilter && subjectFilter !== 'All') {
      q = query(
        collection(db, 'doubts'),
        where('subject', '==', subjectFilter),
        where('status', '==', 'open'),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
    } else {
      q = query(
        collection(db, 'doubts'),
        where('status', '==', 'open'),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
    }
    
    const querySnapshot = await getDocs(q);
    const doubts = [];
    
    querySnapshot.forEach((doc) => {
      doubts.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return doubts;
  } catch (error) {
    console.error('Error fetching doubts:', error);
    handleFirestoreError(error, 'getDoubts');
  }
};

// Get a single doubt by ID
export const getDoubtById = async (doubtId) => {
  try {
    const docRef = doc(db, 'doubts', doubtId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      throw new Error('Doubt not found');
    }
  } catch (error) {
    console.error('Error fetching doubt:', error);
    handleFirestoreError(error, 'getDoubtById');
  }
};

// Get user's own doubts
export const getUserDoubts = async (userId) => {
  try {
    const q = query(
      collection(db, 'doubts'),
      where('askedBy', '==', userId),
      orderBy('timestamp', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const doubts = [];
    
    querySnapshot.forEach((doc) => {
      doubts.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return doubts;
  } catch (error) {
    console.error('Error fetching user doubts:', error);
    handleFirestoreError(error, 'getUserDoubts');
  }
};

// Mark doubt as resolved
export const markDoubtResolved = async (doubtId) => {
  try {
    const docRef = doc(db, 'doubts', doubtId);
    await updateDoc(docRef, {
      status: 'closed',
      lastActivity: serverTimestamp()
    });
    
    console.log('Doubt marked as resolved');
  } catch (error) {
    console.error('Error marking doubt as resolved:', error);
    handleFirestoreError(error, 'markDoubtResolved');
  }
};

// ============ ANSWERS OPERATIONS ============

// Create a new answer
export const createAnswer = async (answerData) => {
  try {
    // Add the answer
    const docRef = await addDoc(collection(db, 'answers'), {
      ...answerData,
      timestamp: serverTimestamp(),
      helpful: 0
    });
    
    // Update the doubt's answer count and last activity
    const doubtRef = doc(db, 'doubts', answerData.doubtId);
    await updateDoc(doubtRef, {
      answersCount: increment(1),
      lastActivity: serverTimestamp()
    });
    
    console.log('Answer created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating answer:', error);
    handleFirestoreError(error, 'createAnswer');
  }
};

// Get answers for a specific doubt
export const getAnswersByDoubtId = async (doubtId) => {
  try {
    const q = query(
      collection(db, 'answers'),
      where('doubtId', '==', doubtId),
      orderBy('timeStamp', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    const answers = [];
    
    querySnapshot.forEach((doc) => {
      answers.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return answers;
  } catch (error) {
    console.error('Error fetching answers:', error);
    handleFirestoreError(error, 'getAnswersByDoubtId');
  }
};

// ============ UTILITY FUNCTIONS ============

// Generate title from description (first 50 characters)
export const generateTitle = (description) => {
  if (!description) return 'Untitled Doubt';
  
  let title = description.trim();
  if (title.length > 50) {
    title = title.substring(0, 50) + '...';
  }
  
  return title;
};

// Subject options for dropdown
export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Physics', 
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'History',
  'Geography',
  'Economics',
  'Accounting',
  'Other'
];
