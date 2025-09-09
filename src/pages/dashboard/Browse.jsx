import React, { useState, useEffect } from "react";
import { getAllUploads, getPersonalizedUploads } from "../../services/uploadService";
import { getUserProfile } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";
import PreviewModal from "../../components/ui/PreviewModal";

export default function Browse() {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("personalized"); // "personalized" or "all"
  const [userProfile, setUserProfile] = useState(null);
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    file: null,
    url: '',
    fileName: ''
  });
  
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      if (currentUser) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          setUserProfile(profile);
          
          if (filter === "personalized" && profile) {
            const personalizedData = await getPersonalizedUploads(profile);
            setUploads(personalizedData);
          } else {
            const allData = await getAllUploads();
            setUploads(allData);
          }
        } catch (error) {
          console.error("Error fetching data:", error);
          // Fallback to all uploads
          const allData = await getAllUploads();
          setUploads(allData);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [currentUser, filter]);

  const handlePreview = (upload) => {
    setPreviewModal({
      isOpen: true,
      file: null, // No file object for downloaded items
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading study materials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-poppins font-bold text-gray-800 mb-4">
            Browse Study Materials
          </h1>
          
          {/* Filter Tabs */}
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter("personalized")}
              className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                filter === "personalized"
                  ? "bg-cyan-500 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              For You
            </button>
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                filter === "all"
                  ? "bg-cyan-500 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Browse All
            </button>
          </div>
          
          {/* Filter Description */}
          <p className="text-gray-600 mt-4">
            {filter === "personalized" 
              ? `Showing materials from ${userProfile?.institution} for ${userProfile?.academicYear} students`
              : "Showing all available study materials from the community"
            }
          </p>
        </div>

        {/* Materials Grid */}
        {uploads.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No materials found</h3>
            <p className="text-gray-500">
              {filter === "personalized" 
                ? "Try switching to 'Browse All' or be the first to upload materials for your university!"
                : "No study materials have been uploaded yet. Be the first to share!"
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {uploads.map((upload) => (
              <div key={upload.id} className="card p-6 hover:shadow-xl transition-shadow">
                {/* File Type Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    {upload.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
                  {upload.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {upload.description || "No description provided"}
                </p>

                {/* Meta Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subject:</span>
                    <span className="font-medium text-gray-700">{upload.subject}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">University:</span>
                    <span className="font-medium text-gray-700">{upload.university}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Year:</span>
                    <span className="font-medium text-gray-700">{upload.academicYear}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Uploaded:</span>
                    <span className="font-medium text-gray-700">{formatDate(upload.uploadedAt)}</span>
                  </div>
                </div>

                {/* Tags */}
                {upload.tags && upload.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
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

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => handlePreview(upload)}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-200 font-medium text-sm"
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => handleDownload(upload.downloadURL, upload.fileName)}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-200 font-medium text-sm"
                  >
                    Download
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                  <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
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
