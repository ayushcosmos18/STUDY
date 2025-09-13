import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { getUserProfile } from '../../../services/userService';
import { createDoubt, generateTitle, SUBJECT_OPTIONS } from '../../../services/tutoringService';

export default function AskDoubt() {
  const [formData, setFormData] = useState({
    subject: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.subject || !formData.description.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (formData.description.trim().length < 10) {
      setError('Please provide a more detailed description (at least 10 characters).');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Get user profile for additional info
      const userProfile = await getUserProfile(currentUser.uid);
      
      // Prepare doubt data
      const doubtData = {
        subject: formData.subject,
        title: generateTitle(formData.description),
        description: formData.description.trim(),
        askedBy: currentUser.uid,
        askerName: userProfile.displayName || userProfile.fullName || currentUser.email.split('@')[0],
        askerInstitution: userProfile.institution || 'Unknown Institution'
      };

      // Create the doubt
      const doubtId = await createDoubt(doubtData);
      
      console.log('Doubt created successfully:', doubtId);
      setSuccess(true);
      
      // Reset form
      setFormData({
        subject: '',
        description: ''
      });

      // Redirect to view doubts after 2 seconds
      setTimeout(() => {
        navigate('/dashboard/tutoring');
      }, 2000);

    } catch (err) {
      console.error('Error creating doubt:', err);
      setError(err.message || 'Failed to create doubt. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (success) {
    return (
      <div className="max-w-lg sm:max-w-xl lg:max-w-2xl mx-auto px-4 sm:px-0">
        <div className="card p-6 sm:p-8 text-center">
          {/* Success Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">
            Doubt Posted Successfully! 🎉
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            Your question has been posted and other students can now help you. 
            You'll be redirected to view all doubts shortly.
          </p>

          <div className="bg-green-50 border border-green-200 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 text-left">
            <p className="text-green-800 text-xs sm:text-sm">
              <strong>What's next?</strong><br />
              • Other students will see your doubt and can provide answers<br />
              • You'll get notifications when someone answers<br />
              • You can mark the best answer as resolved
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard/tutoring')}
            className="btn-primary w-full sm:w-auto text-sm sm:text-base"
          >
            View All Doubts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg sm:max-w-xl lg:max-w-2xl mx-auto px-4 sm:px-0">
      <div className="card p-6 sm:p-8">
        <div className="mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-2">Ask a Doubt</h2>
          <p className="text-sm sm:text-base text-gray-600">
            Get help from fellow students by asking your academic questions
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 sm:mb-6 text-sm sm:text-base">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Subject Selection */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Subject *
            </label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              className="input-field text-sm sm:text-base w-full"
              required
            >
              <option value="">Select a subject</option>
              {SUBJECT_OPTIONS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Describe your doubt *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Explain your question in detail. Include what you've tried and where you're stuck..."
              rows={5}
              className="input-field resize-none text-sm sm:text-base w-full"
              required
              minLength={10}
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs sm:text-sm text-gray-500">
                Minimum 10 characters required
              </p>
              <p className="text-xs sm:text-sm text-gray-400">
                {formData.description.length} characters
              </p>
            </div>
          </div>

          {/* Guidelines */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 sm:p-4">
            <h4 className="font-medium text-blue-800 mb-2 text-sm sm:text-base">💡 Tips for getting better help:</h4>
            <ul className="text-blue-700 text-xs sm:text-sm space-y-1">
              <li>• Be specific about what you're struggling with</li>
              <li>• Include relevant context (chapter, topic, etc.)</li>
              <li>• Mention what you've already tried</li>
              <li>• Use clear and simple language</li>
            </ul>
          </div>

          {/* Submit Button */}
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard/tutoring')}
              className="btn-secondary flex-1 text-sm sm:text-base"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.subject || !formData.description.trim()}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                  Posting...
                </div>
              ) : (
                'Post Doubt'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
