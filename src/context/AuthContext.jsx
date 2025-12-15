// src/context/AuthContext.jsx
import React, { createContext, useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { checkBanStatus } from "../services/adminService"; // Import this

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    console.log("Setting up auth state listener...");
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // SECURITY CHECK: Is this user banned?
        const isBanned = await checkBanStatus(user.email);
        
        if (isBanned) {
          console.warn("🚫 Banned user attempted login:", user.email);
          await signOut(auth);
          alert("Your account has been suspended by the administrator.");
          setCurrentUser(null);
        } else {
          console.log("Logged in as", user.email);
          setCurrentUser(user);
        }
      } else {
        console.log("Not logged in");
        setCurrentUser(null);
      }
      
      setLoading(false);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Show loading until auth is ready
  if (!authReady || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg overflow-hidden">
             <img src="/fvcn.png" alt="Loading..." className="w-full h-full object-contain p-2" />
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600 font-medium">Loading Study Vault...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ currentUser, authReady, loading }}>
      {children}
    </AuthContext.Provider>
  );
};