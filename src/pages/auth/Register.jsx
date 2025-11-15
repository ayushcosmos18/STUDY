// src/pages/auth/Register.jsx
import React, { useState } from "react";
import { registerUser, logoutUser, registerWithGoogle } from "../../services/authService";
import { saveUserProfile } from "../../services/userService";
import { Link, useNavigate } from "react-router-dom";

const initialFormStep1 = { email: "", password: "", confirmPassword: "" };
const initialFormStep2 = {
  institution: "",
  studentType: "", // school | college | teacher
  academicYear: "",
  schoolClass: "",
  subjectInterests: "",
  // Teacher-specific fields
  fullName: "",
  teachingSubjects: "",
  yearsOfExperience: "",
  qualifications: "",
  teachingBoard: "",
  bio: "",
  profileVisible: true,
};

// Tooltip component for field descriptions
const FieldTooltip = ({ description }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block ml-2">
      <button
        type="button"
        className="w-4 h-4 bg-gray-300 hover:bg-gray-400 text-gray-600 hover:text-gray-800 rounded-full flex items-center justify-center text-xs font-medium transition-colors duration-200"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onClick={() => setIsVisible(!isVisible)}
      >
        ?
      </button>
      {isVisible && (
        <div className="absolute z-10 w-64 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg -top-2 left-6 transform -translate-y-full">
          <div className="absolute top-full left-2 transform -translate-x-1/2">
            <div className="border-4 border-transparent border-t-gray-800"></div>
          </div>
          {description}
        </div>
      )}
    </div>
  );
};

export default function Register() {
  const [step, setStep] = useState(1);
  const [formStep1, setFormStep1] = useState(initialFormStep1);
  const [formStep2, setFormStep2] = useState(initialFormStep2);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  const navigate = useNavigate();

  const validateStep1 = () => {
    if (!formStep1.email || !formStep1.password || !formStep1.confirmPassword)
      return false;
    if (formStep1.password !== formStep1.confirmPassword) return false;
    if (formStep1.password.length < 6) return false;
    return true;
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (!validateStep1()) {
      setError(
        "Please fill all fields, ensure passwords match, and password is at least 6 characters."
      );
      return;
    }
    setError("");
    setStep(2);
  };

  const handleGoogleRegister = async () => {
    setGoogleLoading(true);
    setError("");

    try {
      await registerWithGoogle();
      console.log("Google registration successful");
      setRegistrationComplete(true);
    } catch (err) {
      console.error("Google registration error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Sign-up was cancelled. Please try again.");
      } else if (err.code === "auth/popup-blocked") {
        setError("Pop-up blocked. Please allow pop-ups and try again.");
      } else if (err.code === "auth/account-exists-with-different-credential") {
        setError("An account with this email already exists. Please sign in instead.");
      } else {
        setError("Google sign-up failed. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();

    const isTeacher = formStep2.studentType === "teacher";
    const isSchoolStudent = formStep2.studentType === "school";
    const isCollegeStudent = formStep2.studentType === "college";

    // Validation based on user type
    if (isTeacher) {
      // Required fields for teachers
      if (!formStep2.fullName || !formStep2.institution || !formStep2.teachingSubjects) {
        setError("Please fill all required fields (marked with *).");
        return;
      }
    } else {
      // Required fields for students
      const requiredFields = [
        formStep2.institution,
        formStep2.studentType,
        formStep2.subjectInterests,
      ];

      if (isSchoolStudent) {
        requiredFields.push(formStep2.schoolClass);
      } else if (isCollegeStudent) {
        requiredFields.push(formStep2.academicYear);
      }

      if (requiredFields.some((field) => !field)) {
        setError("Please fill all the required fields.");
        return;
      }
    }

    setError("");
    setLoading(true);

    try {
      console.log("Creating Firebase user...");
      const userCredential = await registerUser(
        formStep1.email,
        formStep1.password
      );
      console.log("User created:", userCredential.user.uid);

      // Determine role based on studentType
      let role = "school_student";
      if (isTeacher) {
        role = "teacher";
      } else if (isSchoolStudent) {
        role = "school_student";
      } else if (isCollegeStudent) {
        role = "college_student";
      }

      // Base profile data
      const profileData = {
        email: formStep1.email,
        role: role, // NEW: Add role field
        institution: formStep2.institution,
        displayName: userCredential.user.email.split("@")[0],
        profileCreated: true,
        emailVerified: true,
        registeredAt: new Date(),
      };

      // Add teacher-specific fields
      if (isTeacher) {
        profileData.fullName = formStep2.fullName;
        profileData.teachingSubjects = formStep2.teachingSubjects;
        profileData.expertise = formStep2.teachingSubjects.split(",").map(s => s.trim());
        profileData.yearsOfExperience = formStep2.yearsOfExperience ? parseInt(formStep2.yearsOfExperience) : 0;
        profileData.qualifications = formStep2.qualifications || "";
        profileData.teachingBoard = formStep2.teachingBoard || "";
        profileData.bio = formStep2.bio || "";
        profileData.profileVisible = formStep2.profileVisible;
      } else {
        // Student-specific fields
        profileData.fullName = userCredential.user.email.split("@")[0];
        profileData.studentType = formStep2.studentType;
        profileData.subjectInterests = formStep2.subjectInterests;

        if (isSchoolStudent) {
          profileData.schoolClass = formStep2.schoolClass;
        } else if (isCollegeStudent) {
          profileData.academicYear = formStep2.academicYear;
        }
      }

      console.log("Saving user profile...");
      await saveUserProfile(userCredential.user.uid, profileData);

      console.log("Registration completed successfully");
      setLoading(false);
      setRegistrationComplete(true);
    } catch (err) {
      console.error("Registration error details:", err);
      setLoading(false);

      if (err.code === "auth/too-many-requests") {
        setError(
          "Registration temporarily unavailable. Please wait a few minutes and try again."
        );
      } else if (err.code === "auth/email-already-in-use") {
        setError(
          "This email is already registered. Please use a different email or try logging in."
        );
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak. Please use at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(`Registration failed: ${err.message}`);
      }
    }
  };

  // Reset fields when student type changes
  const handleStudentTypeChange = (value) => {
    setFormStep2({
      ...formStep2,
      studentType: value,
      academicYear: "",
      schoolClass: "",
      // Clear teacher fields if switching away from teacher
      fullName: "",
      teachingSubjects: "",
      yearsOfExperience: "",
      qualifications: "",
      teachingBoard: "",
      bio: "",
    });
  };

  // Show success message and redirect to login
  if (registrationComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md sm:max-w-lg">
          <div className="card p-6 sm:p-8 lg:p-12 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <svg
                className="w-8 h-8 sm:w-10 sm:h-10 text-green-600"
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
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">
              Account Created Successfully!
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
              Welcome to Study Vault, <strong>{formStep1.email || "new user"}</strong>! Your
              account has been created and you can now log in to access all features.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
              <p className="text-green-800 text-xs sm:text-sm">
                <strong>What's next?</strong>
                <br />
                Click "Go to Login" to sign in and start sharing study materials with fellow students!
              </p>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <button
                onClick={async () => {
                  try {
                    await logoutUser();
                    navigate("/login");
                  } catch (error) {
                    console.error("Error signing out:", error);
                    navigate("/login");
                  }
                }}
                className="btn-primary w-full text-sm sm:text-base"
              >
                Go to Login Page
              </button>

              <p className="text-xs sm:text-sm text-gray-500">
                Want to create another account?{" "}
                <button
                  onClick={() => {
                    setRegistrationComplete(false);
                    setStep(1);
                    setFormStep1(initialFormStep1);
                    setFormStep2(initialFormStep2);
                  }}
                  className="text-cyan-600 hover:underline"
                >
                  Register Again
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center mb-6 sm:mb-8">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl sm:rounded-3xl flex items-center justify-center">
              <span className="text-white font-bold text-xl sm:text-3xl">S</span>
            </div>
          </div>
          <h2 className="text-2xl sm:text-4xl font-poppins font-bold text-gray-800 mb-3 sm:mb-4">
            Create your account
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">
            Join thousands of students already using Study Vault
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-6 sm:mb-8 lg:mb-12">
          <div className="flex items-center space-x-3 sm:space-x-4 lg:space-x-6">
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm lg:text-base font-medium transition-colors duration-300 ${
                step >= 1
                  ? "bg-cyan-500 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              1
            </div>
            <div
              className={`w-8 sm:w-12 lg:w-16 h-1 transition-colors duration-300 ${
                step >= 2 ? "bg-cyan-500" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm lg:text-base font-medium transition-colors duration-300 ${
                step >= 2
                  ? "bg-cyan-500 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              2
            </div>
          </div>
        </div>

        {/* Register Form */}
        <div className="card p-6 sm:p-8 lg:p-12">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl mb-6 sm:mb-8 text-sm sm:text-base">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6 lg:mb-8 text-center">
                Account Information
              </h3>
              <form onSubmit={handleStep1Submit} className="space-y-6 sm:space-y-8">
                <div className="space-y-2 sm:space-y-3">
                  <label className="block text-sm sm:text-base font-medium text-gray-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="input-field w-full"
                    value={formStep1.email}
                    onChange={(e) =>
                      setFormStep1({ ...formStep1, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <label className="block text-sm sm:text-base font-medium text-gray-700">
                    Password *
                  </label>
                  <input
                    type="password"
                    placeholder="Create a password (min 6 characters)"
                    className="input-field w-full"
                    value={formStep1.password}
                    onChange={(e) =>
                      setFormStep1({ ...formStep1, password: e.target.value })
                    }
                    required
                    minLength={6}
                  />
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <label className="block text-sm sm:text-base font-medium text-gray-700">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    className="input-field w-full"
                    value={formStep1.confirmPassword}
                    onChange={(e) =>
                      setFormStep1({
                        ...formStep1,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 sm:p-4">
                  <p className="text-blue-800 text-xs sm:text-sm">
                    <strong>Password Requirements:</strong>
                    <br />
                    • At least 6 characters
                    <br />• Passwords must match
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="btn-primary w-full text-base sm:text-lg mt-6 sm:mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue to Step 2
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleRegister}
                  disabled={loading || googleLoading}
                  className="w-full flex justify-center items-center py-3 px-4 border border-gray-300 rounded-2xl shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {googleLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                      <span className="text-sm sm:text-base">Signing up with Google...</span>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="text-sm sm:text-base">Continue with Google</span>
                    </div>
                  )}
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-6 sm:mb-8 text-center">
                {formStep2.studentType === "teacher" ? "Teacher Profile" : "Academic Information"}
              </h3>
              <form onSubmit={handleStep2Submit} className="space-y-6 sm:space-y-8">
                
                {/* User Type Selection */}
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center">
                    <label className="block text-sm sm:text-base font-medium text-gray-700">
                      I am a *
                    </label>
                    <FieldTooltip description="Select your role: School Student (K-12), College/University Student, or Teacher. This helps us customize your experience." />
                  </div>
                  <select
                    className="input-field w-full"
                    value={formStep2.studentType}
                    onChange={(e) => handleStudentTypeChange(e.target.value)}
                    required
                  >
                    <option value="">Select your role</option>
                    <option value="school">School Student (K-12)</option>
                    <option value="college">College/University Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                </div>

                {/* TEACHER-SPECIFIC FIELDS */}
                {formStep2.studentType === "teacher" && (
                  <>
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Full Name *
                        </label>
                        <FieldTooltip description="Enter your full name as you'd like it to appear on your profile." />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g., Dr. Rajesh Kumar"
                        className="input-field w-full"
                        value={formStep2.fullName}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, fullName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Institution *
                        </label>
                        <FieldTooltip description="Enter the school, college, or institution where you teach." />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g., Delhi Public School"
                        className="input-field w-full"
                        value={formStep2.institution}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, institution: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Teaching Subjects *
                        </label>
                        <FieldTooltip description="List the subjects you teach, separated by commas. Example: Mathematics, Physics, Chemistry" />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g., Mathematics, Physics, Chemistry"
                        className="input-field w-full"
                        value={formStep2.teachingSubjects}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, teachingSubjects: e.target.value })
                        }
                        required
                      />
                      <p className="text-xs sm:text-sm text-gray-500">
                        Separate multiple subjects with commas
                      </p>
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Teaching Board
                        </label>
                        <FieldTooltip description="Select the board you teach for (CBSE, ICSE, State Board, etc.)" />
                      </div>
                      <select
                        className="input-field w-full"
                        value={formStep2.teachingBoard}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, teachingBoard: e.target.value })
                        }
                      >
                        <option value="">Select teaching board (optional)</option>
                        <option value="CBSE">CBSE</option>
                        <option value="ICSE">ICSE/ISC</option>
                        <option value="State Board">State Board</option>
                        <option value="IB">International Baccalaureate (IB)</option>
                        <option value="Cambridge">Cambridge (IGCSE)</option>
                        <option value="University">University</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Years of Experience
                        </label>
                        <FieldTooltip description="How many years have you been teaching?" />
                      </div>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        placeholder="e.g., 5"
                        className="input-field w-full"
                        value={formStep2.yearsOfExperience}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, yearsOfExperience: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Qualifications
                        </label>
                        <FieldTooltip description="Enter your educational qualifications (degrees, certifications, etc.)" />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g., M.Sc. Mathematics, B.Ed."
                        className="input-field w-full"
                        value={formStep2.qualifications}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, qualifications: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          About You
                        </label>
                        <FieldTooltip description="Write a brief introduction about yourself, your teaching style, or your expertise." />
                      </div>
                      <textarea
                        rows="4"
                        placeholder="Tell students about yourself, your teaching experience, and what makes your classes special..."
                        className="input-field w-full"
                        value={formStep2.bio}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, bio: e.target.value })
                        }
                      />
                    </div>

                    <div className="flex items-center space-x-3 bg-blue-50 border border-blue-200 rounded-2xl p-4">
                      <input
                        type="checkbox"
                        id="profileVisible"
                        checked={formStep2.profileVisible}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, profileVisible: e.target.checked })
                        }
                        className="w-5 h-5 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                      />
                      <label htmlFor="profileVisible" className="text-sm text-gray-700 cursor-pointer">
                        <strong>Show my profile in Teacher Directory</strong>
                        <br />
                        <span className="text-xs text-gray-600">
                          Students will be able to view your profile and access your study materials
                        </span>
                      </label>
                    </div>
                  </>
                )}

                {/* STUDENT-SPECIFIC FIELDS */}
                {(formStep2.studentType === "school" || formStep2.studentType === "college") && (
                  <>
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Institution *
                        </label>
                        <FieldTooltip description="Enter the full name of your school, university, or college." />
                      </div>
                      <input
                        type="text"
                        placeholder="Your school, university or college name"
                        className="input-field w-full"
                        value={formStep2.institution}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, institution: e.target.value })
                        }
                        required
                      />
                    </div>

                    {formStep2.studentType === "school" && (
                      <div className="space-y-2 sm:space-y-3">
                        <div className="flex items-center">
                          <label className="block text-sm sm:text-base font-medium text-gray-700">
                            Class/Grade *
                          </label>
                          <FieldTooltip description="Select your current class or grade level." />
                        </div>
                        <select
                          className="input-field w-full"
                          value={formStep2.schoolClass}
                          onChange={(e) =>
                            setFormStep2({ ...formStep2, schoolClass: e.target.value })
                          }
                          required
                        >
                          <option value="">Select your class</option>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((classNum) => (
                            <option key={classNum} value={`Class ${classNum}`}>
                              Class {classNum}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {formStep2.studentType === "college" && (
                      <div className="space-y-2 sm:space-y-3">
                        <div className="flex items-center">
                          <label className="block text-sm sm:text-base font-medium text-gray-700">
                            Academic Year *
                          </label>
                          <FieldTooltip description="Select your current year of study." />
                        </div>
                        <select
                          className="input-field w-full"
                          value={formStep2.academicYear}
                          onChange={(e) =>
                            setFormStep2({ ...formStep2, academicYear: e.target.value })
                          }
                          required
                        >
                          <option value="">Select your year</option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="5th Year">5th Year</option>
                          <option value="Graduate">Graduate</option>
                          <option value="Masters">Masters</option>
                          <option value="PhD">PhD</option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center">
                        <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Subjects of Interest *
                        </label>
                        <FieldTooltip description="List the subjects you're studying or interested in." />
                      </div>
                      <input
                        type="text"
                        placeholder={
                          formStep2.studentType === "school"
                            ? "e.g., Math, Science, English, History"
                            : "e.g., Computer Science, Mathematics, Physics"
                        }
                        className="input-field w-full"
                        value={formStep2.subjectInterests}
                        onChange={(e) =>
                          setFormStep2({ ...formStep2, subjectInterests: e.target.value })
                        }
                        required
                      />
                      <p className="text-xs sm:text-sm text-gray-500">
                        Separate multiple subjects with commas
                      </p>
                    </div>
                  </>
                )}

                <div className="bg-green-50 border border-green-200 rounded-2xl p-3 sm:p-4">
                  <p className="text-green-800 text-xs sm:text-sm">
                    <strong>Ready to join Study Vault?</strong>
                    <br />
                    After clicking "Create Account", you'll be redirected to login and can start
                    {formStep2.studentType === "teacher" 
                      ? " sharing your teaching materials" 
                      : " accessing study materials"} immediately!
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 mt-6 sm:mt-8">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary flex-1 text-base sm:text-lg"
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1 text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                        <span className="text-sm sm:text-base">Creating...</span>
                      </div>
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <p className="mt-6 sm:mt-8 lg:mt-10 text-center text-sm sm:text-base text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-cyan-600 hover:text-cyan-700 transition-colors"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
