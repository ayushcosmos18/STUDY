// src/components/ui/UserProfileModal.jsx
import React, { useState, useEffect } from "react";
import { getUserProfile } from "../../services/userService";

export default function UserProfileModal({ isOpen, onClose, userId }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUser();
    }
  }, [isOpen, userId]);

  

  const fetchUser = async () => {
    setLoading(true);
    try {
      const data = await getUserProfile(userId);
      setProfile(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // STRICT TYPE CHECKING
  // We check studentType first (what they selected in settings), falling back to role only if needed
  const userType = profile?.studentType || profile?.role || '';
  
  const isTeacher = userType.includes('teacher');
  const isCollege = userType.includes('college');
  const isSchool = userType.includes('school');

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden transform transition-all scale-100">
        
        {/* Header / Banner */}
        <div className="h-24 bg-gradient-to-r from-cyan-500 to-blue-600 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/20 hover:bg-black/40 rounded-full p-1 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Profile Content */}
        <div className="px-6 pb-6 relative">
          {/* Avatar */}
          <div className="-mt-12 mb-4">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-white shadow-md flex items-center justify-center mx-auto">
              {loading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-3xl font-bold text-slate-600">
                  {(profile?.displayName || profile?.fullName || "?")[0]?.toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center space-y-3 py-4">
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4 mx-auto animate-pulse"></div>
            </div>
          ) : profile ? (
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                {profile.displayName || profile.fullName}
              </h2>
              
              {/* Role Badge */}
              <div className="mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isTeacher ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {isTeacher ? 'Teacher' : (isCollege ? 'College Student' : 'School Student')}
                </span>
              </div>

              {/* Details Grid */}
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-3 text-left">
                {/* Institution (Everyone) */}
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">Institution</span>
                  <span className="font-medium text-gray-800 text-right truncate pl-4">{profile.institution || "N/A"}</span>
                </div>
                
                {/* === TEACHER SPECIFIC FIELDS === */}
                {isTeacher && (
                  <>
                    <div className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Subjects</span>
                      <span className="font-medium text-gray-800 text-right truncate pl-4">{profile.teachingSubjects || "N/A"}</span>
                    </div>
                    {profile.yearsOfExperience && (
                      <div className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="text-gray-500">Experience</span>
                        <span className="font-medium text-gray-800">{profile.yearsOfExperience} years</span>
                      </div>
                    )}
                    {profile.teachingBoard && (
                      <div className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="text-gray-500">Board</span>
                        <span className="font-medium text-gray-800">{profile.teachingBoard}</span>
                      </div>
                    )}
                    {profile.bio && (
                      <div className="pt-2">
                        <span className="text-gray-500 block mb-1 text-xs uppercase font-semibold">About</span>
                        <p className="text-gray-700 bg-white p-2 rounded border border-gray-100 text-xs leading-relaxed text-left">
                          {profile.bio}
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* === COLLEGE STUDENT SPECIFIC FIELDS === */}
                {isCollege && (
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500">Academic Year</span>
                    <span className="font-medium text-gray-800">{profile.academicYear || "N/A"}</span>
                  </div>
                )}

                {/* === SCHOOL STUDENT SPECIFIC FIELDS === */}
                {isSchool && (
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500">Class</span>
                    <span className="font-medium text-gray-800">{profile.schoolClass || "N/A"}</span>
                  </div>
                )}

                {/* Interests (For Students) */}
                {!isTeacher && (
                  <div className="flex justify-between items-start">
                    <span className="text-gray-500 shrink-0">Interests</span>
                    <span className="font-medium text-gray-800 text-right pl-4">
                      {profile.subjectInterests || "None listed"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">User profile not found.</div>
          )}
        </div>
      </div>
    </div>
  );
}