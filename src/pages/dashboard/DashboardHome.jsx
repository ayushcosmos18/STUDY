// src/pages/dashboard/DashboardHome.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { logoutUser } from "../../services/authService";
import { getUserProfile } from "../../services/userService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function DashboardHome() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Get role icon and label
  const getRoleDisplay = () => {
    if (!userProfile) return { icon: "👤", label: "User", color: "bg-gray-100 text-gray-800" };
    
    switch (userProfile.role) {
      case "teacher":
        return { icon: "👨‍🏫", label: "Teacher", color: "bg-purple-100 text-purple-800" };
      case "school_student":
        return { icon: "🎒", label: "Student", color: "bg-blue-100 text-blue-800" };
      case "college_student":
        return { icon: "🎓", label: "Student", color: "bg-cyan-100 text-cyan-800" };
      default:
        return { icon: "👤", label: "User", color: "bg-gray-100 text-gray-800" };
    }
  };

  const roleDisplay = getRoleDisplay();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 sm:py-6">
            <div className="flex items-center space-x-3 sm:space-x-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl sm:rounded-3xl flex items-center justify-center">
                <span className="text-white font-bold text-lg sm:text-xl">S</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-poppins font-bold text-gradient">
                Study Vault
              </h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-6">
              {/* User Info with Role Badge */}
              <div className="flex items-center space-x-2 sm:space-x-4">
                {!loading && userProfile && (
                  <div className="hidden sm:flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleDisplay.color} flex items-center gap-1`}>
                      <span>{roleDisplay.icon}</span>
                      <span>{roleDisplay.label}</span>
                    </span>
                    <span className="text-gray-700 font-medium">
                      {userProfile.fullName || userProfile.displayName}
                    </span>
                  </div>
                )}
                
                <Link
                  to="/dashboard/profile"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden hover:ring-2 hover:ring-cyan-400 hover:ring-offset-2 transition-all duration-200 cursor-pointer"
                  title="Profile Settings"
                >
                  <img 
                    src="/profile.jpeg" 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm sm:text-base text-red-600 hover:text-red-700 font-medium px-2 py-1 sm:px-4 sm:py-2 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <span className="hidden sm:inline">Logout</span>
                  <span className="sm:hidden">Exit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        {/* Mobile Navigation Menu */}
        <div className="lg:hidden bg-white border-b border-gray-200">
          <div className="flex overflow-x-auto px-4 py-3 space-x-3">
            <Link
              to="/dashboard"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
              <span className="font-medium text-sm">Dashboard</span>
            </Link>
            <Link to="/dashboard/upload" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-sm">Upload</span>
            </Link>
            <Link to="/dashboard/browse" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-sm">Browse</span>
            </Link>
            <Link to="/dashboard/teachers" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <span className="text-sm">👨‍🏫</span>
              <span className="text-sm">Teachers</span>
            </Link>
            <Link to="/dashboard/my-notes" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-sm">My Notes</span>
            </Link>
            <Link to="/dashboard/bookmarks" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <span className="text-sm">Bookmarks</span>
            </Link>
            <Link to="/dashboard/tutoring" className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-sm">Tutoring</span>
            </Link>
          </div>
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-80 bg-white shadow-sm min-h-screen">
          <nav className="p-6 xl:p-8 space-y-3">
            <Link
              to="/dashboard"
              className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
              <span className="font-medium text-lg">Dashboard</span>
            </Link>

            <Link
              to="/dashboard/upload"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-lg">Upload Files</span>
            </Link>

            <Link
              to="/dashboard/browse"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-lg">Browse</span>
            </Link>

            {/* NEW: Teacher Directory Link */}
            <Link
              to="/dashboard/teachers"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <span className="text-2xl">👨‍🏫</span>
              <span className="text-lg">Teacher Directory</span>
            </Link>

            <Link
              to="/dashboard/my-notes"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-lg">My Notes</span>
            </Link>

            <Link
              to="/dashboard/bookmarks"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <span className="text-lg">Bookmarks</span>
            </Link>

            <Link
              to="/dashboard/tutoring"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-lg">Tutoring</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-12">
          <div className="max-w-6xl mx-auto space-y-8 lg:space-y-12">
            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-poppins font-bold text-gray-800 mb-4">
                Welcome back{userProfile ? `, ${userProfile.fullName || userProfile.displayName}` : ''}!
              </h2>
              <p className="text-lg sm:text-xl text-gray-600">
                Here's what's happening with your study resources
              </p>
              
              {/* Role Display for Mobile */}
              {!loading && userProfile && (
                <div className="sm:hidden mt-4">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${roleDisplay.color}`}>
                    <span>{roleDisplay.icon}</span>
                    <span>{roleDisplay.label}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl lg:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10">
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6 lg:mb-8">
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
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

                {/* NEW: Teacher Directory Quick Action */}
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
        </main>
      </div>
    </div>
  );
}
