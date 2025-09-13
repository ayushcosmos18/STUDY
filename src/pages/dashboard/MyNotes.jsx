// src/pages/dashboard/MyNotes.jsx
import React, { useState, useEffect } from "react";
import { getUserUploads } from "../../services/uploadService";
import { useAuth } from "../../hooks/useAuth";

export default function MyNotes() {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchUploads = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        console.log("Fetching uploads for user:", currentUser.uid);
        const userUploads = await getUserUploads(currentUser.uid);
        console.log("User uploads fetched:", userUploads);
        setUploads(userUploads);
        setError(null);
      } catch (err) {
        console.error("Error fetching user uploads:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUploads();
  }, [currentUser]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown date";
    try {
      if (timestamp.toDate) {
        return timestamp.toDate().toLocaleDateString();
      }
      return new Date(timestamp).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your notes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Notes</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-3 sm:mb-4">My Notes</h1>
          <p className="text-sm sm:text-base text-gray-600">
            You have uploaded {uploads.length} file{uploads.length !== 1 ? 's' : ''}
          </p>
        </div>

        {uploads.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <svg className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-600 mb-2">No notes uploaded yet</h3>
            <p className="text-sm sm:text-base text-gray-500 mb-6">Upload your first study material to get started!</p>
            <a href="/dashboard/upload" className="btn-primary">
              Upload Your First Note
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {uploads.map((upload) => (
              <div key={upload.id} className="card p-4 sm:p-6 hover:shadow-xl transition-shadow">
                {/* File Type Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    {upload.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
                  {upload.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {upload.description || "No description provided"}
                </p>

                {/* Meta Info */}
                <div className="space-y-2 mb-4 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subject:</span>
                    <span className="font-medium text-gray-700 truncate ml-2">{upload.subject}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Uploaded:</span>
                    <span className="font-medium text-gray-700 truncate ml-2">{formatDate(upload.uploadedAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Downloads:</span>
                    <span className="font-medium text-gray-700">{upload.downloads || 0}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={() => handleDownload(upload.downloadURL, upload.fileName)}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-200 font-medium text-sm"
                  >
                    Download
                  </button>
                  <button className="p-2 text-red-400 hover:text-red-600 transition-colors self-center sm:self-auto">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* File Size */}
                <div className="mt-3 text-xs text-gray-500">
                  Size: {upload.fileSize ? (upload.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'Unknown'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
