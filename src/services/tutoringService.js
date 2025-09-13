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
import { db, auth } from './firebase'; // ← Add auth here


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
// Replace your createAnswer function with this:
// Replace your entire createAnswer function with this:
export const createAnswer = async (answerData) => {
  try {
    console.log('Creating answer with data:', answerData);
    
    // Step 1: Create ONLY the answer document first
    const answerDoc = {
      doubtId: answerData.doubtId,
      answeredBy: answerData.answeredBy,
      answererName: answerData.answererName || '',
      answererInstitution: answerData.answererInstitution || '',
      answer: answerData.answer,
      timestamp: serverTimestamp(),
      helpful: 0
    };
    
    const docRef = await addDoc(collection(db, 'answers'), answerDoc);
    console.log('Answer created successfully with ID:', docRef.id);
    
    // Step 2: Try to update doubt (if this fails, answer still exists)
    try {
      const doubtRef = doc(db, 'doubts', answerData.doubtId);
      await updateDoc(doubtRef, {
        answersCount: increment(1),
        lastActivity: serverTimestamp()
      });
      console.log('Doubt updated successfully');
    } catch (updateError) {
      console.warn('Failed to update doubt count, but answer was created:', updateError);
      // Don't throw here - the answer was created successfully
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating answer:', error);
    throw error;
  }
};



// Get answers for a specific doubt
export const getAnswersByDoubtId = async (doubtId) => {
  try {
    console.log('🔍 DEBUG: Starting getAnswersByDoubtId with doubtId:', doubtId);
    console.log('🔍 DEBUG: doubtId type:', typeof doubtId);
    
    // First, try to get ALL answers to see if there are any
    const allAnswersQuery = query(collection(db, 'answers'));
    const allAnswersSnapshot = await getDocs(allAnswersQuery);
    
    console.log('🔍 DEBUG: Total answers in collection:', allAnswersSnapshot.size);
    
    if (allAnswersSnapshot.size > 0) {
      console.log('🔍 DEBUG: Sample answer document:', allAnswersSnapshot.docs[0].data());
    }
    
    // Now try the specific query
    const q = query(
      collection(db, 'answers'),
      where('doubtId', '==', doubtId),
      orderBy('timestamp', 'asc')
    );
    
    console.log('🔍 DEBUG: Executing query for specific doubtId...');
    const querySnapshot = await getDocs(q);
    const answers = [];
    
    console.log('🔍 DEBUG: Query returned:', querySnapshot.size, 'documents');
    
    querySnapshot.forEach((doc) => {
      console.log('🔍 DEBUG: Answer document:', doc.id, doc.data());
      answers.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log('🔍 DEBUG: Final answers array:', answers);
    return answers;
  } catch (error) {
    console.error('🔍 DEBUG: Error in getAnswersByDoubtId:', error);
    console.error('🔍 DEBUG: Error code:', error.code);
    console.error('🔍 DEBUG: Error message:', error.message);
    
    // If there's an index error, try without orderBy
    if (error.code === 'failed-precondition' && error.message.includes('index')) {
      console.log('🔍 DEBUG: Trying query without orderBy...');
      try {
        const simpleQuery = query(
          collection(db, 'answers'),
          where('doubtId', '==', doubtId)
        );
        
        const simpleSnapshot = await getDocs(simpleQuery);
        const answers = [];
        
        simpleSnapshot.forEach((doc) => {
          answers.push({
            id: doc.id,
            ...doc.data()
          });
        });
        
        console.log('🔍 DEBUG: Simple query returned:', answers.length, 'answers');
        return answers;
      } catch (simpleError) {
        console.error('🔍 DEBUG: Simple query also failed:', simpleError);
        return [];
      }
    }
    
    return [];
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
