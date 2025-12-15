// src/pages/dashboard/MyNotes.jsx
import React, { useState, useEffect } from "react";
import { getUserUploads, deleteUpload, updateUpload } from "../../services/uploadService";
import { useAuth } from "../../hooks/useAuth";
import EditUploadModal from "../../components/ui/EditUploadModal";
import AccessManagerModal from "../../components/ui/AccessManagerModal"; // Import the new modal

export default function MyNotes() {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUpload, setEditingUpload] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // State for Access Manager Modal (NEW)
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [selectedFileForAccess, setSelectedFileForAccess] = useState(null);
  
  const { currentUser } = useAuth();

  useEffect(() => {
    fetchUploads();
  }, [currentUser]);

  const fetchUploads = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      const userUploads = await getUserUploads(currentUser.uid);
      setUploads(userUploads);
      setError(null);
    } catch (err) {
      console.error("Error fetching user uploads:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  // --- DELETE HANDLER ---
  const handleDelete = async (upload) => {
    if (!window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) {
      return;
    }

    try {
      // Optimistic update: remove from UI immediately
      setUploads(prev => prev.filter(u => u.id !== upload.id));
      
      await deleteUpload(upload.id, upload.storagePath);
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Failed to delete file. Please try again.");
      // Revert UI if failed
      fetchUploads();
    }
  };

  // --- EDIT HANDLERS ---
  const openEditModal = (upload) => {
    setEditingUpload(upload);
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (uploadId, updatedData) => {
    setActionLoading(true);
    try {
      await updateUpload(uploadId, updatedData);
      
      // Update local state to reflect changes immediately
      setUploads(prev => prev.map(u => 
        u.id === uploadId ? { ...u, ...updatedData } : u
      ));
      
      setIsEditModalOpen(false);
      setEditingUpload(null);
    } catch (err) {
      console.error("Failed to update:", err);
      alert("Failed to update file details.");
    } finally {
      setActionLoading(false);
    }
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
          <button onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-2">My Notes</h1>
            <p className="text-sm sm:text-base text-gray-600">
              You have uploaded {uploads.length} file{uploads.length !== 1 ? 's' : ''}
            </p>
          </div>
          <a href="/dashboard/upload" className="btn-primary text-sm sm:text-base">
            + Upload New
          </a>
        </div>

        {uploads.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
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
              <div key={upload.id} className="card p-4 sm:p-6 hover:shadow-xl transition-shadow flex flex-col h-full">
                {/* File Type Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${upload.isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {upload.isPublic ? 'Public' : 'Private'}
                    </span>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                      {upload.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 line-clamp-1" title={upload.title}>
                    {upload.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {upload.description || "No description provided"}
                  </p>

                  <div className="space-y-2 mb-4 text-xs sm:text-sm text-gray-500">
                    <div className="flex justify-between border-b border-gray-100 pb-1">
                      <span>Subject:</span>
                      <span className="font-medium text-gray-700 truncate ml-2 max-w-[50%]">{upload.subject}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-100 pb-1">
                      <span>Uploaded:</span>
                      <span className="font-medium text-gray-700">{formatDate(upload.uploadedAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Downloads:</span>
                      <span className="font-medium text-gray-700">{upload.downloads || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleDownload(upload.downloadURL, upload.fileName)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center justify-center"
                    title="Download"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Save
                  </button>
                  
                  {/* NEW: Manage Access Button (Only for private files) */}
                  {!upload.isPublic && (
                    <button
                      onClick={() => {
                        setSelectedFileForAccess(upload);
                        setAccessModalOpen(true);
                      }}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Manage Access"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </button>
                  )}

                  {/* Edit Button */}
                  <button 
                    onClick={() => openEditModal(upload)}
                    className="p-2 text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors"
                    title="Edit Details"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button 
                    onClick={() => handleDelete(upload)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete File"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <EditUploadModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingUpload(null);
        }}
        upload={editingUpload}
        onSave={handleUpdate}
        loading={actionLoading}
      />

      {/* Access Manager Modal */}
      <AccessManagerModal 
        isOpen={accessModalOpen}
        onClose={() => setAccessModalOpen(false)}
        file={selectedFileForAccess}
      />
    </div>
  );
}