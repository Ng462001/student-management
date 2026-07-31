import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Courses from './pages/Courses';
import Academics from './pages/Academics';
import Notices from './pages/Notices';
import Fees from './pages/Fees';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';

// Route helper to block authenticated users from accessing Login/Register
const PublicRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (user) {
    return isAdmin() ? <Navigate to="/admin" replace /> : <Navigate to="/profile" replace />;
  }

  return children;
};

// Route helper to enforce that Admin stays out of student course/bulletin catalog
const AdminRestrictedRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return null;
  if (user && isAdmin()) {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

// Route helper for authenticated users (both Admin and Student)
const AuthenticatedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route helper to protect student-only routes
const StudentRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin()) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

// Route helper to protect admin-only route
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/profile" replace />;
  }

  return children;
};

const RootRouteHandler = () => {
  const { user, isAdmin } = useAuth();
  if (user && isAdmin()) {
    return <Navigate to="/admin" replace />;
  }
  return <LandingPage />;
};

const App = () => {
  return (
    <>
      <Navbar />
      <div className="container py-3">
        <Routes>
          {/* Dynamic Root Route */}
          <Route path="/" element={<RootRouteHandler />} />

          {/* Student/Public Pages - Admin redirected to /admin */}
          <Route path="/courses" element={<AdminRestrictedRoute><Courses /></AdminRestrictedRoute>} />
          <Route path="/notices" element={<AdminRestrictedRoute><Notices /></AdminRestrictedRoute>} />

          {/* Authentication Routes */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Authenticated Student Portal Routes */}
          <Route path="/academics" element={<StudentRoute><Academics /></StudentRoute>} />
          <Route path="/fees" element={<StudentRoute><Fees /></StudentRoute>} />

          {/* Shared Profile Route for both Student & Admin */}
          <Route path="/profile" element={<AuthenticatedRoute><Profile /></AuthenticatedRoute>} />

          {/* Dedicated Admin Control Panel Route */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
};

export default App;
