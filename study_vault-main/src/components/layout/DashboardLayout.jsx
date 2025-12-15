// src/components/layout/DashboardLayout.jsx
import React, { useState, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getUserProfile } from "../../services/userService";
import { logoutUser } from "../../services/authService";

export default function DashboardLayout() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAdmin = userProfile?.role === 'admin'

  // Fetch user profile for the header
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

  // Helper to determine active link styling
  const getLinkClass = (path) => {
    // 1. Exact match check
    let isActive = location.pathname === path;

    // 2. Sub-route check (keeps "Tutoring" active when at "/dashboard/tutoring/ask")
    // EXCLUDE "/dashboard" to prevent it from matching everything
    if (!isActive && path !== "/dashboard" && location.pathname.startsWith(`${path}/`)) {
      isActive = true;
    }

    const baseClass = "flex items-center space-x-4 p-4 rounded-2xl transition-colors duration-200";
    return isActive 
      ? `${baseClass} bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-md` 
      : `${baseClass} text-gray-700 hover:bg-gray-100`;
  };

  // Mobile link helper
  const getMobileLinkClass = (path) => {
    let isActive = location.pathname === path;
    if (!isActive && path !== "/dashboard" && location.pathname.startsWith(`${path}/`)) {
      isActive = true;
    }
    
    const baseClass = "flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl transition-colors duration-200";
    return isActive
      ? `${baseClass} bg-gradient-to-r from-cyan-400 to-blue-500 text-white`
      : `${baseClass} text-gray-700 bg-gray-100`;
  };

  // Role display logic
  const getRoleDisplay = () => {
    if (!userProfile) return null;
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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
                 {/* Replace S with Logo Image if available, otherwise keep S */}
                 <img src="/fvcn.png" alt="S" className="w-full h-full object-contain p-1" />
              </div>
              <h1 className="text-xl font-poppins font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-blue-600 hidden sm:block">
                Study Vault
              </h1>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {/* Role Badge (Desktop) */}
              {!loading && roleDisplay && (
                <div className="hidden md:flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleDisplay.color} flex items-center gap-1`}>
                    <span>{roleDisplay.icon}</span>
                    <span>{roleDisplay.label}</span>
                  </span>
                  <span className="text-gray-700 font-medium text-sm">
                    {userProfile.fullName || userProfile.displayName}
                  </span>
                </div>
              )}

              {/* Profile Link */}
              <Link
                to="/dashboard/profile"
                className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-cyan-400 transition-all duration-200"
              >
                <img src="/profile.jpeg" alt="Profile" className="w-full h-full object-cover" />
              </Link>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 bg-white border-r border-gray-200 overflow-y-auto">
          <nav className="p-4 space-y-2">
            <Link to="/dashboard" className={getLinkClass("/dashboard")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" /></svg>
              <span className="font-medium">Dashboard</span>
            </Link>
            <Link to="/dashboard/notifications" className={getLinkClass("/dashboard/notifications")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              <span className="font-medium">Notifications</span>
            </Link>
            <Link to="/dashboard/upload" className={getLinkClass("/dashboard/upload")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <span className="font-medium">Upload Files</span>
            </Link>
            <Link to="/dashboard/browse" className={getLinkClass("/dashboard/browse")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <span className="font-medium">Browse</span>
            </Link>
            <Link to="/dashboard/teachers" className={getLinkClass("/dashboard/teachers")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              <span className="font-medium">Teacher Directory</span>
            </Link>
            <Link to="/dashboard/my-notes" className={getLinkClass("/dashboard/my-notes")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <span className="font-medium">My Notes</span>
            </Link>
            <Link to="/dashboard/bookmarks" className={getLinkClass("/dashboard/bookmarks")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              <span className="font-medium">Bookmarks</span>
            </Link>
            <Link to="/dashboard/tutoring" className={getLinkClass("/dashboard/tutoring")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              <span className="font-medium">Tutoring</span>
            </Link>
            {/* ADD THIS AT THE BOTTOM OF THE SIDEBAR NAV */}
          {isAdmin && (
            <Link to="/dashboard/admin" className={getLinkClass("/dashboard/admin")}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              <span className="font-medium text-red-600">Admin Panel</span>
            </Link>
          )}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-slate-50">
          {/* Mobile Navigation Bar */}
          <div className="lg:hidden bg-white border-b border-gray-200 sticky top-0 z-40">
            <div className="flex overflow-x-auto px-4 py-3 space-x-3 no-scrollbar">
              <Link to="/dashboard" className={getMobileLinkClass("/dashboard")}>
                <span className="text-sm font-medium">Dashboard</span>
              </Link>
              <Link to="/dashboard/notifications" className={getMobileLinkClass("/dashboard/notifications")}>
                <span className="text-sm whitespace-nowrap">Notifications</span>
              </Link>
              <Link to="/dashboard/upload" className={getMobileLinkClass("/dashboard/upload")}>
                <span className="text-sm whitespace-nowrap">Upload</span>
              </Link>
              <Link to="/dashboard/browse" className={getMobileLinkClass("/dashboard/browse")}>
                <span className="text-sm">Browse</span>
              </Link>
              <Link to="/dashboard/teachers" className={getMobileLinkClass("/dashboard/teachers")}>
                <span className="text-sm whitespace-nowrap">Teachers</span>
              </Link>
              <Link to="/dashboard/tutoring" className={getMobileLinkClass("/dashboard/tutoring")}>
                <span className="text-sm">Tutoring</span>
              </Link>
              <Link to="/dashboard/my-notes" className={getMobileLinkClass("/dashboard/my-notes")}>
                <span className="text-sm whitespace-nowrap">My Notes</span>
              </Link>
              {/* ADD THIS TO MOBILE NAV TOO */}
           {isAdmin && (
             <Link to="/dashboard/admin" className={getMobileLinkClass("/dashboard/admin")}>
               <span className="text-sm text-red-600 font-bold">Admin</span>
             </Link>
           )}
            </div>
          </div>

          {/* Render specific page content here */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}