// src/services/supabase.js
import { createClient } from '@supabase/supabase-js';
import { auth } from './firebase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // Disable Supabase Auth since we're using Firebase
    autoRefreshToken: false,
    persistSession: false
  }
});

// Function to get Firebase user token for Supabase requests
export const getFirebaseToken = async () => {
  const user = auth.currentUser;
  if (user) {
    try {
      return await user.getIdToken();
    } catch (error) {
      console.error('Error getting Firebase token:', error);
      return null;
    }
  }
  return null;
};

export default supabase;
