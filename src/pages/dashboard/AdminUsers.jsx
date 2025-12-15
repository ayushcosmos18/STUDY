// src/pages/dashboard/AdminUsers.jsx
import React, { useState, useEffect } from "react";
import { getAllUsers, banUser, unbanUser, deleteUserData } from "../../services/adminService";
import { useAuth } from "../../hooks/useAuth";
import { getUserProfile } from "../../services/userService";
import { useNavigate } from "react-router-dom";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Security Check: Only allow 'admin' role
  useEffect(() => {
    const checkAdmin = async () => {
      if (currentUser) {
        const profile = await getUserProfile(currentUser.uid);
        if (profile?.role === 'admin') {
          setIsAdmin(true);
          fetchUsers();
        } else {
          navigate('/dashboard'); // Kick out non-admins
        }
      }
    };
    checkAdmin();
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBanToggle = async (user) => {
    if (!window.confirm(`Are you sure you want to ${user.isBanned ? 'unban' : 'ban'} ${user.email}?`)) return;
    
    try {
      if (user.isBanned) {
        await unbanUser(user.email);
      } else {
        await banUser(user.email);
      }
      // Refresh list
      fetchUsers();
    } catch (error) {
      alert("Action failed: " + error.message);
    }
  };

  const handleWipeData = async (user) => {
    const confirmStr = prompt(`WARNING: This will PERMANENTLY DELETE all data for ${user.displayName}. \n\nType "DELETE" to confirm:`);
    if (confirmStr !== "DELETE") return;

    try {
      await deleteUserData(user.id);
      alert("User data wiped successfully.");
      fetchUsers(); // They will disappear from the list since profile is gone
    } catch (error) {
      alert("Wipe failed: " + error.message);
    }
  };

  if (!isAdmin && loading) return null; // Or a spinner

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
            <p className="text-gray-500 text-sm">Strict Admin Console</p>
          </div>
          <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
            Total Users: {users.length}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                          {(user.displayName || user.email || "?")[0].toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.displayName || "No Name"}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 
                          user.role === 'teacher' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                        {user.role || 'student'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.isBanned ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Banned
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-50 text-green-800">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      {user.role !== 'admin' && ( // Prevent banning yourself
                        <>
                          <button 
                            onClick={() => handleBanToggle(user)}
                            className={`${user.isBanned ? 'text-green-600 hover:text-green-900' : 'text-orange-600 hover:text-orange-900'}`}
                          >
                            {user.isBanned ? "Unban" : "Ban"}
                          </button>
                          <button 
                            onClick={() => handleWipeData(user)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Wipe Data
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}