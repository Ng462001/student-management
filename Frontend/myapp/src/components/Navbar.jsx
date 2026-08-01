import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaGraduationCap,
  FaUser,
  FaSignOutAlt,
  FaShieldAlt,
  FaSignInAlt,
  FaUserPlus,
  FaBookOpen,
  FaBullhorn,
  FaFileInvoiceDollar,
  FaAward,
  FaHome
} from 'react-icons/fa';

import { ButtonSpinner } from './LoadingSpinner';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    setLoggingOut(true);
    setTimeout(() => {
      logout();
      setLoggingOut(false);
      navigate('/login');
    }, 400);
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-glass sticky-top py-2 mb-4">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold fs-4" to={isAdmin() ? "/admin" : "/"}>
          <span className="text-white bg-indigo p-2 rounded-3 d-inline-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' }}>
            <FaGraduationCap className="text-white fs-4" />
          </span>
          <span className="text-white fw-bold">Campus<span style={{ color: '#818cf8' }}>Hub</span></span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto align-items-center gap-1 mt-3 mt-lg-0">
            {/* If user is ADMIN */}
            {isAdmin() ? (
              <>
                <li className="nav-item">
                  <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/admin') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/admin">
                    <FaShieldAlt className="text-indigo" style={{ color: '#818cf8' }} /> Admin Control Panel
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/profile') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/profile">
                    <FaUser /> Admin Profile
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/">
                    <FaHome /> Home
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/courses') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/courses">
                    <FaBookOpen /> Courses
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/notices') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/notices">
                    <FaBullhorn /> Bulletin
                  </Link>
                </li>
                {user && (
                  <>
                    <li className="nav-item">
                      <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/academics') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/academics">
                        <FaAward /> Academics
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className={`nav-link px-3 py-2 rounded-3 d-flex align-items-center gap-2 ${isActive('/fees') ? 'active fw-bold text-white bg-white bg-opacity-10' : 'text-muted'}`} to="/fees">
                        <FaFileInvoiceDollar /> Fee Desk
                      </Link>
                    </li>
                  </>
                )}
              </>
            )}
          </ul>

          <ul className="navbar-nav align-items-center gap-2">
            {user ? (
              <>
                <li className="nav-item d-flex align-items-center gap-2">
                  <Link to="/profile" className="d-flex align-items-center gap-2 border-start border-secondary border-opacity-25 ps-3 text-decoration-none">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="rounded-circle border border-2"
                        style={{ width: '36px', height: '36px', objectFit: 'cover', borderColor: '#6366f1' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                        }}
                      />
                    ) : (
                      <div
                        className="rounded-circle text-white d-flex align-items-center justify-content-center border border-2 fw-bold"
                        style={{ width: '36px', height: '36px', fontSize: '0.85rem', backgroundColor: '#6366f1', borderColor: '#818cf8' }}
                      >
                        {getInitials(user.name)}
                      </div>
                    )}
                    <div className="d-none d-sm-block text-start">
                      <div className="fw-semibold text-light leading-none" style={{ fontSize: '0.85rem' }}>{user.name}</div>
                      <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>{user.role}</small>
                    </div>
                  </Link>
                </li>

                <li className="nav-item ms-1">
                  <Link
                    to="/profile"
                    className={`btn btn-sm ${isActive('/profile') ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-1`}
                    title="View & Edit Profile"
                  >
                    <FaUser /> {isAdmin() ? 'Profile' : 'My Profile'}
                  </Link>
                </li>

                <li className="nav-item ms-1">
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 border-0"
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171' }}
                    title="Log Out"
                  >
                    {loggingOut ? (
                      <ButtonSpinner text="Logging out..." size="sm" />
                    ) : (
                      <>
                        <FaSignOutAlt /> Log Out
                      </>
                    )}
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1" to="/login">
                    <FaSignInAlt /> Sign In
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1" to="/register">
                    <FaUserPlus /> Join Portal
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
