import React, { useState, useEffect } from "react";
import { getAllUploads, getPersonalizedUploads } from "../../services/uploadService";
import { getUserProfile } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";
import PreviewModal from "../../components/ui/PreviewModal";

import { checkAccess } from "../../services/uploadService";
import { createAccessRequest } from "../../services/notificationService";

export default function Browse() {
  const [uploads, setUploads] = useState([]);
  const [filteredUploads, setFilteredUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("personalized");
  const [userProfile, setUserProfile] = useState(null);
  
  // NEW: Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBoard, setSelectedBoard] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedExamType, setSelectedExamType] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    file: null,
    url: '',
    fileName: ''
  });
  
  const { currentUser } = useAuth();

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      if (currentUser) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          setUserProfile(profile);
          
          let data;
          if (filter === "personalized" && profile) {
            data = await getPersonalizedUploads(profile);
          } else {
            data = await getAllUploads();
          }
          
          setUploads(data);
          setFilteredUploads(data); // Initialize filtered uploads
        } catch (error) {
          console.error("Error fetching data:", error);
          const allData = await getAllUploads();
          setUploads(allData);
          setFilteredUploads(allData);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [currentUser, filter]);

  // Apply search and filters whenever they change
  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedBoard, selectedGrade, selectedSubject, selectedExamType, uploads]);

  const applyFilters = () => {
    let filtered = [...uploads];

    // Search filter (title, description, subject, tags)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(upload => 
        upload.title?.toLowerCase().includes(query) ||
        upload.description?.toLowerCase().includes(query) ||
        upload.subject?.toLowerCase().includes(query) ||
        upload.tags?.some(tag => tag.toLowerCase().includes(query)) ||
        upload.uploaderName?.toLowerCase().includes(query)
      );
    }

    // Board filter
    if (selectedBoard) {
      filtered = filtered.filter(upload => upload.board === selectedBoard);
    }

    // Grade level filter
    if (selectedGrade) {
      filtered = filtered.filter(upload => upload.gradeLevel === selectedGrade);
    }

    // Subject filter
    if (selectedSubject) {
      filtered = filtered.filter(upload => upload.subject === selectedSubject);
    }

    // Exam type filter
    if (selectedExamType) {
      filtered = filtered.filter(upload => upload.examType === selectedExamType);
    }

    setFilteredUploads(filtered);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedBoard("");
    setSelectedGrade("");
    setSelectedSubject("");
    setSelectedExamType("");
  };

  const activeFilterCount = [
    selectedBoard,
    selectedGrade,
    selectedSubject,
    selectedExamType
  ].filter(Boolean).length;

  const handlePreview = (upload) => {
    setPreviewModal({
      isOpen: true,
      file: null,
      url: upload.downloadURL,
      fileName: upload.fileName
    });
  };

  const closePreview = () => {
    setPreviewModal({
      isOpen: false,
      file: null,
      url: '',
      fileName: ''
    });
  };

  const handleDownload = (url, fileName) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (timestamp) => {
    if (timestamp?.toDate) {
      return timestamp.toDate().toLocaleDateString();
    }
    return new Date(timestamp).toLocaleDateString();
  };

  // Get unique values for filter dropdowns from actual data
  const getUniqueBoards = () => {
    const boards = uploads.map(u => u.board).filter(Boolean);
    return [...new Set(boards)].sort();
  };

  const getUniqueGrades = () => {
    const grades = uploads.map(u => u.gradeLevel).filter(Boolean);
    return [...new Set(grades)].sort((a, b) => {
      // Custom sort to order classes numerically
      const aNum = parseInt(a.match(/\d+/)?.[0]);
      const bNum = parseInt(b.match(/\d+/)?.[0]);
      if (aNum && bNum) return aNum - bNum;
      return a.localeCompare(b);
    });
  };

  const getUniqueSubjects = () => {
    const subjects = uploads.map(u => u.subject).filter(Boolean);
    return [...new Set(subjects)].sort();
  };

 const handleRequestAccess = async (upload) => {
    if (!currentUser) {
      alert("Please log in to request access.");
      return;
    }
    
    try {
      await createAccessRequest(
        upload.id, 
        upload.fileName, 
        upload.uploadedBy, 
        currentUser.uid, 
        userProfile?.displayName || currentUser.email
      );
      alert("Request sent successfully!");
    } catch (err) {
      alert("Could not send request: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:h-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading study materials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-4">
            Browse Study Materials
          </h1>
          
          {/* Filter Tabs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
            <button
              onClick={() => setFilter("personalized")}
              className={`px-4 sm:px-6 py-3 rounded-xl font-medium transition-colors text-sm sm:text-base ${
                filter === "personalized"
                  ? "bg-cyan-500 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              For You
            </button>
            <button
              onClick={() => setFilter("all")}
              className={`px-4 sm:px-6 py-3 rounded-xl font-medium transition-colors text-sm sm:text-base ${
                filter === "all"
                  ? "bg-cyan-500 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Browse All
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 mb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search by title, subject, tags, or uploader..."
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
              
              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 sm:px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base ${
                  showFilters
                    ? "bg-cyan-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-white text-cyan-600 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Board Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Board of Study
                    </label>
                    <select
                      value={selectedBoard}
                      onChange={(e) => setSelectedBoard(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    >
                      <option value="">All Boards</option>
                      {getUniqueBoards().map(board => (
                        <option key={board} value={board}>{board}</option>
                      ))}
                    </select>
                  </div>

                  {/* Grade Level Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Grade Level
                    </label>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    >
                      <option value="">All Grades</option>
                      {getUniqueGrades().map(grade => (
                        <option key={grade} value={grade}>{grade}</option>
                      ))}
                    </select>
                  </div>

                  {/* Subject Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject
                    </label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    >
                      <option value="">All Subjects</option>
                      {getUniqueSubjects().map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  {/* Exam Type Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Material Type
                    </label>
                    <select
                      value={selectedExamType}
                      onChange={(e) => setSelectedExamType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    >
                      <option value="">All Types</option>
                      <option value="half_yearly">Half Yearly Exam</option>
                      <option value="final">Final Exam</option>
                      <option value="unit_test">Unit Test</option>
                      <option value="assignment">Assignment</option>
                      <option value="notes">Class Notes</option>
                      <option value="practice">Practice Questions</option>
                      <option value="revision">Revision Material</option>
                      <option value="project">Project</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Clear Filters Button */}
                {(searchQuery || activeFilterCount > 0) && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={clearFilters}
                      className="text-sm text-cyan-600 hover:text-cyan-700 font-medium flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Clear all filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-sm sm:text-base text-gray-600">
              {filter === "personalized" 
                ? `Showing ${filteredUploads.length} personalized materials`
                : `Showing ${filteredUploads.length} of ${uploads.length} materials`
              }
            </p>
            
            {/* Active Filters Display */}
            {(searchQuery || activeFilterCount > 0) && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-500">Active filters:</span>
                {searchQuery && (
                  <span className="bg-cyan-100 text-cyan-800 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    Search: "{searchQuery.slice(0, 20)}"
                    <button onClick={() => setSearchQuery("")} className="hover:text-cyan-900">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                {selectedBoard && (
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    {selectedBoard}
                    <button onClick={() => setSelectedBoard("")} className="hover:text-blue-900">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                {selectedGrade && (
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    {selectedGrade}
                    <button onClick={() => setSelectedGrade("")} className="hover:text-purple-900">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                {selectedSubject && (
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    {selectedSubject}
                    <button onClick={() => setSelectedSubject("")} className="hover:text-green-900">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                {selectedExamType && (
                  <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    {selectedExamType.replace('_', ' ')}
                    <button onClick={() => setSelectedExamType("")} className="hover:text-orange-900">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Materials Grid */}
        {filteredUploads.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <svg className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-600 mb-2">
              {searchQuery || activeFilterCount > 0 ? "No materials match your filters" : "No materials found"}
            </h3>
            <p className="text-sm sm:text-base text-gray-500 max-w-md mx-auto mb-4">
              {searchQuery || activeFilterCount > 0 
                ? "Try adjusting your search or filters to find what you're looking for."
                : filter === "personalized" 
                  ? "Try switching to 'Browse All' or be the first to upload materials for your university!"
                  : "No study materials have been uploaded yet. Be the first to share!"
              }
            </p>
            {(searchQuery || activeFilterCount > 0) && (
              <button
                onClick={clearFilters}
                className="btn-primary mx-auto"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {filteredUploads.map((upload) => (
              <div key={upload.id} className="card p-4 sm:p-6 hover:shadow-xl transition-shadow">
                {/* File Type Icon & Uploader Role Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex gap-2">
                    {upload.uploaderRole === 'teacher' && (
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                        👨‍🏫 Teacher
                      </span>
                    )}
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      {upload.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
                  {upload.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {upload.description || "No description provided"}
                </p>

                {/* Meta Info - With New Fields */}
                <div className="space-y-2 mb-4 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subject:</span>
                    <span className="font-medium text-gray-700 truncate ml-2">{upload.subject}</span>
                  </div>
                  {upload.board && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Board:</span>
                      <span className="font-medium text-gray-700 truncate ml-2">{upload.board}</span>
                    </div>
                  )}
                  {upload.gradeLevel && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Grade:</span>
                      <span className="font-medium text-gray-700 truncate ml-2">{upload.gradeLevel}</span>
                    </div>
                  )}
                  {upload.examType && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type:</span>
                      <span className="font-medium text-gray-700 truncate ml-2 capitalize">
                        {upload.examType.replace('_', ' ')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Uploaded:</span>
                    <span className="font-medium text-gray-700 truncate ml-2">{formatDate(upload.uploadedAt)}</span>
                  </div>
                </div>

                {/* Tags */}
                {upload.tags && upload.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1 sm:gap-2">
                      {upload.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {tag}
                        </span>
                      ))}
                      {upload.tags.length > 3 && (
                        <span className="text-xs text-gray-500">+{upload.tags.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions Footer */}
<div className="flex flex-col sm:flex-row items-center gap-3 mt-4">
  
  {/* Main Action Buttons Container - Grows to fill space */}
  <div className="flex flex-1 w-full gap-3">
    {checkAccess(upload, currentUser?.uid) ? (
      // HAS ACCESS: Show Preview & Download
      <>
        <button
          onClick={() => handlePreview(upload)}
          className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-3 rounded-lg hover:shadow-lg transition-all duration-200 font-medium text-sm"
        >
          Preview
        </button>
        <button
          onClick={() => handleDownload(upload.downloadURL, upload.fileName)}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 px-3 rounded-lg hover:shadow-lg transition-all duration-200 font-medium text-sm"
        >
          Download
        </button>
      </>
    ) : (
      // NO ACCESS: Show Request Button
      <button
        onClick={() => handleRequestAccess(upload)}
        className="flex-1 bg-amber-500 text-white py-2 px-3 rounded-lg hover:bg-amber-600 transition-all font-medium text-sm flex items-center justify-center gap-2 shadow-sm"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        Request Access
      </button>
    )}
  </div>

  {/* Icon Buttons Container - Fixed size, stays on right */}
  <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
    <button 
      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
      title="Like"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>
    <button 
      className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
      title="Bookmark"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
      </svg>
    </button>
  </div>
</div>

                {/* File Size */}
                <div className="mt-3 text-xs text-gray-500">
                  Size: {upload.fileSize ? (upload.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'Unknown'}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Preview Modal */}
        <PreviewModal
          isOpen={previewModal.isOpen}
          onClose={closePreview}
          file={previewModal.file}
          url={previewModal.url}
          fileName={previewModal.fileName}
        />
      </div>
    </div>
  );
}
