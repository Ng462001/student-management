import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaImage, FaUserPlus, FaEye, FaEyeSlash } from 'react-icons/fa';
import { ButtonSpinner, LoadingOverlay } from '../components/LoadingSpinner';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitting(true);

    // Fallback profile image using Dicebear if not provided
    const imgUrl = profileImage.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

    try {
      await register({
        name,
        email,
        password,
        profileImage: imgUrl,
        status: 'ACTIVE', // Standard active status
      });

      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Registration failed. This email might already be registered.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="col-12 col-md-10 col-lg-6 animate-fade-in">
        <div className="glass-card p-4 p-sm-5 loading-overlay-container">
          {submitting && <LoadingOverlay message="Creating account & initializing profile..." />}
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-2">Create Account</h2>
            <p className="text-muted">Register to access your dashboard</p>
          </div>

          {error && (
            <div className="alert alert-danger border-0 text-white rounded-3 bg-danger bg-opacity-10 d-flex align-items-center gap-2 mb-4" role="alert">
              <span style={{ fontSize: '0.9rem' }}>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success border-0 text-white rounded-3 bg-success bg-opacity-10 d-flex align-items-center gap-2 mb-4" role="alert">
              <span style={{ fontSize: '0.9rem' }}>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row justify-content-center">
              <div className="col-md-6 col-lg-8 mb-3">
                <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                  <FaUser className="text-primary" /> Full Name *
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="col-md-6 col-lg-8 mb-3">
                <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                  <FaEnvelope className="text-primary" /> Email Address *
                </label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <div className="row justify-content-center">
              <div className="col-md-6 col-lg-8 mb-3">
                <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                  <FaLock className="text-primary" /> Password *
                </label>
                <div className="position-relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control pe-5"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    className="btn border-0 text-muted position-absolute end-0 top-50 translate-middle-y px-3 py-1"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={submitting}
                    style={{ background: 'transparent' }}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="col-md-6 col-lg-8 mb-3">
                <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                  <FaImage className="text-primary" /> Profile Image URL
                </label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://example.com/pic.jpg"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>
            <div className="row justify-content-center">
              <button
                type="submit"
                className="btn btn-primary col-lg-8 col-11 d-flex align-items-center justify-content-center gap-2 fw-semibold my-4"
                disabled={submitting}
              >
                {submitting ? (
                  <ButtonSpinner text="Creating Student Profile..." />
                ) : (
                  <>
                    <FaUserPlus /> Register Account
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="text-center">
            <span className="text-light">Already have an account? </span>
            <Link to="/login" className="text-primary fw-semibold text-decoration-none">
              Log In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
