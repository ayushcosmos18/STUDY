// src/pages/dashboard/DashboardHome.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getUserProfile } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";

export default function DashboardHome() {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // We still need this to show "Welcome back, [Name]"
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (currentUser) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          setUserProfile(profile);
        } catch (error) {
          console.error("Error fetching user profile:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserProfile();
  }, [currentUser]);

  return (
    // Note: No <header>, no <aside>, just the content div
    <div className="p-4 sm:p-6 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8 lg:space-y-12">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-poppins font-bold text-gray-800 mb-4">
            Welcome back{userProfile ? `, ${userProfile.fullName || userProfile.displayName}` : ''}!
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">
            Here's what's happening with your study resources
          </p>
        </div>

        {/* Quick Actions Grid */}
        <div className="bg-white rounded-2xl lg:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10">
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6 lg:mb-8">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {/* Upload Action */}
            <Link
              to="/dashboard/upload"
              className="flex flex-col items-center space-y-3 p-4 sm:p-6 border-2 border-dashed border-cyan-300 rounded-xl sm:rounded-2xl hover:border-cyan-400 hover:bg-cyan-50 transition-colors text-center"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-cyan-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <span className="font-medium text-gray-700 text-sm sm:text-base lg:text-lg">
                Upload New File
              </span>
            </Link>

            {/* Browse Action */}
            <Link
              to="/dashboard/browse"
              className="flex flex-col items-center space-y-3 p-4 sm:p-6 border-2 border-dashed border-blue-300 rounded-xl sm:rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-colors text-center"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span className="font-medium text-gray-700 text-sm sm:text-base lg:text-lg">
                Browse Resources
              </span>
            </Link>

            {/* Teacher Directory Action */}
            <Link
              to="/dashboard/teachers"
              className="flex flex-col items-center space-y-3 p-4 sm:p-6 border-2 border-dashed border-purple-300 rounded-xl sm:rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-colors text-center"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center text-2xl">
                👨‍🏫
              </div>
              <span className="font-medium text-gray-700 text-sm sm:text-base lg:text-lg">
                Find Teachers
              </span>
            </Link>

            {/* Tutoring Action */}
            <Link
              to="/dashboard/tutoring"
              className="flex flex-col items-center space-y-3 p-4 sm:p-6 border-2 border-dashed border-green-300 rounded-xl sm:rounded-2xl hover:border-green-400 hover:bg-green-50 transition-colors text-center sm:col-span-2 lg:col-span-1"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="font-medium text-gray-700 text-sm sm:text-base lg:text-lg">
                Tutoring
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}