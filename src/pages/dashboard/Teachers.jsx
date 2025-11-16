// src/pages/dashboard/Teachers.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllTeachers, searchTeachers } from "../../services/teacherService";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBoard, setSelectedBoard] = useState("");

  useEffect(() => {
    fetchTeachers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedBoard, teachers]);

  const fetchTeachers = async () => {
    try {
      const teachersList = await getAllTeachers();
      setTeachers(teachersList);
      setFilteredTeachers(teachersList);
    } catch (error) {
      console.error("Error fetching teachers:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...teachers];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(teacher =>
        teacher.fullName?.toLowerCase().includes(query) ||
        teacher.teachingSubjects?.toLowerCase().includes(query) ||
        teacher.institution?.toLowerCase().includes(query)
      );
    }

    // Board filter
    if (selectedBoard) {
      filtered = filtered.filter(teacher => teacher.teachingBoard === selectedBoard);
    }

    setFilteredTeachers(filtered);
  };

  const getUniqueBoards = () => {
    const boards = teachers.map(t => t.teachingBoard).filter(Boolean);
    return [...new Set(boards)].sort();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:h-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading teachers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-2">
            Teacher Directory
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Connect with experienced teachers and access their study materials
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search by name, subject, or institution..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm sm:text-base"
              />
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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

            {/* Board Filter */}
            <div className="sm:w-64">
              <select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="">All Boards</option>
                {getUniqueBoards().map(board => (
                  <option key={board} value={board}>{board}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results count */}
          <p className="mt-4 text-sm text-gray-600">
            Showing {filteredTeachers.length} of {teachers.length} teachers
          </p>
        </div>

        {/* Teachers Grid */}
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <svg className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-600 mb-2">
              No teachers found
            </h3>
            <p className="text-sm sm:text-base text-gray-500">
              {searchQuery || selectedBoard
                ? "Try adjusting your search or filters"
                : "No teachers have created profiles yet"
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredTeachers.map((teacher) => (
              <Link
                key={teacher.id}
                to={`/dashboard/teachers/${teacher.id}`}
                className="card p-6 hover:shadow-xl transition-all duration-200"
              >
                {/* Teacher Icon */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-2xl">
                    👨‍🏫
                  </div>
                  <span className="bg-purple-100 text-purple-800 text-xs px-3 py-1 rounded-full font-medium">
                    Teacher
                  </span>
                </div>

                {/* Name & Institution */}
                <h3 className="text-xl font-semibold text-gray-800 mb-1">
                  {teacher.fullName}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {teacher.institution}
                </p>

                {/* Teaching Info */}
                <div className="space-y-2 text-sm mb-4">
                  {teacher.teachingSubjects && (
                    <div>
                      <span className="text-gray-500">Teaches:</span>
                      <p className="text-gray-700 font-medium line-clamp-2">
                        {teacher.teachingSubjects}
                      </p>
                    </div>
                  )}
                  {teacher.teachingBoard && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Board:</span>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {teacher.teachingBoard}
                      </span>
                    </div>
                  )}
                  {teacher.yearsOfExperience > 0 && (
                    <div>
                      <span className="text-gray-500">Experience: </span>
                      <span className="text-gray-700 font-medium">
                        {teacher.yearsOfExperience} years
                      </span>
                    </div>
                  )}
                </div>

                {/* Bio Preview */}
                {teacher.bio && (
                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {teacher.bio}
                  </p>
                )}

                {/* View Profile Button */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-cyan-600 font-medium text-sm flex items-center">
                    View Profile
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
