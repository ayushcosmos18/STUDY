import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { getUserProfile } from "../../../services/userService";
import {
  getDoubtById,
  getAnswersByDoubtId,
  createAnswer,
  markDoubtResolved,
} from "../../../services/tutoringService";

export default function DoubtDetails() {
  const { doubtId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [doubt, setDoubt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [resolvingDoubt, setResolvingDoubt] = useState(false);
  const [showAnswerSuccess, setShowAnswerSuccess] = useState(false); // NEW: Success message state

  // Fetch doubt and answers
  const fetchDoubtData = async () => {
    try {
      setError("");

      // Fetch doubt details
      const doubtData = await getDoubtById(doubtId);
      setDoubt(doubtData);

      // Fetch answers - always get fresh data
      const answersData = await getAnswersByDoubtId(doubtId);
      setAnswers(answersData);
      const answersDatas = await getAnswersByDoubtId(doubtId);
      console.log("🔍 Raw answers from Firestore:", answersDatas);
      console.log("🔍 Number of answers fetched:", answersDatas.length);
      console.log("🔍 First answer structure:", answersDatas[0]);
      setAnswers(answersDatas);
    } catch (err) {
      console.error("Error fetching doubt data:", err);
      setError(err.message || "Failed to load doubt details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doubtId) {
      fetchDoubtData();
    }
  }, [doubtId]);

  // Handle answer submission
  const handleAnswerSubmit = async (e) => {
    e.preventDefault();

    if (!answerText.trim()) {
      setError("Please enter your answer.");
      return;
    }

    if (answerText.trim().length < 10) {
      setError(
        "Please provide a more detailed answer (at least 10 characters)."
      );
      return;
    }

    setSubmittingAnswer(true);
    setError("");

    try {
      // Get user profile
      const userProfile = await getUserProfile(currentUser.uid);

      // Prepare answer data
      const answerData = {
        doubtId: doubtId,
        answeredBy: currentUser.uid,
        answererName:
          userProfile.displayName ||
          userProfile.fullName ||
          currentUser.email.split("@")[0],
        answererInstitution: userProfile.institution || "Unknown Institution",
        answer: answerText.trim(),
      };

      // Create the answer
      await createAnswer(answerData);

      // Clear form
      setAnswerText("");

      // Show success message
      setShowAnswerSuccess(true);

      // Hide success message after 4 seconds
      setTimeout(() => {
        setShowAnswerSuccess(false);
      }, 4000);

      // Force refresh the entire page data
      setLoading(true);
      await fetchDoubtData();
      setLoading(false);
    } catch (err) {
      console.error("Error submitting answer:", err);
      setError(err.message || "Failed to submit answer. Please try again.");
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // Handle mark as resolved
  const handleMarkResolved = async () => {
    setResolvingDoubt(true);

    try {
      await markDoubtResolved(doubtId);
      setDoubt((prev) => ({ ...prev, status: "closed" }));
    } catch (err) {
      console.error("Error marking doubt as resolved:", err);
      setError(err.message || "Failed to mark doubt as resolved.");
    } finally {
      setResolvingDoubt(false);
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

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading doubt details...</p>
      </div>
    );
  }

  if (!doubt) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-10 h-10 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L5.268 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-gray-800 mb-2">
          Doubt not found
        </h3>
        <p className="text-gray-600 mb-6">
          The doubt you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/dashboard/tutoring" className="btn-primary">
          Back to Doubts
        </Link>
      </div>
    );
  }

  const isDoubtOwner = currentUser && doubt.askedBy === currentUser.uid;
  const canAnswer = currentUser && !isDoubtOwner && doubt.status === "open";

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Navigation */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Success Message */}
      {showAnswerSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="font-medium">
              Your answer has been submitted successfully! 🎉
            </span>
          </div>
        </div>
      )}

      {/* Doubt Details */}
      <div className="card p-8 mb-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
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

            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              {doubt.title}
            </h1>
          </div>

          {/* Resolve Button - Only for doubt owner */}
          {isDoubtOwner && doubt.status === "open" && (
            <button
              onClick={handleMarkResolved}
              disabled={resolvingDoubt}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
            >
              {resolvingDoubt ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Resolving...
                </div>
              ) : (
                "Mark as Resolved"
              )}
            </button>
          )}
        </div>

        {/* Description */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Description
          </h3>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {doubt.description}
            </p>
          </div>
        </div>

        {/* Doubt Info */}
        <div className="flex items-center space-x-6 text-sm text-gray-500 pt-4 border-t border-gray-100">
          <span>👤 Asked by {doubt.askerName}</span>
          <span>🏫 {doubt.askerInstitution}</span>
          <span>⏰ {formatTime(doubt.timestamp)}</span>
          <span>
            💬 {answers.length} answer{answers.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Answers Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Answers ({answers.length})
        </h2>

        {answers.length === 0 ? (
          <div className="card p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              No answers yet
            </h3>
            <p className="text-gray-600">
              {canAnswer
                ? "Be the first to help by providing an answer!"
                : "No one has answered this question yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {answers.map((answer, index) => (
              <div key={answer.id} className="card p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                    {(answer.answererName || "Anonymous")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="font-medium text-gray-800">
                        {answer.answererName || "Anonymous"}
                      </span>
                      <span className="text-sm text-gray-500">
                        from {answer.answererInstitution || 'Unknown Anonymous'}
                      </span>
                      <span className="text-sm text-gray-400">
                        • {formatTime(answer.timestamp)}
                      </span>
                      {index === 0 && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                          First Answer
                        </span>
                      )}
                    </div>

                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {answer.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Answer Form - Only for non-owners and open doubts */}
      {canAnswer && (
        <div className="card p-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Your Answer
          </h3>

          <form onSubmit={handleAnswerSubmit}>
            <div className="mb-6">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write your answer here. Be detailed and helpful..."
                rows={6}
                className="input-field resize-none"
                disabled={submittingAnswer}
              />
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm text-gray-500">
                  Minimum 10 characters required
                </p>
                <p className="text-sm text-gray-400">
                  {answerText.length} characters
                </p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <h4 className="font-medium text-blue-800 mb-2">
                💡 Tips for great answers:
              </h4>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• Provide step-by-step explanations</li>
                <li>• Include examples when relevant</li>
                <li>• Be clear and easy to understand</li>
                <li>• Double-check your answer for accuracy</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={submittingAnswer || answerText.trim().length < 10}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submittingAnswer ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Submitting Answer...
                </div>
              ) : (
                "Submit Answer"
              )}
            </button>
          </form>
        </div>
      )}

      {/* Message for doubt owner */}
      {isDoubtOwner && doubt.status === "open" && (
        <div className="card p-6 bg-blue-50 border border-blue-200">
          <div className="flex items-center space-x-3">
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
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-medium text-blue-800">This is your question</p>
              <p className="text-blue-700 text-sm">
                You'll receive answers from other students. Mark as resolved
                when you get a helpful answer.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Message for closed doubts */}
      {doubt.status === "closed" && !canAnswer && (
        <div className="card p-6 bg-gray-50 border border-gray-200">
          <div className="flex items-center space-x-3">
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-medium text-gray-800">
                This doubt has been resolved
              </p>
              <p className="text-gray-600 text-sm">
                The question owner has marked this doubt as resolved.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
