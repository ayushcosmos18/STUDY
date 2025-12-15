// src/App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ROUTES } from "./constants/routes";

// Page Imports
import LandingPage from "./pages/landing/LandingPage";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import DashboardHome from "./pages/dashboard/DashboardHome";
import Upload from "./pages/dashboard/Upload";
import Browse from "./pages/dashboard/Browse";
import MyNotes from "./pages/dashboard/MyNotes";
import Bookmarks from "./pages/dashboard/Bookmarks";
import TutoringHome from "./pages/dashboard/tutoring/TutoringHome";
import ProfileUpdate from "./pages/dashboard/ProfileUpdate";
import Teachers from "./pages/dashboard/Teachers";
import TeacherProfile from "./pages/dashboard/TeacherProfile";
import Notifications from "./pages/dashboard/Notifications";
import AdminUsers from "./pages/dashboard/AdminUsers"; // <--- Admin Page

// Component Imports
import ProtectedRoute from "./components/ui/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path={ROUTES.LANDING} element={<LandingPage />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.REGISTER} element={<Register />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />

          {/* Protected Dashboard Routes Wrapped in Layout */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path={ROUTES.DASHBOARD} element={<DashboardHome />} />
            
            {/* New Features */}
            <Route path="/dashboard/notifications" element={<Notifications />} />
            <Route path="/dashboard/admin" element={<AdminUsers />} />
            
            <Route path="/dashboard/upload" element={<Upload />} />
            <Route path="/dashboard/browse" element={<Browse />} />
            <Route path="/dashboard/my-notes" element={<MyNotes />} />
            <Route path="/dashboard/bookmarks" element={<Bookmarks />} />
            
            {/* Tutoring (Has nested routes internally) */}
            <Route path="/dashboard/tutoring/*" element={<TutoringHome />} />
            
            <Route path="/dashboard/profile" element={<ProfileUpdate />} />
            <Route path="/dashboard/teachers" element={<Teachers />} />
            <Route path="/dashboard/teachers/:teacherId" element={<TeacherProfile />} />
          </Route>

          {/* Fallback redirect */}
          <Route path="*" element={<Navigate to={ROUTES.LANDING} replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}