// src/constants/routes.js
export const ROUTES = {
  // Public routes
  LANDING: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  
  // Protected routes
  DASHBOARD: "/dashboard",
  UPLOAD: "/dashboard/upload",
  BROWSE: "/dashboard/browse",
  MY_NOTES: "/dashboard/my-notes",
  BOOKMARKS: "/dashboard/bookmarks",
  PROFILE: "/dashboard/profile",
  
  // NEW: Teacher routes
  TEACHERS: "/dashboard/teachers",
  TEACHER_PROFILE: "/dashboard/teachers/:teacherId",
  
  // Tutoring routes
  TUTORING: "/dashboard/tutoring",
  ASK_DOUBT: "/dashboard/tutoring/ask",
  VIEW_DOUBTS: "/dashboard/tutoring/doubts",
  MY_DOUBTS: "/dashboard/tutoring/my-doubts",
  DOUBT_DETAILS: "/dashboard/tutoring/doubt/:id"
};
