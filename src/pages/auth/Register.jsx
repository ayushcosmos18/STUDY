// src/pages/auth/Register.jsx
import React, { useState } from "react";
import { registerUser, logoutUser, registerWithGoogle } from "../../services/authService";
import { saveUserProfile } from "../../services/userService";
import { Link, useNavigate } from "react-router-dom";

const initialFormStep1 = { email: "", password: "", confirmPassword: "" };
const initialFormStep2 = {
  institution: "",
  studentType: "", // New field to distinguish between college/school
  academicYear: "",
  schoolClass: "", // New field for school students
  subjectInterests: "",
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
      // Show success message and redirect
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

    // Validation based on student type
    const isSchoolStudent = formStep2.studentType === "school";
    const requiredFields = [
      formStep2.institution,
      formStep2.studentType,
      formStep2.subjectInterests,
    ];

    if (isSchoolStudent) {
      requiredFields.push(formStep2.schoolClass);
    } else {
      requiredFields.push(formStep2.academicYear);
    }

    if (requiredFields.some((field) => !field)) {
      setError("Please fill all the fields.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      console.log("Creating Firebase user...");
      // Step 1: Create Firebase user
      const userCredential = await registerUser(
        formStep1.email,
        formStep1.password
      );
      console.log("User created:", userCredential.user.uid);

      // Prepare user profile data
      const profileData = {
        email: formStep1.email,
        institution: formStep2.institution,
        studentType: formStep2.studentType,
        subjectInterests: formStep2.subjectInterests,
        displayName: userCredential.user.email.split("@")[0],
        fullName: userCredential.user.email.split("@")[0],
        profileCreated: true,
        emailVerified: true, // Set as true since we're not requiring verification
        registeredAt: new Date(),
      };

      // Add appropriate academic level field
      if (isSchoolStudent) {
        profileData.schoolClass = formStep2.schoolClass;
      } else {
        profileData.academicYear = formStep2.academicYear;
      }

      // Step 2: Save user profile to Firestore
      console.log("Saving user profile...");
      await saveUserProfile(userCredential.user.uid, profileData);

      console.log("Registration completed successfully");
      setLoading(false);
      setRegistrationComplete(true);
    } catch (err) {
      console.error("Registration error details:", err);
      setLoading(false);

      // Better error handling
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

  // Reset academic fields when student type changes
  const handleStudentTypeChange = (value) => {
    setFormStep2({
      ...formStep2,
      studentType: value,
      academicYear: "",
      schoolClass: "",
    });
  };

  // Show success message and redirect to login after successful registration
  if (registrationComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md sm:max-w-lg">
          <div className="card p-6 sm:p-8 lg:p-12 text-center">
            {/* Success Icon */}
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
              account has been created and you can now log in to access all
              features.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
              <p className="text-green-800 text-xs sm:text-sm">
                <strong>What's next?</strong>
                <br />
                Click "Go to Login" to sign in and start sharing study materials
                with fellow students!
              </p>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <button
                onClick={async () => {
                  try {
                    // Import the logout function at the top of your file
                    const { logoutUser } = await import(
                      "../../services/authService"
                    );
                    await logoutUser();
                    navigate("/login");
                  } catch (error) {
                    console.error("Error signing out:", error);
                    // Even if logout fails, still navigate to login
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

                {/* Password validation hints */}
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

                {/* Google Sign Up Button */}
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
                Academic Information
              </h3>
              <form onSubmit={handleStep2Submit} className="space-y-6 sm:space-y-8">
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center">
                    <label className="block text-sm sm:text-base font-medium text-gray-700">
                      Institution *
                    </label>
                    <FieldTooltip description="Enter the full name of your school, university, or college. This helps us connect you with students from your institution and provide relevant academic resources." />
                  </div>
                  <input
                    type="text"
                    placeholder="Your school, university or college name"
                    className="input-field w-full"
                    value={formStep2.institution}
                    onChange={(e) =>
                      setFormStep2({
                        ...formStep2,
                        institution: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center">
                    <label className="block text-sm sm:text-base font-medium text-gray-700">
                      Student Type *
                    </label>
                    <FieldTooltip description="Select whether you're a school student (K-12) or college/university student. This helps us customize the experience and content for your education level." />
                  </div>
                  <select
                    className="input-field w-full"
                    value={formStep2.studentType}
                    onChange={(e) => handleStudentTypeChange(e.target.value)}
                    required
                  >
                    <option value="">Select student type</option>
                    <option value="school">School Student (K-12)</option>
                    <option value="college">College/University Student</option>
                  </select>
                </div>

                {/* Conditional Academic Level Field */}
                {formStep2.studentType === "school" && (
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center">
                      <label className="block text-sm sm:text-base font-medium text-gray-700">
                        Class/Grade *
                      </label>
                      <FieldTooltip description="Select your current class or grade level. This helps us provide age-appropriate study materials and connect you with classmates." />
                    </div>
                    <select
                      className="input-field w-full"
                      value={formStep2.schoolClass}
                      onChange={(e) =>
                        setFormStep2({
                          ...formStep2,
                          schoolClass: e.target.value,
                        })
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
                      <FieldTooltip description="Select your current year of study. This helps us recommend study materials appropriate for your academic level and connect you with peers at a similar stage." />
                    </div>
                    <select
                      className="input-field w-full"
                      value={formStep2.academicYear}
                      onChange={(e) =>
                        setFormStep2({
                          ...formStep2,
                          academicYear: e.target.value,
                        })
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
                    <FieldTooltip description="List the subjects or fields you're studying or interested in. This helps us personalize your dashboard with relevant study materials, notes, and resources. You can always update this later in your profile settings." />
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
                      setFormStep2({
                        ...formStep2,
                        subjectInterests: e.target.value,
                      })
                    }
                    required
                  />
                  <p className="text-xs sm:text-sm text-gray-500">
                    Separate multiple subjects with commas
                  </p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-2xl p-3 sm:p-4">
                  <p className="text-green-800 text-xs sm:text-sm">
                    <strong>Ready to join Study Vault?</strong>
                    <br />
                    After clicking "Create Account", you'll be redirected to
                    login and can start accessing all study materials
                    immediately!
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
