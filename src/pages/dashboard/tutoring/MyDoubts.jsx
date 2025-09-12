import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import {
  getUserDoubts,
  markDoubtResolved,
} from "../../../services/tutoringService";

export default function MyDoubts() {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolvingId, setResolvingId] = useState(null);

  const { currentUser } = useAuth();

  // Fetch user's doubts
  const fetchUserDoubts = async () => {
    try {
      setError("");
      const userDoubts = await getUserDoubts(currentUser.uid);
      setDoubts(userDoubts);
    } catch (err) {
      console.error("Error fetching user doubts:", err);
      setError(err.message || "Failed to load your doubts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchUserDoubts();
    }
  }, [currentUser]);

  // Handle marking doubt as resolved
  const handleMarkResolved = async (doubtId) => {
    try {
      setResolvingId(doubtId);
      await markDoubtResolved(doubtId);

      // Update local state
      setDoubts((prevDoubts) =>
        prevDoubts.map((doubt) =>
          doubt.id === doubtId ? { ...doubt, status: "closed" } : doubt
        )
      );
    } catch (err) {
      console.error("Error marking doubt as resolved:", err);
      setError(err.message || "Failed to mark doubt as resolved.");
    } finally {
      setResolvingId(null);
    }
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
  const getPreview = (description, maxLength = 120) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your doubts...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            My Doubts
          </h2>
          <p className="text-gray-600">Manage and track your questions</p>
        </div>

        <Link to="/dashboard/tutoring/ask" className="btn-primary">
          Ask New Doubt
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Statistics */}
      {doubts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-cyan-600">
              {doubts.filter((d) => d.status === "open").length}
            </div>
            <div className="text-gray-600">Open Doubts</div>
          </div>
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-green-600">
              {doubts.filter((d) => d.status === "closed").length}
            </div>
            <div className="text-gray-600">Resolved</div>
          </div>
          <div className="card p-6 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {doubts.reduce((sum, d) => sum + (d.answersCount || 0), 0)}
            </div>
            <div className="text-gray-600">Total Answers</div>
          </div>
        </div>
      )}

      {/* Doubts List */}
      {doubts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-gray-400"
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
          <h3 className="text-xl font-medium text-gray-800 mb-2">
            No doubts yet
          </h3>
          <p className="text-gray-600 mb-6">
            You haven't asked any questions yet. Start by asking your first
            doubt!
          </p>
          <Link to="/dashboard/tutoring/ask" className="btn-primary">
            Ask Your First Doubt
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {doubts.map((doubt) => (
            <div key={doubt.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {/* Status and Subject */}
                  <div className="flex items-center space-x-3 mb-3">
                    <span
                      className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                        doubt.status === "open"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {doubt.status === "open" ? "🟢 Open" : "✅ Resolved"}
                    </span>
                    <span className="inline-block px-3 py-1 bg-cyan-100 text-cyan-800 text-sm font-medium rounded-full">
                      {doubt.subject}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {doubt.title}
                  </h3>

                  {/* Description Preview */}
                  <p className="text-gray-600 mb-4">
                    {getPreview(doubt.description)}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>⏰ Asked {formatTime(doubt.timestamp)}</span>
                  <span
                    className={
                      doubt.answersCount > 0 ? "text-green-600 font-medium" : ""
                    }
                  >
                    💬 {doubt.answersCount || 0} answer
                    {doubt.answersCount !== 1 ? "s" : ""}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <Link
                    to={`/dashboard/tutoring/doubt/${doubt.id}`}
                    className="btn-secondary text-sm"
                  >
                    View Details
                  </Link>

                  {doubt.status === "open" && (
                    <button
                      onClick={() => handleMarkResolved(doubt.id)}
                      disabled={resolvingId === doubt.id}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
                    >
                      {resolvingId === doubt.id ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Resolving...
                        </div>
                      ) : (
                        "Mark Resolved"
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
