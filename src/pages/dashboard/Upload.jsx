import React, { useState, useEffect } from "react";
import { uploadFile } from "../../services/uploadService";
import { getUserProfile } from "../../services/userService";
import { useAuth } from "../../hooks/useAuth";
import PreviewModal from "../../components/ui/PreviewModal";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [tags, setTags] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  
  // NEW: Filter fields
  const [board, setBoard] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [examType, setExamType] = useState("");
  
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [userProfile, setUserProfile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const { currentUser } = useAuth();

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!currentUser) {
        console.log("No current user, skipping profile fetch");
        setProfileLoading(false);
        return;
      }

      try {
        console.log("Fetching user profile for:", currentUser.uid);
        const profile = await getUserProfile(currentUser.uid);
        console.log("User profile fetched:", profile);

        if (profile) {
          setUserProfile(profile);
          
          // Auto-populate board and grade based on user profile
          if (profile.role === 'school_student' && profile.schoolClass) {
            setGradeLevel(profile.schoolClass);
            // You can set a default board if available in profile
            if (profile.board) setBoard(profile.board);
          } else if (profile.role === 'college_student' && profile.academicYear) {
            setBoard('University');
            setGradeLevel(profile.academicYear);
          } else if (profile.role === 'teacher') {
            // Teachers can set board from their teaching board
            if (profile.teachingBoard) setBoard(profile.teachingBoard);
          }
        } else {
          console.warn("User profile is null - user may need to complete registration");
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setProfileLoading(false);
      }
    };

    if (currentUser) {
      fetchUserProfile();
    } else {
      setProfileLoading(false);
    }
  }, [currentUser]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    console.log("File selected:", selectedFile);

    // Check file size (max 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      alert("File size must be less than 50MB");
      return;
    }

    // Check file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg",
      "image/png",
      "image/gif",
      "text/plain",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Only PDF, DOC, DOCX, PPT, PPTX, JPG, PNG, GIF, and TXT files are allowed");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    // Enhanced validation
    if (!currentUser) {
      alert("You must be logged in to upload files");
      return;
    }

    if (!userProfile) {
      alert("User profile not found. Please complete your registration or try logging in again.");
      return;
    }

    if (!file) {
      alert("Please select a file to upload");
      return;
    }

    if (!title.trim()) {
      alert("Please enter a title for your upload");
      return;
    }

    if (!subject) {
      alert("Please select a subject");
      return;
    }

    // NEW: Validate required filter fields
    if (!board) {
      alert("Please select a board");
      return;
    }

    if (!gradeLevel) {
      alert("Please select a grade level");
      return;
    }

    if (!examType) {
      alert("Please select an exam/material type");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Determine uploader role
      const uploaderRole = userProfile.role === 'teacher' ? 'teacher' : 'student';

      const metadata = {
        title: title.trim(),
        description: description.trim(),
        subject,
        tags: tags.split(",").map((tag) => tag.trim()).filter((tag) => tag),
        uploadedBy: currentUser.uid,
        uploaderName: userProfile.displayName || userProfile.fullName || currentUser.email,
        university: userProfile.institution,
        academicYear: userProfile.academicYear || "",
        isPublic,
        
        // NEW: Required fields for filtering
        board,
        gradeLevel,
        examType,
        uploaderRole,
      };

      console.log("Upload metadata:", metadata);

      const result = await uploadFile(file, metadata, (progress) => {
        setUploadProgress(progress);
      });

      console.log("Upload successful:", result);
      alert("File uploaded successfully!");

      // Reset form
      setFile(null);
      setTitle("");
      setDescription("");
      setSubject("");
      setTags("");
      setExamType("");
      // Keep board and gradeLevel as they might be reused
      setUploadProgress(0);
    } catch (error) {
      console.error("Upload error:", error);
      alert(`Failed to upload file: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Show loading state
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Show error if no profile
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">Profile Not Found</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-6">
            Your user profile is missing. This might happen if registration wasn't completed properly.
          </p>
          <button onClick={() => (window.location.href = "/register")} className="btn-primary">
            Complete Registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-3 sm:mb-4">
              Upload Study Material
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Welcome {userProfile.displayName || userProfile.fullName}! 
              {userProfile.role === 'teacher' ? ' Share your teaching materials' : ' Share your notes'} and help fellow students succeed.
            </p>
          </div>

          <form onSubmit={handleUpload} className="space-y-6 sm:space-y-8">
            {/* Drag & Drop File Upload */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3 sm:mb-4">
                Select File *
              </label>
              <div
                className={`border-2 border-dashed rounded-xl sm:rounded-2xl p-6 sm:p-8 text-center transition-colors ${
                  dragActive
                    ? "border-cyan-400 bg-cyan-50"
                    : file
                    ? "border-green-400 bg-green-50"
                    : "border-gray-300 hover:border-cyan-400"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                  id="fileInput"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.txt"
                />
                <label htmlFor="fileInput" className="cursor-pointer">
                  <div className={`mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4 ${
                      file ? "bg-green-100" : "bg-cyan-100"
                    }`}>
                    <svg className={`w-6 h-6 sm:w-8 sm:h-8 ${file ? "text-green-600" : "text-cyan-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={file ? "M5 13l4 4L19 7" : "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"} />
                    </svg>
                  </div>
                  <p className="text-lg sm:text-xl text-gray-600 mb-2">
                    {file ? `Selected: ${file.name}` : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-sm sm:text-base text-gray-500">
                    {file ? `Size: ${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF, DOC, PPT, Images up to 50MB"}
                  </p>
                </label>

                {file && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowPreview(true)}
                      className="bg-blue-100 text-blue-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                    >
                      Preview File
                    </button>
                  </div>
                )}
              </div>

              <PreviewModal
                isOpen={showPreview}
                onClose={() => setShowPreview(false)}
                file={file}
                fileName={file?.name}
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a descriptive title for your material"
                className="input-field"
                required
              />
            </div>

            {/* Subject */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Subject *
              </label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" required>
                <option value="">Select Subject</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Computer Science">Computer Science</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Social Studies">Social Studies</option>
                <option value="History">History</option>
                <option value="Geography">Geography</option>
                <option value="Economics">Economics</option>
                <option value="Business Studies">Business Studies</option>
                <option value="Accountancy">Accountancy</option>
                <option value="Engineering">Engineering</option>
                <option value="Literature">Literature</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* NEW: Board Selection */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Board of Study *
              </label>
              <select value={board} onChange={(e) => setBoard(e.target.value)} className="input-field" required>
                <option value="">Select Board</option>
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE/ISC</option>
                <option value="State Board">State Board</option>
                <option value="IB">International Baccalaureate (IB)</option>
                <option value="Cambridge">Cambridge (IGCSE)</option>
                <option value="University">University</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* NEW: Grade Level */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Grade Level *
              </label>
              <select value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} className="input-field" required>
                <option value="">Select Grade Level</option>
                <optgroup label="School (K-12)">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                    <option key={`class-${num}`} value={`Class ${num}`}>Class {num}</option>
                  ))}
                </optgroup>
                <optgroup label="College/University">
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="5th Year">5th Year</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                </optgroup>
                <option value="Not Specified">Not Specified</option>
              </select>
            </div>

            {/* NEW: Exam Type */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Material Type *
              </label>
              <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field" required>
                <option value="">Select Type</option>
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

            {/* Description */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this material covers..."
                className="input-field min-h-[120px] resize-none"
                rows={4}
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., algebra, geometry, exam prep"
                className="input-field"
              />
            </div>

            {/* Privacy Setting */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="isPublic"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 rounded mt-1"
              />
              <label htmlFor="isPublic" className="text-sm sm:text-lg text-gray-700 leading-relaxed">
                Make this publicly visible to all students
              </label>
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="bg-cyan-50 border border-cyan-200 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-cyan-800 font-medium">Uploading...</span>
                  <span className="text-cyan-600">{Math.round(uploadProgress)}%</span>
                </div>
                <div className="w-full bg-cyan-200 rounded-full h-3">
                  <div
                    className="bg-cyan-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={uploading || !file || !title || !subject || !board || !gradeLevel || !examType}
              className="btn-primary w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? "Uploading..." : "Upload Material"}
            </button>
          </form>

          {/* User Profile Info */}
          {userProfile && (
            <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-2xl">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">
                Your Profile
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-blue-700">
                <div>
                  <strong>Name:</strong> {userProfile.displayName || userProfile.fullName}
                </div>
                <div>
                  <strong>Role:</strong> {userProfile.role === 'teacher' ? 'Teacher' : 'Student'}
                </div>
                <div>
                  <strong>Institution:</strong> {userProfile.institution}
                </div>
                {userProfile.role !== 'teacher' && (
                  <div>
                    <strong>Year:</strong> {userProfile.academicYear || userProfile.schoolClass}
                  </div>
                )}
                {userProfile.role === 'teacher' && userProfile.teachingSubjects && (
                  <div className="sm:col-span-2">
                    <strong>Teaching:</strong> {userProfile.teachingSubjects}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
