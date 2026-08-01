import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  FaAward, 
  FaCalendarCheck, 
  FaBookReader, 
  FaChartLine, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaExclamationTriangle,
  FaMedal
} from 'react-icons/fa';
import { SkeletonCard, SkeletonTable } from '../components/LoadingSpinner';

const Academics = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAcademicData = async () => {
      try {
        const [sumRes, enrRes, attRes] = await Promise.all([
          api.get('/api/academics/summary').catch(() => ({ data: {} })),
          api.get('/api/courses/my-enrollments').catch(() => ({ data: [] })),
          api.get('/api/academics/my-attendance').catch(() => ({ data: [] }))
        ]);
        setSummary(sumRes.data);
        setEnrollments(enrRes.data.filter(e => e.status === 'ENROLLED'));
        setAttendance(attRes.data);
      } catch (err) {
        console.error("Error loading academic data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAcademicData();
  }, [user]);

  const currentGpa = summary?.currentGpa !== undefined ? summary.currentGpa : 0.0;
  const attendancePercentage = summary?.attendancePercentage !== undefined ? summary.attendancePercentage : 0.0;
  const completedCredits = summary?.completedCredits !== undefined ? summary.completedCredits : 0;

  return (
    <div className="animate-fade-in pb-5">
      {/* Header */}
      <div className="glass-card p-4 mb-4">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h2 className="fw-bold text-white mb-1"><FaAward className="me-2 text-warning" style={{ color: '#fbbf24' }} /> Academic Performance Desk</h2>
            <p className="text-muted mb-0">Monitor your GPA cumulative Standing, attendance percentages, and subject credits.</p>
          </div>
          <span className="badge bg-success-subtle text-success px-3 py-2 border border-success border-opacity-25 rounded-pill d-none d-md-inline-block">
            <FaMedal className="me-1" /> Student Academic Desk
          </span>
        </div>
      </div>

      {/* Overview Stat Cards */}
      {loading ? (
        <div className="row g-4 mb-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="col-md-3">
              <div className="stat-card">
                <span className="skeleton-box mb-2" style={{ width: '60%', height: '14px' }}></span>
                <span className="skeleton-box mb-2" style={{ width: '80%', height: '32px' }}></span>
                <span className="skeleton-box" style={{ width: '50%', height: '12px' }}></span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="row g-4 mb-5">
          <div className="col-md-3">
            <div className="stat-card">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Cumulative GPA</span>
                <FaChartLine className="text-indigo fs-5" style={{ color: '#818cf8' }} />
              </div>
              <h2 className="fw-bold text-white mb-0">{currentGpa.toFixed(2)} <span className="fs-6 text-muted">/ 4.00</span></h2>
              <small className="text-success mt-1 d-block"><FaCheckCircle className="me-1" /> Academic Record</small>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Overall Attendance</span>
                <FaCalendarCheck className="text-success fs-5" style={{ color: '#34d399' }} />
              </div>
              <h2 className="fw-bold text-white mb-0">{attendancePercentage.toFixed(1)}%</h2>
              <small className="text-muted mt-1 d-block">Min Required: 75.0%</small>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Enrolled Courses</span>
                <FaBookReader className="text-info fs-5" style={{ color: '#38bdf8' }} />
              </div>
              <h2 className="fw-bold text-white mb-0">{enrollments.length} Active</h2>
              <small className="text-muted mt-1 d-block">Current Semester</small>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Completed Credits</span>
                <FaAward className="text-warning fs-5" style={{ color: '#fbbf24' }} />
              </div>
              <h2 className="fw-bold text-white mb-0">{completedCredits} <span className="fs-6 text-muted">/ 120</span></h2>
              <small className="text-muted mt-1 d-block">Degree Credits</small>
            </div>
          </div>
        </div>
      )}

      {/* Enrolled Courses Grade & Attendance Breakdown */}
      <div className="glass-card p-4 mb-5">
        <h4 className="fw-bold text-white mb-4"><FaBookReader className="me-2 text-indigo" style={{ color: '#818cf8' }} /> Enrolled Subjects & Grade Summary</h4>

        {loading ? (
          <SkeletonTable rows={3} cols={4} />
        ) : enrollments.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <p className="mb-0">You have not enrolled in any courses yet. Please browse the Course Catalog to enroll.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom align-middle">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Status</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="badge bg-dark border border-secondary text-info">{item.courseCode}</span>
                    </td>
                    <td className="fw-semibold text-white">{item.courseTitle}</td>
                    <td>
                      <span className="badge badge-custom badge-active">{item.status}</span>
                    </td>
                    <td>
                      <span className="badge bg-indigo-subtle text-indigo px-3 py-2" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                        {item.grade || 'A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance Logs */}
      <div className="glass-card p-4">
        <h4 className="fw-bold text-white mb-3"><FaCalendarCheck className="me-2 text-success" style={{ color: '#34d399' }} /> Recent Lecture Attendance Logs</h4>

        {loading ? (
          <div className="row g-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="col-md-6">
                <div className="p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div>
                    <span className="skeleton-box mb-1" style={{ width: '150px', height: '18px' }}></span>
                    <span className="skeleton-box" style={{ width: '100px', height: '14px' }}></span>
                  </div>
                  <span className="skeleton-box" style={{ width: '70px', height: '24px' }}></span>
                </div>
              </div>
            ))}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="text-muted text-center py-4">
            <p className="mb-0">You are not enrolled in any courses yet. No attendance logs to show.</p>
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-muted text-center py-4">
            <p className="mb-0">No lecture attendance logs recorded yet for your enrolled courses.</p>
          </div>
        ) : (
          <div className="row g-3">
            {attendance.map((log) => (
              <div key={log.id} className="col-md-6">
                <div className="p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div>
                    <h6 className="fw-bold text-white mb-1">{log.courseCode} - {log.courseTitle || 'Lecture Session'}</h6>
                    <small className="text-muted">Session Date: {log.date}</small>
                  </div>
                  <span className={`badge ${log.status === 'PRESENT' ? 'badge-active' : 'badge-pending'} badge-custom`}>
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Academics;
