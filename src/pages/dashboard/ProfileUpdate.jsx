import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  updateUserProfile,
  getUserProfile,
  logoutUser,
} from "../../services/authService";
import { useNavigate } from "react-router-dom";

const academicYears = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "5th Year",
  "Graduate",
  "Post Graduate",
  "PhD",
];

export default function ProfileUpdate() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileData, setProfileData] = useState({
    displayName: "",
    email: "",
    institution: "",
    studentType: "",
    academicYear: "",
    schoolClass: "",
    subjectInterests: "",
    photoURL: "",
  });

  useEffect(() => {
    const loadUserProfile = async () => {
      if (currentUser) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          if (profile) {
            setProfileData({
              displayName: profile.displayName || currentUser.displayName || "",
              email: currentUser.email || "",
              institution: profile.institution || "",
              studentType: profile.studentType || "",
              academicYear: profile.academicYear || "",
              schoolClass: profile.schoolClass || "",
              subjectInterests: profile.subjectInterests || "",
              photoURL: profile.photoURL || currentUser.photoURL || "",
            });
          } else {
            setProfileData((prev) => ({
              ...prev,
              displayName: currentUser.displayName || "",
              email: currentUser.email || "",
              photoURL: currentUser.photoURL || "",
            }));
          }
        } catch (err) {
          console.error("Error loading profile:", err);
          setError("Failed to load profile data");
        }
      }
    };

    loadUserProfile();
  }, [currentUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await updateUserProfile(profileData);
      setSuccess("Profile updated successfully!");

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Profile update error:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 sm:py-6">
            <div className="flex items-center space-x-3 sm:space-x-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl sm:rounded-3xl flex items-center justify-center">
                <span className="text-white font-bold text-lg sm:text-xl">
                  S
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-poppins font-bold text-gradient">
                Study Vault
              </h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-6">
              {/* Search - Hidden on mobile, shown on tablet+ */}
              {/* <div className="relative hidden md:block">
                <input
                  type="text"
                  placeholder="Search resources..."
                  className="w-64 lg:w-80 pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200"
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
              </div> */}

              {/* Search icon for mobile */}
              {/* <button className="p-2 text-gray-400 hover:text-gray-600 md:hidden">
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
              </button> */}

              <div className="flex items-center space-x-2 sm:space-x-4">
                <Link
                  to="/dashboard/profile"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden ring-2 ring-cyan-400 ring-offset-2 transition-all duration-200 cursor-pointer"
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
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="font-medium text-sm">Dashboard</span>
            </Link>
            <Link
              to="/dashboard/upload"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="text-sm">Upload</span>
            </Link>
            <Link
              to="/dashboard/browse"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="text-sm">Browse</span>
            </Link>
            <Link
              to="/dashboard/my-notes"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="text-sm">My Notes</span>
            </Link>
            <Link
              to="/dashboard/bookmarks"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="text-sm">Bookmarks</span>
            </Link>
            <Link
              to="/dashboard/tutoring"
              className="flex-shrink-0 flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-700 bg-gray-100"
            >
              <svg
                className="w-4 h-4"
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
              <span className="text-sm">Tutoring</span>
            </Link>
          </div>
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-80 bg-white shadow-sm min-h-screen">
          <nav className="p-6 xl:p-8 space-y-3">
            <Link
              to="/dashboard"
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
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                />
              </svg>
              <span className="text-lg">Dashboard</span>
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

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-12">
          <div className="max-w-6xl mx-auto space-y-8 lg:space-y-12">
            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-poppins font-bold text-gray-800 mb-4">
                Profile Settings
              </h2>
              <p className="text-lg sm:text-xl text-gray-600">
                Update your personal information and academic details
              </p>
            </div>

            {/* Profile Form Card */}
            <div className="bg-white rounded-2xl lg:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10">
              {/* Alert Messages */}
              {error && (
                <div className="mb-6 sm:mb-8 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-red-800">
                        {error}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {success && (
                <div className="mb-6 sm:mb-8 p-4 bg-green-50 border border-green-200 rounded-xl">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-green-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-green-800">
                        {success}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Profile Picture
              {profileData.photoURL && (
                <div className="text-center mb-8 lg:mb-12">
                  <div className="relative inline-block">
                    <img
                      src={profileData.photoURL}
                      alt="Profile"
                      className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full border-4 border-gray-200 shadow-lg"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                      <span className="text-white text-xs sm:text-sm font-medium">Google Photo</span>
                    </div>
                  </div>
                </div>
              )} */}

              <form onSubmit={handleSubmit} className="space-y-8 lg:space-y-12">
                {/* Personal Information Section */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6 lg:mb-8">
                    Personal Information
                  </h3>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="displayName"
                          className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="displayName"
                          id="displayName"
                          required
                          value={profileData.displayName}
                          onChange={handleInputChange}
                          className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200 placeholder-gray-400"
                          placeholder="Enter your full name"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                        >
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          id="email"
                          value={profileData.email}
                          disabled
                          className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Email cannot be changed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Academic Information Section */}
                <div className="border-t border-gray-200 pt-8 lg:pt-12">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6 lg:mb-8">
                    Academic Information
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor="studentType"
                        className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                      >
                        Student Type *
                      </label>
                      <select
                        id="studentType"
                        name="studentType"
                        required
                        value={profileData.studentType}
                        onChange={handleInputChange}
                        className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200"
                      >
                        <option value="">Select student type</option>
                        <option value="college">College Student</option>
                        <option value="school">School Student</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="institution"
                        className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                      >
                        Institution Name *
                      </label>
                      <input
                        type="text"
                        name="institution"
                        id="institution"
                        required
                        value={profileData.institution}
                        onChange={handleInputChange}
                        className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200 placeholder-gray-400"
                        placeholder="Type your institution name"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {profileData.studentType === "college" && (
                        <div>
                          <label
                            htmlFor="academicYear"
                            className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                          >
                            Academic Year *
                          </label>
                          <select
                            id="academicYear"
                            name="academicYear"
                            required
                            value={profileData.academicYear}
                            onChange={handleInputChange}
                            className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200"
                          >
                            <option value="">Select academic year</option>
                            {academicYears.map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {profileData.studentType === "school" && (
                        <div>
                          <label
                            htmlFor="schoolClass"
                            className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                          >
                            Class *
                          </label>
                          <select
                            id="schoolClass"
                            name="schoolClass"
                            required
                            value={profileData.schoolClass}
                            onChange={handleInputChange}
                            className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200"
                          >
                            <option value="">Select class</option>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(
                              (classNum) => (
                                <option
                                  key={classNum}
                                  value={`Class ${classNum}`}
                                >
                                  Class {classNum}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="subjectInterests"
                        className="block text-sm sm:text-base font-medium text-gray-700 mb-2"
                      >
                        Subject Interests
                      </label>
                      <textarea
                        id="subjectInterests"
                        name="subjectInterests"
                        rows={4}
                        value={profileData.subjectInterests}
                        onChange={handleInputChange}
                        className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 transition-all duration-200 placeholder-gray-400 resize-none"
                        placeholder="Enter your subject interests (e.g., Mathematics, Physics, Computer Science)"
                      />
                      <p className="mt-2 text-sm text-gray-600">
                        Help others find relevant content by listing your
                        academic interests
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="border-t border-gray-200 pt-8 lg:pt-12">
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 sm:flex-none bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white py-3 px-8 rounded-xl font-semibold text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-cyan-100 shadow-lg"
                    >
                      {loading ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          <span>Updating Profile...</span>
                        </div>
                      ) : (
                        "Update Profile"
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate("/dashboard")}
                      className="flex-1 sm:flex-none border-2 border-gray-300 text-gray-700 py-3 px-8 rounded-xl font-semibold text-sm sm:text-base hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
