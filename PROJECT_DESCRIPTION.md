# Study Vault - React Study Materials Sharing Platform

## Project Overview
Study Vault is a comprehensive React-based web application designed for students to share, upload, and manage study materials. The platform serves both K-12 school students and college/university students with personalized experiences based on their academic level and interests.

## File Structure
```
study-vault/
├── Configuration Files
│   ├── eslint.config.js          # ESLint configuration for code quality
│   ├── package.json              # Project dependencies and scripts
│   ├── postcss.config.cjs        # PostCSS configuration for Tailwind
│   ├── tailwind.config.js        # Tailwind CSS configuration with custom colors
│   ├── vite.config.js            # Vite build tool configuration
│   ├── index.html                # HTML entry point
│   └── .gitignore                # Git ignore rules
│
├── public/
│   ├── index.html                # Static HTML (empty)
│   ├── logo.png                  # App logo
│   └── vite.svg                  # Vite logo
│
└── src/
    ├── App.jsx                   # Main app component with routing
    ├── App.css                   # Legacy CSS (minimal usage)
    ├── index.css                 # Global CSS with Tailwind imports
    ├── main.jsx                  # React app entry point
    │
    ├── assets/
    │   └── react.svg             # React logo
    │
    ├── components/ui/
    │   ├── EmailVerificationGuard.jsx    # Email verification wrapper
    │   └── ProtectedRoute.jsx            # Route protection component
    │
    ├── constants/
    │   └── routes.js             # Centralized route definitions
    │
    ├── context/
    │   └── AuthContext.jsx       # Global authentication context
    │
    ├── hooks/
    │   └── useAuth.js            # Custom hook for auth context
    │
    ├── pages/
    │   ├── auth/
    │   │   ├── ForgotPassword.jsx        # Password reset page
    │   │   ├── Login.jsx                 # User login page
    │   │   └── Register.jsx              # Multi-step registration
    │   │
    │   ├── dashboard/
    │   │   ├── Bookmarks.jsx             # Bookmarked materials
    │   │   ├── Browse.jsx                # Browse all materials
    │   │   ├── DashboardHome.jsx         # Main dashboard
    │   │   ├── Groups.jsx                # Study groups (coming soon)
    │   │   ├── MyNotes.jsx               # User's uploaded materials
    │   │   └── Upload.jsx                # File upload interface
    │   │
    │   └── landing/
    │       └── LandingPage.jsx           # Public homepage
    │
    └── services/
        ├── authService.js        # Firebase authentication functions
        ├── firebase.js           # Firebase configuration and initialization
        ├── supabase.js          # Supabase client configuration
        ├── uploadService.js     # File upload and storage functions
        └── userService.js       # User profile management
```

## Technology Stack

### Frontend Framework
- **React 19.1.1** - Main UI framework
- **React Router DOM 7.8.2** - Client-side routing
- **Vite** - Build tool and development server

### Styling
- **Tailwind CSS 4.1.12** - Utility-first CSS framework
- **Custom CSS Components** - Button styles, cards, form inputs
- **Google Fonts** - Inter (body text) and Poppins (headings)
- **Gradient Design System** - Cyan to blue color scheme

### Backend Services
- **Firebase Authentication** - User registration, login, email verification
- **Firebase Firestore** - User profiles and metadata storage
- **Supabase Storage** - File upload and storage system
- **Google OAuth** - Social login integration

### Development Tools
- **ESLint** - Code linting and quality assurance
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

## Key Features & Components

### Authentication System
1. **Multi-step Registration** (`Register.jsx`)
   - Step 1: Email/password creation with validation
   - Step 2: Academic information (institution, student type, subjects)
   - Conditional fields based on student type (K-12 vs College)
   - Email verification requirement
   - Field tooltips for user guidance

2. **Login System** (`Login.jsx`)
   - Email/password authentication
   - Google OAuth integration
   - Error handling with user-friendly messages

3. **Password Recovery** (`ForgotPassword.jsx`)
   - Email-based password reset

### Dashboard Features
1. **File Upload System** (`Upload.jsx`)
   - Drag-and-drop file upload
   - File metadata (title, description, subject, tags)
   - Public/private sharing options
   - Progress tracking during upload
   - Integration with user profile for personalization

2. **Browse Materials** (`Browse.jsx`)
   - Personalized content based on user profile
   - Filter between personalized and all content
   - Download functionality
   - Date formatting and user-friendly display

3. **Personal Notes** (`MyNotes.jsx`)
   - View user's uploaded materials
   - Download and manage personal files

### Security & Access Control
1. **Protected Routes** (`ProtectedRoute.jsx`)
   - Authentication verification
   - Automatic redirect to login for unauthenticated users
   - Loading states during auth verification

2. **Email Verification Guard** (`EmailVerificationGuard.jsx`)
   - Blocks access until email is verified
   - Resend verification with cooldown timer
   - Manual refresh status checking

### User Management
1. **User Profiles** (`userService.js`)
   - Firestore-based profile storage
   - Academic information tracking
   - Subject interests for personalization

2. **Authentication Context** (`AuthContext.jsx`)
   - Global state management for auth
   - Loading states and auth readiness tracking

## Database Schema

### Firestore Collections
```javascript
// users/{userId}
{
  email: string,
  institution: string,
  studentType: "school" | "college",
  academicYear?: string,      // For college students
  schoolClass?: string,       // For school students  
  subjectInterests: string,   // Comma-separated subjects
  displayName: string,
  fullName: string,
  emailVerified: boolean,
  profileCreated: boolean,
  createdAt: timestamp,
  updatedAt: timestamp
}

// uploads/{uploadId}
{
  title: string,
  description: string,
  subject: string,
  tags: string,
  fileName: string,
  fileSize: number,
  uploadedBy: string,         // userId
  uploaderName: string,
  uploaderInstitution: string,
  isPublic: boolean,
  downloadUrl: string,
  storagePath: string,
  uploadedAt: timestamp
}
```

### Supabase Storage
- **Bucket**: `studyvault-files`
- **File naming**: `{timestamp}_{randomId}_{sanitizedFileName}`
- **Public access**: Configurable per file

## Styling System

### Color Palette
```javascript
// Custom Tailwind colors
'deep-teal': '#085664',
'secondary-teal': '#2A6B77', 
'aqua-accent': '#29D2DE',
'sky-accent': '#40BCDE',
'royal-blue': '#4C99E3',
'light-blue-tint': '#65B7DA',
'dark-bg': '#0B1417'
```

### Component Classes
```css
.btn-primary      // Gradient cyan-to-blue buttons with hover effects
.btn-secondary    // White buttons with teal borders
.card            // White rounded cards with shadows
.input-field     // Consistent form input styling
.feature-card    // Landing page feature cards
.text-gradient   // Gradient text effects
```

## Environment Variables Required
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Key Architectural Decisions

1. **Hybrid Backend Approach**
   - Firebase for authentication and user data
   - Supabase for file storage
   - Leverages strengths of both platforms

2. **Component-Based Architecture**
   - Reusable UI components
   - Service layer separation
   - Context-based state management

3. **Student-Centric Design**
   - Conditional forms based on education level
   - Personalized content recommendations
   - Academic institution grouping

4. **Security-First Approach**
   - Email verification mandatory
   - Protected routes with multiple guards
   - Proper error handling and validation

## Development Commands
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

This project demonstrates modern React development practices with a focus on educational technology, user experience, and secure file sharing among students.
