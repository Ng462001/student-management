import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FaUser, FaEnvelope, FaLock, FaImage, FaShieldAlt, FaCheckCircle,
  FaEdit, FaSave, FaEye, FaEyeSlash, FaUserShield, FaUserLock,
  FaClock, FaAward, FaFingerprint, FaTerminal
} from 'react-icons/fa';
import { FullPageSpinner, ButtonSpinner, LoadingOverlay } from '../components/LoadingSpinner';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [status, setStatus] = useState(user?.status || 'ACTIVE');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!name) {
      setError('Name is required.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const updatePayload = {
        name,
        profileImage: profileImage.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      };

      if (password.trim()) {
        updatePayload.password = password;
      }

      await updateProfile(updatePayload);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setPassword('');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Failed to update profile. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadgeClass = (statusStr) => {
    switch (statusStr?.toUpperCase()) {
      case 'ACTIVE':
        return 'badge-active';
      case 'PENDING':
        return 'badge-pending';
      default:
        return 'badge-inactive';
    }
  };

  if (!user) {
    return <FullPageSpinner message="Loading user profile security context..." />;
  }

  return (
    <div className="container py-5">
      <div className="row g-4 animate-fade-in">

        {/* Left Column: Profile Card */}
        <div className="col-lg-4">
          <div className="glass-card text-center p-4">
            <div className="position-relative d-inline-block mb-3">
              <img
                src={user.profileImage}
                alt={user.name}
                className="rounded-circle border border-primary border-4 shadow-lg"
                style={{ width: '130px', height: '130px', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                }}
              />
              <span
                className={`position-absolute bottom-0 end-0 rounded-circle border border-dark border-3`}
                style={{
                  width: '24px',
                  height: '24px',
                  backgroundColor: user.status?.toUpperCase() === 'ACTIVE' ? '#10b981' : '#f59e0b'
                }}
              ></span>
            </div>

            <h3 className="fw-bold mb-1">{user.name}</h3>
            <p className="text-muted mb-3">{user.email}</p>

            <div className="d-flex justify-content-center gap-2 mb-4">
              <span className={`badge-custom ${getStatusBadgeClass(user.status)}`}>
                {user.status || 'ACTIVE'}
              </span>
              <span className="badge-custom bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25">
                {user.role}
              </span>
            </div>

            <hr className="opacity-25 mb-4" />

            <div className="text-start mb-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <FaEnvelope className="text-muted" />
                <div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>Email</div>
                  <div className="text-light fw-medium">{user.email}</div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3 mb-3">
                <FaShieldAlt className="text-muted" />
                <div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>Role Authority</div>
                  <div className="text-light fw-medium">{user.role}</div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <FaCheckCircle className="text-muted" />
                <div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>Status</div>
                  <div className="text-light fw-medium">{user.status || 'ACTIVE'}</div>
                </div>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
              >
                <FaEdit /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Profile Info / Edit Form */}
        <div className="col-lg-8">
          <div className="glass-card p-4 p-sm-5 loading-overlay-container">
            {submitting && <LoadingOverlay message="Saving profile updates..." />}
            {success && (
              <div className="alert alert-success border-0 text-white rounded-3 bg-success bg-opacity-10 mb-4" role="alert">
                {success}
              </div>
            )}
            {error && (
              <div className="alert alert-danger border-0 text-white rounded-3 bg-danger bg-opacity-10 mb-4" role="alert">
                {error}
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mb-5">
              <h2 className="fw-bold mb-0">{isEditing ? 'Edit Profile Details' : 'Account Details'}</h2>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdate}>
                <div className="row g-3">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                      <FaUser className="text-primary" /> Full Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={submitting}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                      <FaEnvelope className="text-primary" /> Email Address
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      value={user.email}
                      disabled
                      style={{ opacity: 0.6, cursor: 'not-allowed' }}
                    />
                    <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>Email cannot be changed</div>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                      <FaImage className="text-primary" /> Profile Image URL
                    </label>
                    <input
                      type="url"
                      className="form-control"
                      value={profileImage}
                      onChange={(e) => setProfileImage(e.target.value)}
                      disabled={submitting}
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                      Account Status
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={user.status || 'ACTIVE'}
                      disabled
                      style={{ opacity: 0.7, cursor: 'not-allowed' }}
                    />
                    {
                      user.role == "USER" &&
                      <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>Only Admin can change account status</div>
                    }
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label text-light fw-medium mb-2 d-flex align-items-center gap-2">
                    <FaLock className="text-primary" /> New Password (Optional)
                  </label>
                  <div className="position-relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control pe-5"
                      placeholder="Leave blank to keep current password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={submitting}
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

                <div className="d-flex gap-2 align-items-center">
                  <button
                    type="submit"
                    className="btn btn-primary d-flex align-items-center gap-2 px-4 py-2"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <ButtonSpinner text="Saving Changes..." />
                    ) : (
                      <>
                        <FaSave /> Save Changes
                      </>
                    )}
                  </button>
                  {isEditing && (
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setSuccess('');
                        setError('');
                        setName(user.name || '');
                        setProfileImage(user.profileImage || '');
                        setStatus(user.status || 'ACTIVE');
                      }}
                      className="btn btn-danger px-4 py-2 border-0 text-light"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="animate-fade-in mt-2">
                {/* Welcome Glass Banner */}
                <div
                  className="rounded-4 p-4 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-3"
                  style={{
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(79, 70, 229, 0.05) 100%)',
                    border: '1px solid rgba(99, 102, 241, 0.2)',
                    boxShadow: '0 8px 32px 0 rgba(99, 102, 241, 0.05)'
                  }}
                >
                  <div>
                    <h4 className="fw-bold text-light mb-1">Welcome back, {user.name}!</h4>
                    <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
                      Here is an overview of your platform profile details and account status.
                    </p>
                  </div>
                  <div className="bg-primary bg-opacity-10 p-3 rounded-circle text-primary fs-4 border border-primary border-opacity-20 animate-pulse">
                    <FaUserShield />
                  </div>
                </div>

                {/* 2x2 Grid of Details Cards */}
                <div className="row g-4 mt-1">

                  {/* Full Name Card */}
                  <div className="col-md-6">
                    <div className="profile-detail-card h-100">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-primary bg-opacity-10 p-3 rounded-3 text-primary fs-4 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                          <FaUser />
                        </div>
                        <div>
                          <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Full Name</div>
                          <h5 className="fw-semibold text-light mb-0">{user.name}</h5>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Email Card */}
                  <div className="col-md-6">
                    <div className="profile-detail-card h-100">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-info bg-opacity-10 p-3 rounded-3 text-info fs-4 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                          <FaEnvelope />
                        </div>
                        <div className="overflow-hidden">
                          <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Email Address</div>
                          <h5 className="fw-semibold text-light mb-0 text-truncate" title={user.email}>{user.email}</h5>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Role/Access Card */}
                  <div className="col-md-6">
                    <div className="profile-detail-card h-100">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-3">
                          <div className="bg-warning bg-opacity-10 p-3 rounded-3 text-warning fs-4 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                            <FaShieldAlt />
                          </div>
                          <div>
                            <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Role Authority</div>
                            <h5 className="fw-semibold text-light mb-0">{user.role}</h5>
                          </div>
                        </div>
                        <span className="badge-custom bg-info bg-opacity-10 text-info border border-info border-opacity-25">
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Card */}
                  <div className="col-md-6">
                    <div className="profile-detail-card h-100">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 text-success fs-4 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                            <FaCheckCircle />
                          </div>
                          <div>
                            <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Account Status</div>
                            <h5 className="fw-semibold text-light mb-0">{user.status || 'ACTIVE'}</h5>
                          </div>
                        </div>
                        <span className={`badge-custom ${getStatusBadgeClass(user.status)}`}>
                          {user.status || 'ACTIVE'}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
