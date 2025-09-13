import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";

export default function LandingPage() {
  const { currentUser, authReady } = useAuth();
  const navigate = useNavigate();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (authReady && currentUser) {
      navigate("/dashboard", { replace: true });
    }
  }, [currentUser, authReady, navigate]);

  // Show loading screen while checking auth and user is authenticated
  if (authReady && currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-8">
        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-lg sm:text-2xl">S</span>
          </div>
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-base sm:text-lg text-gray-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="backdrop-blur-md bg-white/90 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 sm:py-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-lg sm:text-xl">S</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-poppins font-bold text-gradient">
                Study Vault
              </h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
              <Link to="/" className="text-gray-700 hover:text-teal-600 font-medium transition-colors text-sm lg:text-base">
                Home
              </Link>
              <a href="#features" className="text-gray-700 hover:text-teal-600 font-medium transition-colors text-sm lg:text-base">
                Features
              </a>
              <a href="#about" className="text-gray-700 hover:text-teal-600 font-medium transition-colors text-sm lg:text-base">
                About
              </a>
              <Link to="/login" className="text-gray-700 hover:text-teal-600 font-medium transition-colors text-sm lg:text-base">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm lg:text-base">
                Get Started
              </Link>
            </nav>
            {/* Mobile menu */}
            <div className="md:hidden flex items-center space-x-3">
              <Link to="/login" className="text-gray-700 hover:text-teal-600 font-medium transition-colors text-sm">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm px-3 py-2">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 xl:py-20">
          <div className="text-center">
            <div className="inline-flex items-center px-3 sm:px-4 lg:px-6 py-2 sm:py-3 bg-white/90 rounded-full text-xs sm:text-sm font-medium text-green-700 mb-6 sm:mb-8 lg:mb-12 backdrop-blur-sm border border-white/20 shadow-lg">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 sm:mr-3 animate-pulse"></span>
              Free for all students
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-poppins font-bold text-gray-800 mb-4 sm:mb-6 lg:mb-8 leading-tight">
              Your Secure Space for
              <br />
              <span className="text-gradient mt-1 sm:mt-2 block">Notes & Knowledge</span>
            </h2>
            
            <p className="text-base sm:text-lg lg:text-xl xl:text-2xl text-gray-600 mb-6 sm:mb-8 lg:mb-12 max-w-3xl lg:max-w-4xl mx-auto leading-relaxed px-4 sm:px-0">
              Study Vault is a student-focused platform to securely store, share, and discover academic resources — completely free for all students.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 lg:gap-6 mb-8 sm:mb-12 lg:mb-16 px-4 sm:px-0">
              <Link to="/register" className="btn-primary text-sm sm:text-base lg:text-lg w-full sm:w-auto">
                <span className="mr-2 sm:mr-3">🚀</span>
                Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary text-sm sm:text-base lg:text-lg w-full sm:w-auto">
                <span className="mr-2 sm:mr-3">👤</span>
                Login
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-8 lg:space-x-12 text-xs sm:text-sm text-gray-500">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 sm:mr-3"></span>
                No credit card required
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-400 rounded-full mr-2 sm:mr-3"></span>
                100% Free forever
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-purple-400 rounded-full mr-2 sm:mr-3"></span>
                Secure & Private
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-12 sm:py-16 lg:py-24 xl:py-32 bg-white">
        <div className="max-w-6xl lg:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-poppins font-bold text-gray-800 mb-4 sm:mb-6">
              Everything you need to
              <span className="text-gradient"> succeed</span>
            </h3>
            <p className="text-base sm:text-lg lg:text-xl xl:text-2xl text-gray-600 max-w-2xl lg:max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
              Powerful features designed specifically for students to organize, share, and discover academic resources.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-12">
            <div className="feature-card text-center p-6 sm:p-8">
              <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-2xl lg:rounded-3xl flex items-center justify-center mb-6 sm:mb-8 mx-auto">
                <svg className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              </div>
              <h4 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6">Secure Storage</h4>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed">
                Upload and organize your notes, assignments, and study materials with enterprise-grade security.
              </p>
            </div>

            <div className="feature-card text-center p-6 sm:p-8">
              <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded-2xl lg:rounded-3xl flex items-center justify-center mb-6 sm:mb-8 mx-auto">
                <svg className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
              </div>
              <h4 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6">Smart Sharing</h4>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed">
                Collaborate with classmates by sharing resources within study groups or make them publicly available.
              </p>
            </div>

            <div className="feature-card text-center p-6 sm:p-8">
              <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 bg-gradient-to-r from-purple-400 to-purple-600 rounded-2xl lg:rounded-3xl flex items-center justify-center mb-6 sm:mb-8 mx-auto">
                <svg className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h4 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6">Discover Resources</h4>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed">
                Find trending study materials, notes from top students, and resources recommended by your peers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 sm:py-12 lg:py-16">
        <div className="max-w-6xl lg:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center mb-6 sm:mb-8">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-base sm:text-lg">S</span>
              </div>
              <span className="text-lg sm:text-xl lg:text-2xl font-semibold">Study Vault</span>
            </div>
          </div>
          <div className="text-center text-gray-400 text-sm sm:text-base lg:text-lg">
            <p>© 2025 Study Vault. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
