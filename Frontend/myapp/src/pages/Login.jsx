import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaEnvelope, FaLock, FaSignInAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import { ButtonSpinner, LoadingOverlay } from '../components/LoadingSpinner';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const loggedUser = await login(email, password);
      // Determine redirection based on role
      const hasAdmin = loggedUser.role === 'ADMIN' || (loggedUser.roles && loggedUser.roles.includes('ROLE_ADMIN'));
      if (hasAdmin) {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Invalid email or password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="col-12 col-md-8 col-lg-5 animate-fade-in">
        <div className="glass-card p-4 p-sm-5 loading-overlay-container">
          {submitting && <LoadingOverlay message="Authenticating credentials..." />}
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-2">Welcome Back</h2>
            <p className="text-muted">Sign in to manage your account</p>
          </div>

          {error && (
            <div className="alert alert-danger border-0 text-white rounded-3 bg-danger bg-opacity-10 d-flex align-items-center gap-2" role="alert" style={{ border: '1px solid rgba(220, 53, 69, 0.2) !important' }}>
              <span style={{ fontSize: '0.9rem' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                <FaEnvelope className="text-primary" /> Email Address
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label text-light fw-medium mb-0 d-flex align-items-center gap-2">
                  <FaLock className="text-primary" /> Password
                </label>
              </div>
              <div className="position-relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control pe-5"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              className="btn btn-primary w-100 py-3 d-flex align-items-center justify-content-center gap-2 fw-semibold mb-4"
              disabled={submitting}
            >
              {submitting ? (
                <ButtonSpinner text="Verifying Credentials..." />
              ) : (
                <>
                  <FaSignInAlt /> Log In
                </>
              )}
            </button>
          </form>

          <div className="text-center">
            <span className="text-light">Don't have an account? </span>
            <Link to="/register" className="text-primary fw-semibold text-decoration-none">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
