import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FaGraduationCap,
  FaBookOpen,
  FaBullhorn,
  FaUsers,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowRight,
  FaAward,
  FaLaptopCode,
  FaUniversity
} from 'react-icons/fa';
import { SkeletonCard } from '../components/LoadingSpinner';

const LandingPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, noticeRes] = await Promise.all([
          api.get('/api/courses').catch(() => ({ data: [] })),
          api.get('/api/notices').catch(() => ({ data: [] }))
        ]);
        setCourses(courseRes.data.slice(0, 3));
        setNotices(noticeRes.data.slice(0, 3));
      } catch (err) {
        console.error("Error loading landing page data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="animate-fade-in pb-5">
      {/* Hero Section */}
      <div className="glass-card p-4 p-md-5 mb-5 text-center text-md-start position-relative overflow-hidden">
        <div
          className="position-absolute"
          style={{
            top: '-100px',
            right: '-100px',
            width: '350px',
            height: '350px',
            background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, rgba(0,0,0,0) 70%)',
            pointerEvents: 'none'
          }}
        />
        <div className="row align-items-center position-relative" style={{ zIndex: 1 }}>
          <div className="col-lg-7">
            <span className="badge bg-indigo-subtle text-indigo px-3 py-2 rounded-pill mb-3" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
              <FaGraduationCap className="me-2" /> Next-Gen Enterprise Campus Management
            </span>
            <h1 className="display-4 fw-bold mb-3 text-white">
              Elevate Academic Excellence & Campus Lifecycle
            </h1>
            <p className="lead text-muted mb-4 fs-5">
              Empowering students, faculty, and administrative leadership with real-time course registration, academic performance tracking, instant bulletin notices, and financial billing desk.
            </p>
            <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-md-start">
              {user ? (
                <Link to="/courses" className="btn btn-primary btn-lg px-4 d-inline-flex align-items-center gap-2">
                  <FaBookOpen /> Explore Course Catalog <FaArrowRight />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg px-4 d-inline-flex align-items-center gap-2">
                    Get Started <FaArrowRight />
                  </Link>
                  <Link to="/login" className="btn btn-outline-light btn-lg px-4 d-inline-flex align-items-center gap-2">
                    Portal Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="col-lg-5 mt-4 mt-lg-0 text-center">
            <div className="p-4 rounded-4" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div className="row g-3">
                <div className="col-6">
                  <div className="stat-card text-center p-3">
                    <h2 className="fw-bold text-indigo mb-0" style={{ color: '#818cf8' }}>2,450+</h2>
                    <small className="text-muted">Enrolled Students</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-card text-center p-3">
                    <h2 className="fw-bold text-success mb-0" style={{ color: '#34d399' }}>98.5%</h2>
                    <small className="text-muted">Graduate Rate</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-card text-center p-3">
                    <h2 className="fw-bold text-warning mb-0" style={{ color: '#fbbf24' }}>45+</h2>
                    <small className="text-muted">Accredited Courses</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-card text-center p-3">
                    <h2 className="fw-bold text-info mb-0" style={{ color: '#38bdf8' }}>120+</h2>
                    <small className="text-muted">Expert Faculty</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Pillars */}
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="glass-card h-100 p-4 text-center">
            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <FaLaptopCode className="fs-3" />
            </div>
            <h4 className="fw-bold text-white mb-2">Interactive Course Portal</h4>
            <p className="text-muted small mb-0">Browse university curricula, enroll in live sections, manage credits, and view class schedules seamlessly.</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="glass-card h-100 p-4 text-center">
            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <FaAward className="fs-3" />
            </div>
            <h4 className="fw-bold text-white mb-2">Academic & Attendance Hub</h4>
            <p className="text-muted small mb-0">Track real-time subject attendance percentages, GPA Standing, assignment grades, and exam schedules.</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="glass-card h-100 p-4 text-center">
            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
              <FaBullhorn className="fs-3" />
            </div>
            <h4 className="fw-bold text-white mb-2">Notice & Announcement Board</h4>
            <p className="text-muted small mb-0">Stay informed with real-time campus notifications, exam schedules, hackathons, and emergency broadcasts.</p>
          </div>
        </div>
      </div>

      {/* Featured Courses Showcase */}
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold text-white mb-1"><FaBookOpen className="me-2 text-indigo" style={{ color: '#818cf8' }} /> Top Featured Courses</h3>
            <p className="text-muted mb-0 small">Explore our highly rated academic subjects</p>
          </div>
          <Link to="/courses" className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1">
            View All Courses <FaArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <SkeletonCard count={3} />
        ) : (
          <div className="row g-4">
            {courses.map((course) => (
              <div key={course.id} className="col-md-4">
                <div className="glass-card h-100 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-dark border border-secondary text-info px-2 py-1">{course.courseCode}</span>
                      <span className="text-muted small"><FaUniversity className="me-1" /> {course.department}</span>
                    </div>
                    <h5 className="fw-bold text-white mb-2">{course.title}</h5>
                    <p className="text-muted small mb-3">{course.description}</p>
                  </div>
                  <div className="pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                    <small className="text-muted">Instructor: <strong className="text-white">{course.instructorName}</strong></small>
                    <span className="badge bg-indigo-subtle text-indigo" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>{course.credits} Credits</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Latest Notice Announcements */}
      <div className="glass-card p-4 p-md-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold text-white mb-1"><FaBullhorn className="me-2 text-warning" style={{ color: '#fbbf24' }} /> Campus Notice Bulletin</h3>
            <p className="text-muted mb-0 small">Official updates from the registrar and administration</p>
          </div>
          <Link to="/notices" className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1">
            Notice Center <FaArrowRight size={12} />
          </Link>
        </div>

        <div className="row g-3">
          {notices.map((notice) => (
            <div key={notice.id} className="col-12">
              <div className="p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div className="d-flex align-items-center gap-3">
                  <span className={`badge ${notice.category === 'EXAM' ? 'bg-danger' : notice.category === 'EVENT' ? 'bg-warning text-dark' : 'bg-primary'} px-3 py-2`}>
                    {notice.category}
                  </span>
                  <div>
                    <h6 className="fw-bold text-white mb-1">{notice.title}</h6>
                    <small className="text-muted">{notice.content}</small>
                  </div>
                </div>
                <small className="text-muted d-none d-md-block ms-3">{notice.postedDate ? new Date(notice.postedDate).toLocaleDateString() : 'Recent'}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
