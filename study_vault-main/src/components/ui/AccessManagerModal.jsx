// src/components/ui/AccessManagerModal.jsx
import React, { useState, useEffect } from "react";
import { getFileRequests, updateNotificationStatus } from "../../services/notificationService";
import { grantAccess, revokeAccess } from "../../services/uploadService";
import { getUserProfile } from "../../services/userService";

export default function AccessManagerModal({ isOpen, onClose, file }) {
  const [activeTab, setActiveTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [allowedUsers, setAllowedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && file) {
      fetchData();
    }
  }, [isOpen, file]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Pending Requests
      const pending = await getFileRequests(file.id);
      setRequests(pending);

      // 2. Fetch Allowed Users Details
      if (file.allowedUsers && file.allowedUsers.length > 0) {
        const userPromises = file.allowedUsers.map(uid => getUserProfile(uid).then(p => ({ uid, ...p })));
        const users = await Promise.all(userPromises);
        setAllowedUsers(users.filter(u => u)); // Filter out nulls
      } else {
        setAllowedUsers([]);
      }
    } catch (error) {
      console.error("Error fetching access data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (req) => {
    try {
      await grantAccess(file.id, req.fromUser);
      await updateNotificationStatus(req.id, "approved");
      // Refresh data
      fetchData();
    } catch (error) {
      console.error("Approval failed:", error);
    }
  };

  const handleDeny = async (reqId) => {
    try {
      await updateNotificationStatus(reqId, "rejected");
      setRequests(prev => prev.filter(r => r.id !== reqId));
    } catch (error) {
      console.error("Denial failed:", error);
    }
  };

  const handleRevoke = async (userId) => {
    if(!window.confirm("Remove access for this user?")) return;
    try {
      await revokeAccess(file.id, userId);
      setAllowedUsers(prev => prev.filter(u => u.uid !== userId));
    } catch (error) {
      console.error("Revoke failed:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800">Manage Access</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'requests' ? 'text-cyan-600 border-b-2 border-cyan-500' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('requests')}
          >
            Pending Requests ({requests.length})
          </button>
          <button
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'allowed' ? 'text-cyan-600 border-b-2 border-cyan-500' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('allowed')}
          >
            Who has access ({allowedUsers.length})
          </button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="text-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mx-auto"></div></div>
          ) : (
            <>
              {activeTab === 'requests' && (
                <div className="space-y-4">
                  {requests.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">No pending requests.</p>
                  ) : (
                    requests.map(req => (
                      <div key={req.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                        <div>
                          <p className="font-medium text-gray-800">{req.fromUserName || "Unknown User"}</p>
                          <p className="text-xs text-gray-500">Requested access</p>
                        </div>
                        <div className="flex space-x-2">
                          <button onClick={() => handleApprove(req)} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </button>
                          <button onClick={() => handleDeny(req.id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'allowed' && (
                <div className="space-y-4">
                  {allowedUsers.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">No specific users have been granted access.</p>
                  ) : (
                    allowedUsers.map(user => (
                      <div key={user.uid} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-cyan-100 rounded-full flex items-center justify-center text-cyan-700 font-bold">
                            {(user.displayName || "U")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{user.displayName || "User"}</p>
                            <p className="text-xs text-gray-500">{user.institution || "Student"}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleRevoke(user.uid)} 
                          className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1 border border-red-200 rounded-lg hover:bg-red-50"
                        >
                          Revoke
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}