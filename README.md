# 📚 Study Vault - Your Secure Space for Notes & Knowledge

[![React](https://img.shields.io/badge/React-18.2.0-blue.svg)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4.0-purple.svg)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.0-teal.svg)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-10.13.0-orange.svg)](https://firebase.google.com)
[![Supabase](https://img.shields.io/badge/Supabase-2.45.0-green.svg)](https://supabase.com)

> **Study Vault** is a comprehensive, student-focused platform that provides a secure space for storing, sharing, and discovering academic resources. Built with modern web technologies, it offers seamless file management, collaborative tutoring features, and personalized content discovery - all completely free for students.

## 🌟 Key Features

### 📁 **Secure File Management**
- **Multi-format Support**: Upload and preview PDFs, images, documents, and text files
- **Real-time Preview**: Advanced PDF viewer with page navigation and zoom controls
- **Smart Organization**: Categorize files by subject, institution, and academic year
- **Drag & Drop Interface**: Intuitive file upload with progress tracking
- **Metadata Management**: Rich tagging system with custom descriptions

### 🎯 **Personalized Discovery**
- **Smart Filtering**: AI-powered recommendations based on your institution and academic year
- **Advanced Search**: Filter by subject, file type, institution, and upload date
- **Trending Content**: Discover popular study materials from your peers
- **Bookmark System**: Save important resources for quick access

### 🤝 **Collaborative Tutoring Platform**
- **Q&A System**: Ask doubts and get answers from fellow students
- **Real-time Discussions**: Interactive comment system with timestamps
- **Subject-wise Categories**: Organize questions by academic subjects
- **Resolution Tracking**: Mark questions as resolved with helpful answers
- **Peer Recognition**: Upvote helpful answers and contributors

### 🔐 **Security & Privacy**
- **Firebase Authentication**: Secure login with email/password and Google OAuth
- **Role-based Access**: Private uploads vs. public sharing options
- **Data Encryption**: All files stored with enterprise-grade security
- **Session Management**: Persistent login with secure token handling

## 🏗️ Architecture Overview

### **Frontend Technology Stack**
```
React 19.1.1          - Modern UI library with hooks and context
Vite 7.1.2             - Ultra-fast build tool and dev server
TailwindCSS 4.1.12     - Utility-first CSS framework
React Router DOM 7.8.2 - Client-side routing with nested routes
React PDF 10.1.0       - PDF viewing and rendering
PDF.js 5.4.149         - PDF processing and text extraction
```

### **Backend Services**
```
Firebase 12.1.0        - Authentication and Firestore database
Supabase 2.56.1        - File storage and edge functions
```

### **Development Tools**
```
ESLint 9.33.0          - Code linting with React-specific rules
PostCSS 8.5.6          - CSS processing and optimization
Autoprefixer 10.4.21   - CSS vendor prefixing
```

## 📂 Project Structure

```
study-vault/
├── public/                          # Static assets
│   ├── fvcn.png                    # Favicon and app icons
│   ├── profile.jpeg                # Default profile image
│   └── index.html                  # Template HTML file
│
├── src/
│   ├── components/                  # Reusable UI components
│   │   └── ui/
│   │       ├── FilePreview.jsx     # Multi-format file preview component
│   │       ├── PreviewModal.jsx    # Modal wrapper for file previews
│   │       └── ProtectedRoute.jsx  # Authentication guard component
│   │
│   ├── constants/
│   │   └── routes.js               # Application route definitions
│   │
│   ├── context/
│   │   └── AuthContext.jsx         # Global authentication state management
│   │
│   ├── hooks/
│   │   └── useAuth.js              # Custom authentication hook
│   │
│   ├── pages/
│   │   ├── auth/                   # Authentication pages
│   │   │   ├── Login.jsx           # User login form with validation
│   │   │   ├── Register.jsx        # User registration with profile setup
│   │   │   └── ForgotPassword.jsx  # Password reset functionality
│   │   │
│   │   ├── dashboard/              # Protected dashboard pages
│   │   │   ├── DashboardHome.jsx   # Main dashboard with navigation
│   │   │   ├── Upload.jsx          # File upload interface with metadata
│   │   │   ├── Browse.jsx          # File discovery and filtering
│   │   │   ├── MyNotes.jsx         # Personal file management
│   │   │   ├── Bookmarks.jsx       # Saved resources (placeholder)
│   │   │   │
│   │   │   └── tutoring/           # Collaborative tutoring features
│   │   │       ├── TutoringHome.jsx    # Main tutoring hub with tabs
│   │   │       ├── AskDoubt.jsx        # Question submission form
│   │   │       ├── ViewDoubts.jsx      # Browse and filter questions
│   │   │       ├── MyDoubts.jsx        # Personal question management
│   │   │       └── DoubtDetails.jsx    # Question detail with answers
│   │   │
│   │   └── landing/
│   │       └── LandingPage.jsx     # Public marketing page
│   │
│   ├── services/                   # API and external service integrations
│   │   ├── authService.js          # Firebase authentication methods
│   │   ├── firebase.js             # Firebase configuration and initialization
│   │   ├── supabase.js             # Supabase client configuration
│   │   ├── uploadService.js        # File upload and management service
│   │   ├── tutoringService.js      # Q&A platform backend service
│   │   └── userService.js          # User profile management
│   │
│   ├── App.jsx                     # Main application component with routing
│   ├── App.css                     # Global application styles
│   ├── main.jsx                    # Application entry point
│   └── index.css                   # Global CSS with Tailwind imports
│
├── Configuration Files
├── eslint.config.js                # ESLint configuration for code quality
├── postcss.config.cjs              # PostCSS configuration for CSS processing
├── tailwind.config.js              # TailwindCSS configuration and theming
├── vite.config.js                  # Vite build tool configuration
├── vercel.json                     # Vercel deployment configuration
└── package.json                    # Dependencies and npm scripts
```

## 🔧 Core Components Deep Dive

### **Authentication System (`/src/services/authService.js`)**
```javascript
Features:
- Email/password registration and login
- Google OAuth integration
- Password reset via email
- Persistent session management
- Browser local storage persistence
- Automatic token refresh
```

### **File Management System (`/src/services/uploadService.js`)**
```javascript
Capabilities:
- Multi-format file upload (PDF, images, docs, text)
- Real-time upload progress tracking
- Automatic file type detection
- Metadata extraction and storage
- Firestore database integration
- Supabase storage backend
- File size optimization
- Error handling and retry logic
```

### **Tutoring Platform (`/src/services/tutoringService.js`)**
```javascript
Features:
- Question submission with rich metadata
- Answer posting and threading
- Real-time answer notifications
- Question resolution tracking
- Subject-based categorization
- Institution-based filtering
- Timestamp formatting and sorting
- Error handling with user feedback
```

### **User Profile Management (`/src/services/userService.js`)**
```javascript
Functionality:
- Profile creation and updates
- Institution and academic year tracking
- User preference storage
- Profile picture management
- Privacy settings control
```

## 🎨 Design System & UI Components

### **Color Palette (Tailwind Configuration)**
```css
Primary Colors:
- Deep Teal: #085664       - Primary brand color
- Secondary Teal: #2A6B77  - Secondary brand color
- Aqua Accent: #29D2DE     - Accent and highlight color
- Sky Accent: #40BCDE      - Button and link color
- Royal Blue: #4C99E3      - Information and success states

Supporting Colors:
- Light Blue Tint: #65B7DA - Subtle backgrounds
- Dark Background: #0B1417 - Dark mode support
```

### **Typography System**
```css
Font Families:
- Inter: Primary body text, high readability
- Poppins: Headings and branding, modern sans-serif

Font Weights:
- 400 (normal): Body text and descriptions
- 500 (medium): Subheadings and buttons
- 600 (semibold): Section headings
- 700 (bold): Page titles and emphasis
```

### **Responsive Breakpoints**
```css
- sm: 640px and up   - Mobile landscape
- md: 768px and up   - Tablet portrait
- lg: 1024px and up  - Tablet landscape/small desktop
- xl: 1280px and up  - Desktop
- 2xl: 1536px and up - Large desktop
```

## 🚀 Getting Started

### **Prerequisites**
```bash
Node.js 18.0.0 or higher
npm 9.0.0 or higher
Git for version control
```

### **Environment Setup**
1. **Clone the repository**
```bash
git clone https://github.com/harshit81201/study_vault.git
cd study_vault/study-vault
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Variables**
Create a `.env` file in the root directory:
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Firebase Setup**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Email/Password and Google)
   - Create Firestore database
   - Add your domain to authorized domains

5. **Supabase Setup**
   - Create a Supabase project at [Supabase](https://supabase.com)
   - Create a storage bucket named `studyvault-files`
   - Configure storage policies for authenticated access

### **Development Commands**
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

## 📱 Feature-by-Feature Guide

### **1. User Authentication & Onboarding**

**Registration Process:**
- Email validation with real-time feedback
- Password strength requirements
- Institution selection from predefined list
- Academic year and course selection
- Profile picture upload (optional)
- Email verification (optional setup)

**Login Experience:**
- Email/password authentication
- Google OAuth integration
- "Remember me" functionality
- Password reset flow
- Automatic redirect to dashboard
- Session persistence across browser closes

### **2. Dashboard & Navigation**

**Desktop Layout:**
- Fixed sidebar with main navigation
- Breadcrumb navigation
- Search bar in header
- Profile dropdown menu
- Notification center (future feature)

**Mobile Responsive:**
- Collapsible hamburger menu
- Horizontal scroll navigation tabs
- Touch-friendly button sizes
- Optimized touch targets
- Swipe gestures support

### **3. File Upload & Management**

**Upload Interface:**
- Drag and drop zone with visual feedback
- File type validation and size limits
- Real-time upload progress with cancel option
- Metadata form with auto-suggestions
- Preview generation before upload
- Batch upload capabilities

**File Organization:**
- Subject-based categorization
- Institution and year filtering
- Custom tagging system
- Search functionality
- Sort by date, popularity, or relevance
- Folder-like organization (future feature)

### **4. File Preview System**

**Supported Formats:**
- **PDFs:** Full page rendering with navigation
- **Images:** High-quality display with zoom
- **Text Files:** Syntax highlighting for code
- **Documents:** Basic text extraction preview

**Preview Features:**
- Zoom controls and full-screen mode
- Page navigation for multi-page documents
- Text search within documents
- Download original file option
- Share link generation
- Print functionality

### **5. Tutoring & Q&A Platform**

**Question Submission:**
- Rich text editor for formatting
- Subject categorization
- Institution visibility settings
- Urgency level indicators
- Attachment support
- Anonymous posting option

**Answer System:**
- Threaded reply structure
- Upvoting and downvoting
- Best answer selection
- Real-time notifications
- Comment editing and deletion
- Reputation scoring (future feature)

**Moderation Tools:**
- Report inappropriate content
- Community guidelines enforcement
- Automated spam detection
- Moderator review queue

## 🔒 Security & Privacy Features

### **Data Protection**
- All uploaded files encrypted at rest
- HTTPS encryption for data in transit
- Secure API endpoints with authentication
- Regular security audits and updates
- GDPR compliance measures
- Data anonymization options

### **User Privacy Controls**
- Private vs. public file sharing
- Institution-only visibility settings
- Anonymous question posting
- Profile privacy controls
- Data export functionality
- Account deletion with data removal

### **Authentication Security**
- Secure password hashing
- JWT token management
- Session timeout handling
- Multi-factor authentication (future)
- Suspicious activity detection
- Password policy enforcement

## 🎯 Performance Optimizations

### **Frontend Performance**
- Code splitting with React.lazy()
- Image optimization and lazy loading
- Virtual scrolling for large lists
- Memoized components with React.memo
- Optimized bundle size with tree shaking
- Progressive Web App capabilities

### **Backend Optimizations**
- Firestore query optimization
- Indexed database fields
- Caching strategies with service workers
- CDN integration for static assets
- Supabase edge functions
- Real-time updates with WebSockets

## 🛠️ Development Workflow

### **Code Quality Standards**
```javascript
// ESLint Configuration
- React hooks rules enforcement
- Import/export best practices
- Unused variable detection
- Consistent code formatting
- JSX accessibility guidelines
```

### **Git Workflow**
```bash
# Feature development
git checkout -b feature/feature-name
git commit -m "feat: add new feature"
git push origin feature/feature-name

# Bug fixes
git checkout -b fix/bug-description
git commit -m "fix: resolve issue with component"
git push origin fix/bug-description
```

### **Deployment Process**
- Automatic builds on push to main
- Environment-specific configurations
- Build optimization for production
- Asset compression and minification
- CDN deployment for static assets
- Database migration handling

## 📊 Analytics & Monitoring

### **User Analytics (Future Implementation)**
- File upload and download statistics
- User engagement metrics
- Popular content tracking
- Search query analysis
- Performance monitoring
- Error tracking and reporting

### **Performance Metrics**
- Page load times monitoring
- API response time tracking
- User interaction analytics
- Conversion funnel analysis
- Mobile usage patterns
- Feature adoption rates

## 🤝 Contributing Guidelines

### **Development Setup**
1. Fork the repository
2. Create a feature branch
3. Follow coding standards
4. Write tests for new features
5. Update documentation
6. Submit pull request with description

### **Code Review Process**
- All changes require peer review
- Automated testing must pass
- Documentation updates required
- Performance impact assessment
- Security review for sensitive changes

## 📚 API Documentation

### **Authentication Endpoints**
```javascript
// User Registration
POST /auth/register
{
  email: string,
  password: string,
  profile: {
    fullName: string,
    institution: string,
    academicYear: string
  }
}

// User Login
POST /auth/login
{
  email: string,
  password: string
}
```

### **File Management Endpoints**
```javascript
// Upload File
POST /api/upload
Headers: { Authorization: Bearer <token> }
Body: FormData with file and metadata

// Get User Files
GET /api/files/user
Headers: { Authorization: Bearer <token> }
Query: { limit, offset, subject, type }
```

### **Tutoring Platform Endpoints**
```javascript
// Submit Question
POST /api/doubts
{
  title: string,
  description: string,
  subject: string,
  askerInstitution: string
}

// Get Questions
GET /api/doubts
Query: { subject, status, limit, offset }
```

## 🚀 Future Roadmap

### **Phase 1: Enhanced Features**
- [ ] Advanced search with filters
- [ ] File collaboration tools
- [ ] Mobile app development
- [ ] Offline functionality
- [ ] Advanced PDF annotations

### **Phase 2: AI Integration**
- [ ] Smart content recommendations
- [ ] Automated question categorization
- [ ] Content quality scoring
- [ ] Plagiarism detection
- [ ] Study material summarization

### **Phase 3: Community Features**
- [ ] Study groups and rooms
- [ ] Live tutoring sessions
- [ ] Gamification system
- [ ] Achievement badges
- [ ] Leaderboards and rankings

## 📞 Support & Contact

### **Technical Support**
- GitHub Issues: [Report bugs and feature requests](https://github.com/harshit81201/study_vault/issues)
- Documentation: [Detailed guides and tutorials](https://github.com/harshit81201/study_vault/wiki)
- Community Forum: [Connect with other users](https://github.com/harshit81201/study_vault/discussions)

### **Contributing**
- Contributing Guide: [How to contribute](CONTRIBUTING.md)
- Code of Conduct: [Community guidelines](CODE_OF_CONDUCT.md)
- Development Setup: [Local development guide](DEVELOPMENT.md)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for students, by students. Study Vault - Your secure space for academic success!**+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
