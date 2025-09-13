import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getDoubts, SUBJECT_OPTIONS } from "../../../services/tutoringService";

export default function ViewDoubts() {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch doubts function
  const fetchDoubts = async (subjectFilter = null) => {
    try {
      setError("");
      const fetchedDoubts = await getDoubts(subjectFilter);
      setDoubts(fetchedDoubts);
    } catch (err) {
      console.error("Error fetching doubts:", err);
      setError(err.message || "Failed to load doubts. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchDoubts();
  }, []);

  // Handle subject filter change
  const handleSubjectChange = async (subject) => {
    setSelectedSubject(subject);
    setRefreshing(true);
    const filterValue = subject === "All" ? null : subject;
    await fetchDoubts(filterValue);
  };

  // Refresh doubts
  const handleRefresh = () => {
    setRefreshing(true);
    const filterValue = selectedSubject === "All" ? null : selectedSubject;
    fetchDoubts(filterValue);
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp) return "Just now";

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  };

  // Get preview text
  const getPreview = (description, maxLength = 150) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  if (loading) {
    return (
      <div className="text-center py-8 sm:py-12">
        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading doubts...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
        <div className="mb-4 sm:mb-0">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">
            Browse Doubts
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Help fellow students by answering their questions
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          {/* Subject Filter */}
          <select
            value={selectedSubject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm sm:text-base bg-white"
            disabled={refreshing}
          >
            <option value="All">All Subjects</option>
            {SUBJECT_OPTIONS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center justify-center px-3 sm:px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50 text-sm sm:text-base min-h-[40px] sm:min-h-[44px]"
          >
            {refreshing ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
            ) : (
              <>
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 sm:mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span className="hidden sm:inline">Refresh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 sm:mb-6 text-sm sm:text-base">
          {error}
        </div>
      )}

      {/* Doubts List */}
      {doubts.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-medium text-gray-800 mb-2">
            No doubts found
          </h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
            {selectedSubject === "All"
              ? "Be the first to ask a question!"
              : `No doubts found for ${selectedSubject}. Try a different subject or ask the first question!`}
          </p>
          <Link to="/dashboard/tutoring/ask" className="btn-primary text-sm sm:text-base px-6 py-3">
            Ask First Doubt
          </Link>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {doubts.map((doubt) => (
            <div
              key={doubt.id}
              className="card p-4 sm:p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div className="flex-1 min-w-0">
                  {/* Subject Badge */}
                  <span className="inline-block px-2 sm:px-3 py-1 bg-cyan-100 text-cyan-800 text-xs sm:text-sm font-medium rounded-full mb-2 sm:mb-3">
                    {doubt.subject}
                  </span>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                    {doubt.title}
                  </h3>

                  {/* Description Preview */}
                  <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4 line-clamp-3">
                    {getPreview(doubt.description)}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-3 sm:pt-4 border-t border-gray-100 space-y-3 sm:space-y-0">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:gap-4 text-xs sm:text-sm text-gray-500">
                  <span className="flex items-center whitespace-nowrap">👤 {doubt.askerName}</span>
                  <span className="flex items-center truncate max-w-[150px] sm:max-w-none">🏫 {doubt.askerInstitution}</span>
                  <span className="flex items-center whitespace-nowrap">⏰ {formatTime(doubt.timestamp)}</span>
                  {doubt.answersCount > 0 && (
                    <span className="text-green-600 font-medium flex items-center whitespace-nowrap">
                      💬 {doubt.answersCount} answer
                      {doubt.answersCount !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <Link
                  to={`/dashboard/tutoring/doubt/${doubt.id}`}
                  className="btn-primary text-xs sm:text-sm w-full sm:w-auto text-center min-h-[36px] sm:min-h-[40px] flex items-center justify-center"
                >
                  View & Answer
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load More - Future enhancement */}
      {doubts.length >= 20 && (
        <div className="text-center mt-6 sm:mt-8">
          <button className="btn-secondary text-sm sm:text-base px-6 py-3">Load More Doubts</button>
        </div>
      )}
    </div>
  );
}
