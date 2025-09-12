// src/pages/dashboard/DashboardHome.jsx
import React from "react";
import { Link } from "react-router-dom"; // Add this import
import { logoutUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";

export default function DashboardHome() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-6">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <h1 className="text-2xl font-poppins font-bold text-gradient">
                Study Vault
              </h1>
            </div>

            <div className="flex items-center space-x-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search resources..."
                  className="w-80 pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200"
                />
                <svg
                  className="w-5 h-5 text-gray-400 absolute left-4 top-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>

              <button className="p-3 text-gray-400 hover:text-gray-600 relative">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-5 5v-5z"
                  />
                </svg>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>

              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                  <span className="text-white text-base font-medium">U</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-base text-red-600 hover:text-red-700 font-medium px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar with proper Links */}
        <aside className="w-80 bg-white shadow-sm min-h-screen">
          <nav className="p-8 space-y-3">
            <Link
              to="/dashboard"
              className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                />
              </svg>
              <span className="font-medium text-lg">Dashboard</span>
            </Link>

            <Link
              to="/dashboard/upload"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="text-lg">Upload Files</span>
            </Link>

            <Link
              to="/dashboard/browse"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span className="text-lg">Browse</span>
            </Link>

            <Link
              to="/dashboard/my-notes"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-lg">My Notes</span>
            </Link>

            <Link
              to="/dashboard/bookmarks"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
              <span className="text-lg">Bookmarks</span>
            </Link>

            <Link
              to="/dashboard/tutoring"
              className="flex items-center space-x-4 p-4 rounded-2xl text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="text-lg">Tutoring</span>
            </Link>
          </nav>
        </aside>

        {/* Rest of your dashboard content */}
        <main className="flex-1 p-12">
          <div className="max-w-6xl mx-auto space-y-12">
            <div>
              <h2 className="text-4xl font-poppins font-bold text-gray-800 mb-4">
                Welcome back! 👋
              </h2>
              <p className="text-xl text-gray-600">
                Here's what's happening with your study resources
              </p>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-3xl shadow-lg p-10">
              <h3 className="text-2xl font-semibold text-gray-800 mb-8">
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Link
                  to="/dashboard/upload"
                  className="flex items-center space-x-4 p-6 border-2 border-dashed border-cyan-300 rounded-2xl hover:border-cyan-400 hover:bg-cyan-50 transition-colors"
                >
                  <div className="w-12 h-12 bg-cyan-100 rounded-2xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-cyan-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <span className="font-medium text-gray-700 text-lg">
                    Upload New File
                  </span>
                </Link>

                <Link
                  to="/dashboard/browse"
                  className="flex items-center space-x-4 p-6 border-2 border-dashed border-blue-300 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-colors"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <span className="font-medium text-gray-700 text-lg">
                    Browse Resources
                  </span>
                </Link>

                <Link
                  to="/dashboard/tutoring"
                  className="flex items-center space-x-4 p-6 border-2 border-dashed border-purple-300 rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-colors"
                >
                  <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>
                  <span className="font-medium text-gray-700 text-lg">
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
