import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  FaBookOpen, 
  FaSearch, 
  FaUserGraduate, 
  FaClock, 
  FaMapMarkerAlt, 
  FaCheckCircle, 
  FaPlusCircle, 
  FaTimesCircle,
  FaFilter,
  FaShieldAlt
} from 'react-icons/fa';
import { SkeletonCard, ButtonSpinner } from '../components/LoadingSpinner';

const Courses = () => {
  const { user, isAdmin } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedCourseModal, setSelectedCourseModal] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const courseRes = await api.get('/api/courses');
      setCourses(courseRes.data);

      if (user && !isAdmin()) {
        const enrollRes = await api.get('/api/courses/my-enrollments');
        setEnrollments(enrollRes.data);
      }
    } catch (err) {
      console.error("Error fetching courses data:", err);
    } finally {
      setLoading(false);
    }
  };

  const isEnrolled = (courseId) => {
    return enrollments.some(e => e.courseId === courseId && e.status === 'ENROLLED');
  };

  const handleEnroll = async (courseId) => {
    if (!user) {
      setActionMessage({ type: 'warning', text: 'Please sign in to your student account to enroll in courses.' });
      return;
    }
    if (isAdmin()) {
      setActionMessage({ type: 'danger', text: 'Admin accounts cannot enroll in courses. Admin role is restricted to system management.' });
      return;
    }
    if (user.status && user.status.toUpperCase() === 'INACTIVE') {
      setActionMessage({ type: 'danger', text: 'Your account is currently INACTIVE. Inactive users cannot enroll in courses. Please contact an administrator.' });
      return;
    }

    setActionLoading(prev => ({ ...prev, [courseId]: true }));
    try {
      await api.post(`/api/courses/${courseId}/enroll`);
      setActionMessage({ type: 'success', text: 'Successfully enrolled in course!' });
      await fetchData();
    } catch (err) {
      setActionMessage({ type: 'danger', text: err.response?.data || 'Failed to enroll in course' });
    } finally {
      setActionLoading(prev => ({ ...prev, [courseId]: false }));
    }
  };

  const handleDrop = async (courseId) => {
    setActionLoading(prev => ({ ...prev, [courseId]: true }));
    try {
      await api.post(`/api/courses/${courseId}/drop`);
      setActionMessage({ type: 'info', text: 'Course successfully dropped.' });
      await fetchData();
    } catch (err) {
      setActionMessage({ type: 'danger', text: err.response?.data || 'Failed to drop course' });
    } finally {
      setActionLoading(prev => ({ ...prev, [courseId]: false }));
    }
  };

  const departments = ['ALL', 'Computer Science', 'Artificial Intelligence', 'Software Engineering', 'Information Security'];

  const filteredCourses = courses.filter(c => {
    const matchesDept = selectedDept === 'ALL' || c.department === selectedDept;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.instructorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="animate-fade-in pb-5">
      {/* Header */}
      <div className="glass-card p-4 mb-4">
        <div className="row align-items-center">
          <div className="col-md-7">
            <h2 className="fw-bold text-white mb-1"><FaBookOpen className="me-2 text-indigo" style={{ color: '#818cf8' }} /> University Course Catalog</h2>
            <p className="text-muted mb-0">Browse accredited courses, view live section capacities, and manage your semester enrollments.</p>
          </div>
          <div className="col-md-5 mt-3 mt-md-0">
            <div className="search-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search course title, code, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="d-flex flex-wrap gap-2 mt-4 align-items-center">
          <small className="text-muted me-2"><FaFilter /> Filter Department:</small>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`btn btn-sm ${selectedDept === dept ? 'btn-primary' : 'btn-outline-light'}`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {isAdmin() && (
        <div className="alert alert-info border-0 text-white bg-primary bg-opacity-10 mb-4 d-flex align-items-center gap-2">
          <FaShieldAlt className="text-indigo fs-5" style={{ color: '#818cf8' }} />
          <span>You are logged in as <strong>ADMIN</strong>. Admin accounts can manage and create courses in the Admin Panel but cannot enroll in courses.</span>
        </div>
      )}

      {user && !isAdmin() && user.status?.toUpperCase() === 'INACTIVE' && (
        <div className="alert alert-danger border-0 text-white bg-danger bg-opacity-25 mb-4 d-flex align-items-center gap-2">
          <FaTimesCircle className="text-danger fs-5" />
          <span>Your account status is currently <strong>INACTIVE</strong>. You cannot enroll in courses. Please contact an administrator to reactivate your account.</span>
        </div>
      )}

      {actionMessage && (
        <div className={`alert alert-${actionMessage.type} alert-dismissible fade show mb-4`} role="alert">
          {actionMessage.text}
          <button type="button" className="btn-close" onClick={() => setActionMessage(null)}></button>
        </div>
      )}

      {/* Course Grid */}
      {loading ? (
        <SkeletonCard count={6} />
      ) : filteredCourses.length === 0 ? (
        <div className="glass-card p-5 text-center text-muted">
          <h5>No courses found matching your criteria</h5>
          <p>Try adjusting your search term or department filter.</p>
        </div>
      ) : (
        <div className="row g-4">
          {filteredCourses.map((course) => {
            const enrolled = isEnrolled(course.id);
            const capacity = course.capacity || 60;
            const currentCount = course.enrolledCount || 0;
            const isFull = currentCount >= capacity;
            const isCourseActionLoading = !!actionLoading[course.id];

            return (
              <div key={course.id} className="col-md-6 col-lg-4">
                <div className="glass-card h-100 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-dark border border-secondary text-info px-2 py-1">{course.courseCode}</span>
                      <span className="badge bg-indigo-subtle text-indigo" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                        {course.credits} Credits
                      </span>
                    </div>

                    <h5 className="fw-bold text-white mb-2">{course.title}</h5>
                    <p className="text-muted small mb-3">{course.description}</p>

                    <div className="mb-3">
                      <div className="d-flex align-items-center text-muted small mb-1">
                        <FaUserGraduate className="me-2 text-indigo" style={{ color: '#818cf8' }} /> Instructor: <span className="text-white ms-1">{course.instructorName}</span>
                      </div>
                      <div className="d-flex align-items-center text-muted small mb-1">
                        <FaClock className="me-2 text-warning" style={{ color: '#fbbf24' }} /> {course.schedule || 'TBA'}
                      </div>
                      <div className="d-flex align-items-center text-muted small">
                        <FaMapMarkerAlt className="me-2 text-danger" style={{ color: '#f87171' }} /> {course.room || 'Main Campus'}
                      </div>
                    </div>

                    {/* Enrollment progress bar */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between text-muted small mb-1">
                        <span>Seat Capacity</span>
                        <span>{currentCount} / {capacity} Enrolled</span>
                      </div>
                      <div className="progress" style={{ height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <div
                          className={`progress-bar ${isFull ? 'bg-danger' : 'bg-primary'}`}
                          role="progressbar"
                          style={{ width: `${Math.min(100, (currentCount / capacity) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-top border-secondary border-opacity-25 d-flex gap-2 align-items-center">
                    <button
                      onClick={() => setSelectedCourseModal(course)}
                      className="btn btn-sm btn-outline-light flex-grow-1"
                      disabled={isCourseActionLoading}
                    >
                      Syllabus Info
                    </button>

                    {isAdmin() ? (
                      <span className="badge bg-warning text-dark px-2 py-2">
                        Admin View Only
                      </span>
                    ) : enrolled ? (
                      <button
                        onClick={() => handleDrop(course.id)}
                        disabled={isCourseActionLoading}
                        className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                      >
                        {isCourseActionLoading ? (
                          <ButtonSpinner text="Dropping..." size="sm" />
                        ) : (
                          <>
                            <FaTimesCircle /> Drop
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course.id)}
                        disabled={isFull || isCourseActionLoading || (user && user.status?.toUpperCase() === 'INACTIVE')}
                        className={`btn btn-sm ${user && user.status?.toUpperCase() === 'INACTIVE' ? 'btn-danger' : isFull ? 'btn-secondary' : 'btn-primary'} d-inline-flex align-items-center gap-1`}
                        title={user && user.status?.toUpperCase() === 'INACTIVE' ? 'Account is inactive. Cannot enroll in courses.' : ''}
                      >
                        {isCourseActionLoading ? (
                          <ButtonSpinner text="Enrolling..." size="sm" />
                        ) : user && user.status?.toUpperCase() === 'INACTIVE' ? (
                          'Account Inactive'
                        ) : isFull ? (
                          'Full'
                        ) : (
                          <>
                            <FaPlusCircle /> Enroll
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Course Detail Modal */}
      {selectedCourseModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">
                  [{selectedCourseModal.courseCode}] {selectedCourseModal.title}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedCourseModal(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Department</label>
                    <strong className="text-white">{selectedCourseModal.department}</strong>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Academic Credits</label>
                    <strong className="text-white">{selectedCourseModal.credits} Credit Hours</strong>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Lead Faculty Instructor</label>
                    <strong className="text-white">{selectedCourseModal.instructorName}</strong>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Lecture Schedule & Room</label>
                    <strong className="text-white">{selectedCourseModal.schedule} ({selectedCourseModal.room})</strong>
                  </div>
                </div>

                <h6 className="fw-bold text-white mb-2">Course Overview & Objectives</h6>
                <p className="text-muted mb-4">{selectedCourseModal.description}</p>

                <h6 className="fw-bold text-white mb-2">Key Learning Outcomes</h6>
                <ul className="text-muted small">
                  <li>Master fundamental concepts and architectural patterns in {selectedCourseModal.department}.</li>
                  <li>Build real-world practical projects and lab exercises using standard industry toolings.</li>
                  <li>Collaborate on team design reviews and mid-term capstone assignments.</li>
                </ul>
              </div>
              <div className="modal-footer modal-footer-custom">
                <button type="button" className="btn btn-outline-light" onClick={() => setSelectedCourseModal(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
