// src/pages/dashboard/TeacherProfile.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getTeacherById, getTeacherUploads } from "../../services/teacherService";
import PreviewModal from "../../components/ui/PreviewModal";

export default function TeacherProfile() {
  const { teacherId } = useParams();
  const [teacher, setTeacher] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    url: '',
    fileName: ''
  });

  useEffect(() => {
    fetchTeacherData();
  }, [teacherId]);

  const fetchTeacherData = async () => {
    try {
      const teacherData = await getTeacherById(teacherId);
      if (teacherData) {
        setTeacher(teacherData);
        const teacherUploads = await getTeacherUploads(teacherId);
        setUploads(teacherUploads);
      }
    } catch (error) {
      console.error("Error fetching teacher data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = (upload) => {
    setPreviewModal({
      isOpen: true,
      url: upload.downloadURL,
      fileName: upload.fileName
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
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:h-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading teacher profile...</p>
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Teacher Not Found</h2>
          <Link to="/dashboard/teachers" className="btn-primary">
            Back to Teacher Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link
          to="/dashboard/teachers"
          className="inline-flex items-center text-cyan-600 hover:text-cyan-700 mb-6"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Teachers
        </Link>

        {/* Teacher Profile Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10 mb-8">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Profile Icon */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-r from-purple-400 to-pink-500 rounded-3xl flex items-center justify-center text-6xl">
                👨‍🏫
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                    {teacher.fullName}
                  </h1>
                  <p className="text-lg text-gray-600 mb-2">{teacher.institution}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                      Teacher
                    </span>
                    {teacher.teachingBoard && (
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {teacher.teachingBoard}
                      </span>
                    )}
                    {teacher.yearsOfExperience > 0 && (
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                        {teacher.yearsOfExperience} years exp.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Teaching Details */}
              <div className="space-y-3 mb-4">
                {teacher.teachingSubjects && (
                  <div>
                    <span className="text-gray-500 font-medium">Teaching Subjects:</span>
                    <p className="text-gray-700 mt-1">{teacher.teachingSubjects}</p>
                  </div>
                )}
                {teacher.qualifications && (
                  <div>
                    <span className="text-gray-500 font-medium">Qualifications:</span>
                    <p className="text-gray-700 mt-1">{teacher.qualifications}</p>
                  </div>
                )}
              </div>

              {/* Bio */}
              {teacher.bio && (
                <div className="bg-gray-50 rounded-xl p-4 mt-4">
                  <h3 className="font-semibold text-gray-800 mb-2">About</h3>
                  <p className="text-gray-700 leading-relaxed">{teacher.bio}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Study Materials Section */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Study Materials ({uploads.length})
          </h2>

          {uploads.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">This teacher hasn't uploaded any materials yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {uploads.map((upload) => (
                <div key={upload.id} className="card p-4 sm:p-6 hover:shadow-xl transition-shadow">
                  {/* File Icon */}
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

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                    {upload.title}
                  </h3>

                  {/* Meta Info */}
                  <div className="space-y-2 mb-4 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subject:</span>
                      <span className="font-medium text-gray-700">{upload.subject}</span>
                    </div>
                    {upload.gradeLevel && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Grade:</span>
                        <span className="font-medium text-gray-700">{upload.gradeLevel}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Uploaded:</span>
                      <span className="font-medium text-gray-700">{formatDate(upload.uploadedAt)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePreview(upload)}
                      className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => handleDownload(upload.downloadURL, upload.fileName)}
                      className="flex-1 bg-cyan-500 text-white py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors text-sm"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preview Modal */}
        <PreviewModal
          isOpen={previewModal.isOpen}
          onClose={() => setPreviewModal({ isOpen: false, url: '', fileName: '' })}
          url={previewModal.url}
          fileName={previewModal.fileName}
        />
      </div>
    </div>
  );
}
