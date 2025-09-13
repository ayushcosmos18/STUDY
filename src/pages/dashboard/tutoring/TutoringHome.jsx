import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import AskDoubt from './AskDoubt';
import ViewDoubts from './ViewDoubts';
import MyDoubts from './MyDoubts';
import DoubtDetails from './DoubtDetails';


export default function TutoringHome() {
  const location = useLocation();
  
  // Determine active tab from current path
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/ask')) return 'ask';
    if (path.includes('/my-doubts')) return 'my-doubts';
    return 'view'; // default
  };

  const activeTab = getActiveTab();

  const tabClasses = (isActive) => `
    px-4 sm:px-6 py-2 sm:py-3 font-medium rounded-xl transition-all duration-200 text-center text-sm sm:text-base whitespace-nowrap
    ${isActive 
      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25' 
      : 'text-gray-600 hover:text-cyan-600 hover:bg-cyan-50'
    }
  `;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800">
                📚 Tutoring Center
              </h1>
              <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">
                Ask questions, help others, and learn together
              </p>
            </div>
            
            {/* Quick Stats - We'll implement this later */}
            <div className="hidden md:flex items-center space-x-6 text-sm text-gray-500">
              <div className="text-center">
                <div className="font-semibold text-gray-800">Active</div>
                <div>Doubts</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 overflow-x-auto">
            <Link 
              to="/dashboard/tutoring" 
              className={tabClasses(activeTab === 'view')}
            >
              🔍 View Doubts
            </Link>
            <Link 
              to="/dashboard/tutoring/ask" 
              className={tabClasses(activeTab === 'ask')}
            >
              ❓ Ask Doubt
            </Link>
            <Link 
              to="/dashboard/tutoring/my-doubts" 
              className={tabClasses(activeTab === 'my-doubts')}
            >
              📝 My Doubts
            </Link>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Routes>
          <Route index element={<ViewDoubts />} />
          <Route path="ask" element={<AskDoubt />} />
          <Route path="my-doubts" element={<MyDoubts />} />
          <Route path="doubt/:doubtId" element={<DoubtDetails />} /> 
        </Routes>
      </div>
    </div>
  );
}
