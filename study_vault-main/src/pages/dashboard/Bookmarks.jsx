import React from "react";

export default function Bookmarks() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl sm:max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-gray-800 mb-6 sm:mb-8">Bookmarks</h1>
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-6 sm:p-8">
          <p className="text-sm sm:text-base text-gray-600">Your bookmarked resources will appear here.</p>
        </div>
      </div>
    </div>
  );
}
