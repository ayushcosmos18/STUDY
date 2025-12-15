// src/pages/dashboard/Notifications.jsx
import React, { useState, useEffect } from "react";
import { getUserNotifications, updateNotificationStatus } from "../../services/notificationService";
import { grantAccess } from "../../services/uploadService";
import { useAuth } from "../../hooks/useAuth";
import UserProfileModal from "../../components/ui/UserProfileModal";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Profile Modal State
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
    }
  }, [currentUser]);

  const fetchNotifications = async () => {
    try {
      const data = await getUserNotifications(currentUser.uid);
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (notification, action) => {
    try {
      if (action === "approved") {
        await grantAccess(notification.fileId, notification.fromUser);
      }
      await updateNotificationStatus(notification.id, action);
      
      setNotifications(prev => prev.map(n => 
        n.id === notification.id ? { ...n, status: action, read: true } : n
      ));
    } catch (error) {
      console.error("Action failed:", error);
      alert("Failed to process request.");
    }
  };

  const openUserProfile = (userId) => {
    setSelectedUserId(userId);
    setProfileModalOpen(true);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Just now";
    return timestamp.toDate ? timestamp.toDate().toLocaleDateString() : new Date(timestamp).toLocaleDateString();
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Notifications</h1>
        
        {notifications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔔</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
            <p className="text-gray-500 mt-1">No new notifications to check.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map(notif => (
              <div 
                key={notif.id} 
                className={`bg-white p-5 rounded-2xl shadow-sm border transition-all hover:shadow-md ${
                  notif.read ? 'border-gray-100' : 'border-blue-100 bg-blue-50/30'
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  
                  {/* Left Side: Avatar & Text */}
                  <div className="flex items-start gap-4">
                    {/* User Avatar Initials */}
                    <div 
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-blue-400 transition-all"
                      onClick={() => openUserProfile(notif.fromUser)}
                      title="View Profile"
                    >
                      {(notif.fromUserName || "U")[0].toUpperCase()}
                    </div>

                    <div>
                      <div className="text-gray-800 text-base">
                        <button 
                          onClick={() => openUserProfile(notif.fromUser)}
                          className="font-bold hover:text-blue-600 hover:underline decoration-blue-300 transition-colors"
                        >
                          {notif.fromUserName}
                        </button>
                        <span className="text-gray-600"> requested access to </span>
                        <span className="font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded text-sm">
                          {notif.fileName}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 font-medium">{formatDate(notif.createdAt)}</p>
                    </div>
                  </div>

                  {/* Right Side: Actions */}
                  {notif.status === 'pending' ? (
                    <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
                      <button 
                        onClick={() => handleAction(notif, 'rejected')}
                        className="flex-1 sm:flex-none px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 hover:text-gray-900 text-sm font-medium transition-colors"
                      >
                        Deny
                      </button>
                      <button 
                        onClick={() => handleAction(notif, 'approved')}
                        className="flex-1 sm:flex-none px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 text-sm font-medium transition-all"
                      >
                        Approve
                      </button>
                    </div>
                  ) : (
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      notif.status === 'approved' 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}>
                      {notif.status === 'approved' ? '✓ Approved' : '✕ Denied'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Profile Modal */}
      <UserProfileModal 
        isOpen={profileModalOpen} 
        onClose={() => setProfileModalOpen(false)} 
        userId={selectedUserId} 
      />
    </div>
  );
}