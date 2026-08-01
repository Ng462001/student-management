import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  FaUsers, FaUserShield, FaUserCheck, FaSearch, FaFilter,
  FaTrash, FaEdit, FaPlus, FaTimes, FaUserAlt, FaCheck, FaExclamationTriangle,
  FaBookOpen, FaBullhorn, FaFileInvoiceDollar, FaCalendarCheck, FaEye, FaEyeSlash
} from 'react-icons/fa';
import { SkeletonTable, SkeletonCard, ButtonSpinner, LoadingOverlay } from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // User search/filter
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Password visibility state
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [showAddNoticeModal, setShowAddNoticeModal] = useState(false);
  const [showEditNoticeModal, setShowEditNoticeModal] = useState(false);
  const [showAddInvoiceModal, setShowAddInvoiceModal] = useState(false);
  const [showEditInvoiceModal, setShowEditInvoiceModal] = useState(false);
  const [showAddAttendanceModal, setShowAddAttendanceModal] = useState(false);
  const [showEditAttendanceModal, setShowEditAttendanceModal] = useState(false);

  // User Forms
  const [createForm, setCreateForm] = useState({
    name: '', email: '', password: '', role: 'USER', profileImage: '', status: 'ACTIVE'
  });
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '', email: '', role: 'USER', profileImage: '', status: 'ACTIVE', password: ''
  });
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [deleteItemInfo, setDeleteItemInfo] = useState(null); // { type: 'user'|'course'|'notice'|'invoice'|'attendance', id, title }

  // Course Form
  const [courseForm, setCourseForm] = useState({
    courseCode: '', title: '', description: '', department: 'Computer Science', credits: 4, instructorName: '', capacity: 60, schedule: '', room: ''
  });
  const [editCourse, setEditCourse] = useState(null);
  const [editCourseForm, setEditCourseForm] = useState({
    courseCode: '', title: '', description: '', department: 'Computer Science', credits: 4, instructorName: '', capacity: 60, schedule: '', room: ''
  });

  // Notice Form
  const [noticeForm, setNoticeForm] = useState({
    title: '', content: '', category: 'GENERAL', targetAudience: 'ALL', pinned: false, authorName: 'Admin Desk'
  });
  const [editNotice, setEditNotice] = useState(null);
  const [editNoticeForm, setEditNoticeForm] = useState({
    title: '', content: '', category: 'GENERAL', targetAudience: 'ALL', pinned: false, authorName: 'Admin Desk'
  });

  // Fee Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    studentId: '', studentEmail: '', studentName: '', titlePreset: 'Semester Tuition Fee 2026', customTitle: '', category: 'Tuition', amount: 500.00, dueDate: '', courseId: ''
  });
  const [editInvoice, setEditInvoice] = useState(null);
  const [editInvoiceForm, setEditInvoiceForm] = useState({
    title: '', category: 'Tuition', amount: 500.00, dueDate: '', status: 'PENDING'
  });

  // Attendance Form & Edit Attendance
  const [editAttendance, setEditAttendance] = useState(null);
  const [editAttendanceForm, setEditAttendanceForm] = useState({
    status: 'PRESENT', date: ''
  });

  // Attendance Form & Selected Student's Enrolled Courses
  const [attendanceForm, setAttendanceForm] = useState({
    studentId: '', courseId: '', courseCode: '', courseTitle: '', date: new Date().toISOString().split('T')[0], status: 'PRESENT'
  });
  const [studentEnrolledCourses, setStudentEnrolledCourses] = useState([]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [userRes, courseRes, noticeRes, invoiceRes, attRes] = await Promise.all([
        api.get('/api/admin/users').catch(() => ({ data: [] })),
        api.get('/api/courses').catch(() => ({ data: [] })),
        api.get('/api/notices').catch(() => ({ data: [] })),
        api.get('/api/fees/admin/all').catch(() => ({ data: [] })),
        api.get('/api/academics/all-attendance').catch(() => ({ data: [] }))
      ]);
      setUsers(userRes.data || []);
      setCourses(courseRes.data || []);
      setNotices(noticeRes.data || []);
      setInvoices(invoiceRes.data || []);
      setAttendanceLogs(attRes.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch admin data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setModalSubmitting(true);
    const payload = {
      name: createForm.name,
      email: createForm.email,
      password: createForm.password,
      role: createForm.role,
      profileImage: createForm.profileImage.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(createForm.name)}`,
      status: createForm.status
    };

    try {
      if (createForm.role === 'ADMIN') {
        await api.post('/api/admin/register', payload);
      } else {
        await api.post('/api/users/register', payload);
      }
      setSuccess(`User ${createForm.name} registered successfully.`);
      setShowAddModal(false);
      setCreateForm({ name: '', email: '', password: '', role: 'USER', profileImage: '', status: 'ACTIVE' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Failed to create user.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleEditClick = (userObj) => {
    if (userObj.role === 'ADMIN') return; // Admins are not editable
    setEditUser(userObj);
    setEditForm({
      name: userObj.name || '',
      email: userObj.email || '',
      role: 'USER',
      profileImage: userObj.profileImage || '',
      status: userObj.status || 'ACTIVE',
      password: ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setModalSubmitting(true);
    const payload = {
      name: editForm.name,
      email: editForm.email,
      role: 'USER',
      profileImage: editForm.profileImage.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(editForm.name)}`,
      status: editForm.status
    };
    if (editForm.password && editForm.password.trim()) {
      payload.password = editForm.password;
    }

    try {
      await api.put(`/api/admin/users/${editUser.id}`, payload);
      setSuccess(`Student information updated for ${editForm.name}.`);
      setShowEditModal(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Failed to update student.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItemInfo && !deleteUserId) return;
    setError(''); setSuccess(''); setModalSubmitting(true);
    try {
      const type = deleteItemInfo ? deleteItemInfo.type : 'user';
      const id = deleteItemInfo ? deleteItemInfo.id : deleteUserId;

      if (type === 'user') {
        await api.delete(`/api/admin/users/${id}`);
        setSuccess('User account deleted successfully.');
      } else if (type === 'course') {
        await api.delete(`/api/courses/${id}`);
        setSuccess('Course deleted successfully.');
      } else if (type === 'notice') {
        await api.delete(`/api/notices/${id}`);
        setSuccess('Announcement deleted successfully.');
      } else if (type === 'invoice') {
        await api.delete(`/api/fees/admin/${id}`);
        setSuccess('Fee invoice deleted successfully.');
      } else if (type === 'attendance') {
        await api.delete(`/api/academics/attendance/${id}`);
        setSuccess('Attendance record deleted successfully.');
      }

      setShowDeleteModal(false);
      setDeleteItemInfo(null);
      setDeleteUserId(null);
      await loadData();
    } catch (err) {
      console.error(err);
      setError(`Failed to delete ${deleteItemInfo?.type || 'item'}.`);
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleEditCourseSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    setError(''); setSuccess('');
    try {
      await api.put(`/api/courses/${editCourse.id}`, editCourseForm);
      setSuccess(`Course ${editCourseForm.title} updated successfully!`);
      setShowEditCourseModal(false);
      await loadData();
    } catch (err) {
      setError('Failed to update course.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleEditNoticeSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    setError(''); setSuccess('');
    try {
      await api.put(`/api/notices/${editNotice.id}`, editNoticeForm);
      setSuccess(`Announcement "${editNoticeForm.title}" updated successfully!`);
      setShowEditNoticeModal(false);
      await loadData();
    } catch (err) {
      setError('Failed to update announcement.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleEditInvoiceSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    setError(''); setSuccess('');
    try {
      await api.put(`/api/fees/admin/${editInvoice.id}`, editInvoiceForm);
      setSuccess(`Fee Invoice #${editInvoice.id} updated successfully!`);
      setShowEditInvoiceModal(false);
      await loadData();
    } catch (err) {
      setError('Failed to update fee invoice.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleEditAttendanceSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    setError(''); setSuccess('');
    try {
      await api.put(`/api/academics/attendance/${editAttendance.id}`, editAttendanceForm);
      setSuccess(`Attendance log #${editAttendance.id} updated successfully!`);
      setShowEditAttendanceModal(false);
      await loadData();
    } catch (err) {
      setError('Failed to update attendance log.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleAddCourseSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      await api.post('/api/courses', courseForm);
      setSuccess(`Course ${courseForm.title} created successfully!`);
      setShowAddCourseModal(false);
      setCourseForm({ courseCode: '', title: '', description: '', department: 'Computer Science', credits: 4, instructorName: '', capacity: 60, schedule: '', room: '' });
      await loadData();
    } catch (err) {
      setError('Failed to create course.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleAddNoticeSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      await api.post('/api/notices', noticeForm);
      setSuccess(`Announcement "${noticeForm.title}" published successfully!`);
      setShowAddNoticeModal(false);
      setNoticeForm({ title: '', content: '', category: 'GENERAL', targetAudience: 'ALL', pinned: false, authorName: 'Admin Desk' });
      await loadData();
    } catch (err) {
      setError('Failed to publish announcement.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleAddInvoiceSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      const selectedStudent = users.find(u => u.id === parseInt(invoiceForm.studentId));
      const finalTitle = invoiceForm.titlePreset === 'Custom Title'
        ? invoiceForm.customTitle
        : invoiceForm.titlePreset;

      const payload = {
        studentId: parseInt(invoiceForm.studentId),
        studentEmail: selectedStudent ? selectedStudent.email : '',
        studentName: selectedStudent ? selectedStudent.name : 'Student',
        title: finalTitle,
        category: invoiceForm.category,
        amount: parseFloat(invoiceForm.amount),
        dueDate: invoiceForm.dueDate || new Date().toISOString().split('T')[0],
        status: 'PENDING'
      };
      await api.post('/api/fees/admin/create', payload);
      setSuccess(`Fee Invoice issued to ${payload.studentName} successfully!`);
      setShowAddInvoiceModal(false);
      await loadData();
    } catch (err) {
      setError('Failed to issue fee invoice.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleStudentSelectForAttendance = async (studentIdStr) => {
    setAttendanceForm(prev => ({
      ...prev,
      studentId: studentIdStr,
      courseId: '',
      courseCode: '',
      courseTitle: ''
    }));

    if (!studentIdStr) {
      setStudentEnrolledCourses([]);
      return;
    }

    try {
      const res = await api.get(`/api/courses/student-enrollments/${studentIdStr}`);
      const active = (res.data || []).filter(e => e.status === 'ENROLLED');
      setStudentEnrolledCourses(active);
    } catch (err) {
      setStudentEnrolledCourses([]);
    }
  };

  const handleAttendanceCourseSelect = (courseIdStr) => {
    const selectedEnrollment = studentEnrolledCourses.find(e => e.courseId === parseInt(courseIdStr));
    if (selectedEnrollment) {
      setAttendanceForm(prev => ({
        ...prev,
        courseId: selectedEnrollment.courseId,
        courseCode: selectedEnrollment.courseCode,
        courseTitle: selectedEnrollment.courseTitle
      }));
    } else {
      setAttendanceForm(prev => ({
        ...prev,
        courseId: '',
        courseCode: '',
        courseTitle: ''
      }));
    }
  };

  const handleAddAttendanceSubmit = async (e) => {
    e.preventDefault();
    if (!attendanceForm.studentId || !attendanceForm.courseId) {
      setError('Please select a valid student and an enrolled course.');
      return;
    }

    setModalSubmitting(true);
    try {
      const payload = {
        studentId: parseInt(attendanceForm.studentId),
        courseId: parseInt(attendanceForm.courseId),
        courseCode: attendanceForm.courseCode,
        courseTitle: attendanceForm.courseTitle,
        date: attendanceForm.date || new Date().toISOString().split('T')[0],
        status: attendanceForm.status
      };
      await api.post('/api/academics/attendance', payload);
      setSuccess(`Attendance recorded successfully for course ${attendanceForm.courseCode}!`);
      setShowAddAttendanceModal(false);
      setAttendanceForm({ studentId: '', courseId: '', courseCode: '', courseTitle: '', date: new Date().toISOString().split('T')[0], status: 'PRESENT' });
      setStudentEnrolledCourses([]);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Failed to record attendance.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status?.toUpperCase() === 'ACTIVE').length;
  const adminUsers = users.filter(u => u.role?.toUpperCase() === 'ADMIN').length;

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter ? u.role?.toUpperCase() === roleFilter.toUpperCase() : true;
    const matchesStatus = statusFilter ? u.status?.toUpperCase() === statusFilter.toUpperCase() : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-white">Enterprise Administration Center</h2>
          <p className="text-muted mb-0">Control student accounts, manage curricula, publish bulletins, issue fee invoices & record attendance</p>
        </div>
      </div>

      {/* Admin Tab Navigation */}
      <div className="glass-card p-2 mb-4 d-flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveTab('users')}
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-2`}
        >
          <FaUsers /> User Directory ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`btn ${activeTab === 'courses' ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-2`}
        >
          <FaBookOpen /> Course Manager ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('notices')}
          className={`btn ${activeTab === 'notices' ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-2`}
        >
          <FaBullhorn /> Bulletin Publisher ({notices.length})
        </button>
        <button
          onClick={() => setActiveTab('fees')}
          className={`btn ${activeTab === 'fees' ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-2`}
        >
          <FaFileInvoiceDollar /> Fee Invoices ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`btn ${activeTab === 'attendance' ? 'btn-primary' : 'btn-outline-light'} d-inline-flex align-items-center gap-2`}
        >
          <FaCalendarCheck /> Attendance ({attendanceLogs.length})
        </button>
      </div>

      {success && <div className="alert alert-success bg-success bg-opacity-10 text-white border-0 mb-4">{success}</div>}
      {error && <div className="alert alert-danger bg-danger bg-opacity-10 text-white border-0 mb-4">{error}</div>}

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <>
          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="stat-card d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 p-3 rounded-3 text-primary fs-3"><FaUsers /></div>
                <div>
                  <div className="text-muted small">Total Users</div>
                  <h3 className="fw-bold text-white mb-0">{totalUsers}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stat-card d-flex align-items-center gap-3">
                <div className="bg-success bg-opacity-10 p-3 rounded-3 text-success fs-3"><FaUserCheck /></div>
                <div>
                  <div className="text-muted small">Active Accounts</div>
                  <h3 className="fw-bold text-success mb-0">{activeUsers}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stat-card d-flex align-items-center gap-3">
                <div className="bg-info bg-opacity-10 p-3 rounded-3 text-info fs-3"><FaUserShield /></div>
                <div>
                  <div className="text-muted small">Administrators</div>
                  <h3 className="fw-bold text-info mb-0">{adminUsers}</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold text-white mb-0">Registered User Accounts</h4>
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary d-inline-flex align-items-center gap-2">
              <FaPlus /> Add New Account
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            {loading ? (
              <SkeletonTable rows={5} cols={6} />
            ) : (
              <div className="table-responsive">
                <table className="table table-custom align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const isAdmin = u.role?.toUpperCase() === 'ADMIN';
                      return (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={u.profileImage}
                                alt={u.name}
                                className="rounded-circle"
                                style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                                onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}`; }}
                              />
                              <span className="fw-semibold text-white">{u.name}</span>
                            </div>
                          </td>
                          <td>{u.email}</td>
                          <td><span className={`badge ${isAdmin ? 'bg-primary' : 'bg-secondary'}`}>{u.role}</span></td>
                          <td><span className={`badge ${u.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'} badge-custom`}>{u.status || 'ACTIVE'}</span></td>
                          <td className="text-end">
                            {isAdmin ? (
                              <span className="badge bg-dark border border-secondary text-muted px-2 py-1">Protected Admin</span>
                            ) : (
                              <>
                                <button onClick={() => handleEditClick(u)} className="btn btn-sm btn-outline-light me-2"><FaEdit /> Edit</button>
                                <button onClick={() => { setDeleteItemInfo({ type: 'user', id: u.id, title: u.name }); setShowDeleteModal(true); }} className="btn btn-sm btn-outline-danger"><FaTrash /> Delete</button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: COURSES */}
      {activeTab === 'courses' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold text-white mb-0">Course & Curriculum Directory</h4>
            <button onClick={() => setShowAddCourseModal(true)} className="btn btn-primary d-inline-flex align-items-center gap-2">
              <FaPlus /> Create New Course
            </button>
          </div>

          {loading ? (
            <SkeletonCard count={4} />
          ) : (
            <div className="row g-4">
              {courses.map((c) => (
                <div key={c.id} className="col-md-6">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-dark border border-secondary text-info">{c.courseCode}</span>
                        <span className="badge bg-primary-subtle text-primary">{c.department}</span>
                      </div>
                      <h5 className="fw-bold text-white mb-2">{c.title}</h5>
                      <p className="text-muted small mb-3">{c.description}</p>
                    </div>
                    <div className="pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <small className="text-muted">Instructor: <strong className="text-white">{c.instructorName}</strong> | Cap: <strong className="text-white">{c.enrolledCount || 0}/{c.capacity}</strong></small>
                      <div className="d-flex gap-2">
                        <button onClick={() => { setEditCourse(c); setEditCourseForm({ courseCode: c.courseCode || '', title: c.title || '', description: c.description || '', department: c.department || 'Computer Science', credits: c.credits || 4, instructorName: c.instructorName || '', capacity: c.capacity || 60, schedule: c.schedule || '', room: c.room || '' }); setShowEditCourseModal(true); }} className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"><FaEdit /> Edit</button>
                        <button onClick={() => { setDeleteItemInfo({ type: 'course', id: c.id, title: c.title }); setShowDeleteModal(true); }} className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"><FaTrash /> Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NOTICES */}
      {activeTab === 'notices' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold text-white mb-0">Campus Bulletin Announcements</h4>
            <button onClick={() => setShowAddNoticeModal(true)} className="btn btn-primary d-inline-flex align-items-center gap-2">
              <FaPlus /> Publish Announcement
            </button>
          </div>

          {loading ? (
            <SkeletonCard count={4} />
          ) : (
            <div className="row g-4">
              {notices.map((n) => (
                <div key={n.id} className="col-md-6">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-warning text-dark">{n.category}</span>
                        {n.pinned && <span className="badge bg-danger">Pinned</span>}
                      </div>
                      <h5 className="fw-bold text-white mb-2">{n.title}</h5>
                      <p className="text-muted small mb-0">{n.content}</p>
                    </div>
                    <div className="pt-3 mt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                      <small className="text-muted">Target: <strong className="text-white">{n.targetAudience}</strong></small>
                      <div className="d-flex gap-2">
                        <button onClick={() => { setEditNotice(n); setEditNoticeForm({ title: n.title || '', content: n.content || '', category: n.category || 'GENERAL', targetAudience: n.targetAudience || 'ALL', pinned: n.pinned || false, authorName: n.authorName || 'Admin Desk' }); setShowEditNoticeModal(true); }} className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"><FaEdit /> Edit</button>
                        <button onClick={() => { setDeleteItemInfo({ type: 'notice', id: n.id, title: n.title }); setShowDeleteModal(true); }} className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"><FaTrash /> Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FEES */}
      {activeTab === 'fees' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold text-white mb-0">Student Fee Invoices Desk</h4>
            <button onClick={() => setShowAddInvoiceModal(true)} className="btn btn-primary d-inline-flex align-items-center gap-2">
              <FaPlus /> Issue New Invoice
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            {loading ? (
              <SkeletonTable rows={5} cols={7} />
            ) : (
              <div className="table-responsive">
                <table className="table table-custom align-middle">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Student Name & Email</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Ref</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td>#{inv.id}</td>
                        <td>
                          <strong className="text-white d-block">{inv.studentName || 'Student'}</strong>
                          <small className="text-muted">{inv.studentEmail}</small>
                        </td>
                        <td>{inv.title}</td>
                        <td className="fw-bold text-white">${inv.amount?.toFixed(2)}</td>
                        <td>
                          <span className={`badge badge-custom ${inv.status === 'PAID' ? 'badge-active' : 'badge-pending'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td><small className="text-info">{inv.transactionRef || 'Pending'}</small></td>
                        <td className="text-end">
                          <button onClick={() => { setEditInvoice(inv); setEditInvoiceForm({ title: inv.title || '', category: inv.category || 'Tuition', amount: inv.amount || 0, dueDate: inv.dueDate || '', status: inv.status || 'PENDING' }); setShowEditInvoiceModal(true); }} className="btn btn-sm btn-outline-light me-2"><FaEdit /> Edit</button>
                          <button onClick={() => { setDeleteItemInfo({ type: 'invoice', id: inv.id, title: inv.title }); setShowDeleteModal(true); }} className="btn btn-sm btn-outline-danger"><FaTrash /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold text-white mb-0">Attendance Log Management</h4>
            <button onClick={() => setShowAddAttendanceModal(true)} className="btn btn-primary d-inline-flex align-items-center gap-2">
              <FaPlus /> Record Attendance
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            {loading ? (
              <SkeletonTable rows={5} cols={6} />
            ) : (
              <div className="table-responsive">
                <table className="table table-custom align-middle">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Course Name</th>
                      <th>Course Code</th>
                      <th>Session Date</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceLogs.map((att) => {
                      const studentObj = users.find(u => u.id === att.studentId);
                      return (
                        <tr key={att.id}>
                          <td className="fw-semibold text-white">{studentObj ? studentObj.name : `Student #${att.studentId}`}</td>
                          <td className="text-white">{att.courseTitle || 'Lecture Session'}</td>
                          <td><span className="badge bg-dark border border-secondary text-info">{att.courseCode}</span></td>
                          <td className="text-muted">{att.date}</td>
                          <td>
                            <span className={`badge badge-custom ${att.status === 'PRESENT' ? 'badge-active' : 'badge-pending'}`}>
                              {att.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <button onClick={() => { setEditAttendance(att); setEditAttendanceForm({ status: att.status || 'PRESENT', date: att.date || '', courseCode: att.courseCode || '', courseTitle: att.courseTitle || '' }); setShowEditAttendanceModal(true); }} className="btn btn-sm btn-outline-light me-2"><FaEdit /> Edit</button>
                            <button onClick={() => { setDeleteItemInfo({ type: 'attendance', id: att.id, title: `Attendance log for ${att.courseCode}` }); setShowDeleteModal(true); }} className="btn btn-sm btn-outline-danger"><FaTrash /> Delete</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD USER */}
      {showAddModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Create New User Account</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
              </div>
              <form onSubmit={handleAddSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Full Name *</label>
                    <input type="text" className="form-control" required value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} placeholder="John Doe" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Email Address *</label>
                    <input type="email" className="form-control" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} placeholder="student@campus.com" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Password *</label>
                    <div className="position-relative">
                      <input
                        type={showCreatePassword ? 'text' : 'password'}
                        className="form-control pe-5"
                        required
                        value={createForm.password}
                        onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        className="btn border-0 text-muted position-absolute end-0 top-50 translate-middle-y px-3 py-1"
                        onClick={() => setShowCreatePassword(!showCreatePassword)}
                        style={{ background: 'transparent' }}
                        title={showCreatePassword ? 'Hide password' : 'Show password'}
                      >
                        {showCreatePassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Role</label>
                      <select className="form-select" value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}>
                        <option value="USER">Student (USER)</option>
                        <option value="ADMIN">Administrator (ADMIN)</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Status</label>
                      <select className="form-select" value={createForm.status} onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowAddModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Creating User..." /> : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT STUDENT USER */}
      {showEditModal && editUser && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Edit Student Account: {editUser.name}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Student Full Name *</label>
                    <input type="text" className="form-control" required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} disabled={modalSubmitting} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Student Email Address *</label>
                    <input type="email" className="form-control" required value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} disabled={modalSubmitting} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Account Status</label>
                    <select className="form-select" value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} disabled={modalSubmitting}>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">New Password (leave empty to keep current)</label>
                    <div className="position-relative">
                      <input
                        type={showEditPassword ? 'text' : 'password'}
                        className="form-control pe-5"
                        value={editForm.password}
                        onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                        disabled={modalSubmitting}
                        placeholder="New password"
                      />
                      <button
                        type="button"
                        className="btn border-0 text-muted position-absolute end-0 top-50 translate-middle-y px-3 py-1"
                        onClick={() => setShowEditPassword(!showEditPassword)}
                        disabled={modalSubmitting}
                        style={{ background: 'transparent' }}
                        title={showEditPassword ? 'Hide password' : 'Show password'}
                      >
                        {showEditPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowEditModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Saving Changes..." /> : 'Save Student Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: PUBLISH NOTICE */}
      {showAddNoticeModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Publish Bulletin Announcement</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddNoticeModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleAddNoticeSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Announcement Title *</label>
                    <input type="text" className="form-control" required value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} disabled={modalSubmitting} placeholder="e.g. Mid-Semester Exam Schedule" />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Category</label>
                      <select className="form-select" value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })} disabled={modalSubmitting}>
                        <option value="GENERAL">GENERAL</option>
                        <option value="EXAM">EXAM</option>
                        <option value="EVENT">EVENT</option>
                        <option value="ACADEMIC">ACADEMIC</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Target Audience</label>
                      <select className="form-select" value={noticeForm.targetAudience} onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value })} disabled={modalSubmitting}>
                        <option value="ALL">ALL (Students & Faculty)</option>
                        <option value="STUDENTS">STUDENTS ONLY</option>
                        <option value="FACULTY">FACULTY ONLY</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Announcement Content *</label>
                    <textarea className="form-control" rows="4" required value={noticeForm.content} onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })} disabled={modalSubmitting} placeholder="Details of the announcement..."></textarea>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="pinnedNotice" checked={noticeForm.pinned} onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })} disabled={modalSubmitting} />
                    <label className="form-check-label text-white" htmlFor="pinnedNotice">Pin to top of Bulletin Board</label>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowAddNoticeModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Publishing..." /> : 'Publish Announcement'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATE FEE INVOICE */}
      {showAddInvoiceModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Issue Student Fee Invoice</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddInvoiceModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleAddInvoiceSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Select Student *</label>
                    <select className="form-select" required value={invoiceForm.studentId} onChange={(e) => setInvoiceForm({ ...invoiceForm, studentId: e.target.value })} disabled={modalSubmitting}>
                      <option value="">Choose Student...</option>
                      {users.filter(u => u.role !== 'ADMIN').map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label text-muted small">Invoice Title Preset *</label>
                    <select
                      className="form-select"
                      value={invoiceForm.titlePreset}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, titlePreset: e.target.value })}
                      disabled={modalSubmitting}
                    >
                      <option value="Semester Tuition Fee 2026">Semester Tuition Fee 2026</option>
                      <option value="Computer Science Lab & Cloud Access Fee">Computer Science Lab & Cloud Access Fee</option>
                      <option value="Library & Digital Research Access Fee">Library & Digital Research Access Fee</option>
                      <option value="Annual Athletic & Campus Wellness Fee">Annual Athletic & Campus Wellness Fee</option>
                      <option value="Examination & Certification Processing Fee">Examination & Certification Processing Fee</option>
                      <option value="Course Enrollment Fee">Course Enrollment Fee</option>
                      <option value="Custom Title">Custom Invoice Title...</option>
                    </select>
                  </div>

                  {invoiceForm.titlePreset === 'Custom Title' && (
                    <div className="mb-3">
                      <label className="form-label text-muted small">Enter Custom Invoice Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={invoiceForm.customTitle}
                        onChange={(e) => setInvoiceForm({ ...invoiceForm, customTitle: e.target.value })}
                        disabled={modalSubmitting}
                        placeholder="Type title..."
                      />
                    </div>
                  )}

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Category</label>
                      <select className="form-select" value={invoiceForm.category} onChange={(e) => setInvoiceForm({ ...invoiceForm, category: e.target.value })} disabled={modalSubmitting}>
                        <option value="Tuition">Tuition</option>
                        <option value="Lab">Lab</option>
                        <option value="Library">Library</option>
                        <option value="Exam">Exam</option>
                        <option value="Course">Course Fee</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Amount ($) *</label>
                      <input type="number" step="0.01" className="form-control" required value={invoiceForm.amount} onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })} disabled={modalSubmitting} />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Due Date</label>
                    <input type="date" className="form-control" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })} disabled={modalSubmitting} />
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowAddInvoiceModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Issuing Invoice..." /> : 'Issue Invoice'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: RECORD ATTENDANCE FOR ENROLLED COURSES ONLY */}
      {showAddAttendanceModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Record Student Attendance</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => { setShowAddAttendanceModal(false); setStudentEnrolledCourses([]); }} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleAddAttendanceSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Select Student *</label>
                    <select
                      className="form-select"
                      required
                      value={attendanceForm.studentId}
                      onChange={(e) => handleStudentSelectForAttendance(e.target.value)}
                      disabled={modalSubmitting}
                    >
                      <option value="">Choose Student...</option>
                      {users.filter(u => u.role !== 'ADMIN').map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label text-muted small">Select Enrolled Course Name *</label>
                    <select
                      className="form-select"
                      required
                      disabled={!attendanceForm.studentId || studentEnrolledCourses.length === 0 || modalSubmitting}
                      value={attendanceForm.courseId}
                      onChange={(e) => handleAttendanceCourseSelect(e.target.value)}
                    >
                      <option value="">
                        {!attendanceForm.studentId
                          ? "First select a student..."
                          : studentEnrolledCourses.length === 0
                            ? "No enrolled courses found for student"
                            : "Choose Enrolled Course..."}
                      </option>
                      {studentEnrolledCourses.map(e => (
                        <option key={e.courseId} value={e.courseId}>{e.courseTitle} ({e.courseCode})</option>
                      ))}
                    </select>
                    {attendanceForm.studentId && studentEnrolledCourses.length === 0 && (
                      <small className="text-warning d-block mt-2">
                        ⚠️ Selected student is not currently enrolled in any courses. Student must enroll in a course first before attendance can be logged.
                      </small>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label text-muted small">Attendance Status</label>
                    <select className="form-select" value={attendanceForm.status} onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })} disabled={modalSubmitting}>
                      <option value="PRESENT">PRESENT</option>
                      <option value="ABSENT">ABSENT</option>
                      <option value="LATE">LATE</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Session Date</label>
                    <input type="date" className="form-control" value={attendanceForm.date} onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })} disabled={modalSubmitting} />
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => { setShowAddAttendanceModal(false); setStudentEnrolledCourses([]); }} disabled={modalSubmitting}>Cancel</button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!attendanceForm.studentId || studentEnrolledCourses.length === 0 || !attendanceForm.courseId || modalSubmitting}
                  >
                    {modalSubmitting ? <ButtonSpinner text="Logging..." /> : 'Record Attendance Log'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: CREATE COURSE */}
      {showAddCourseModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Create New Course</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddCourseModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleAddCourseSubmit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label text-muted small">Course Code *</label>
                      <input type="text" className="form-control" required value={courseForm.courseCode} onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })} disabled={modalSubmitting} placeholder="e.g. CS101" />
                    </div>
                    <div className="col-md-8">
                      <label className="form-label text-muted small">Course Title *</label>
                      <input type="text" className="form-control" required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} disabled={modalSubmitting} placeholder="Course Title" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Department</label>
                      <input type="text" className="form-control" value={courseForm.department} onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label text-muted small">Credits</label>
                      <input type="number" className="form-control" value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: parseInt(e.target.value) })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label text-muted small">Capacity</label>
                      <input type="number" className="form-control" value={courseForm.capacity} onChange={(e) => setCourseForm({ ...courseForm, capacity: parseInt(e.target.value) })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Instructor Name</label>
                      <input type="text" className="form-control" value={courseForm.instructorName} onChange={(e) => setCourseForm({ ...courseForm, instructorName: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Schedule</label>
                      <input type="text" className="form-control" value={courseForm.schedule} onChange={(e) => setCourseForm({ ...courseForm, schedule: e.target.value })} disabled={modalSubmitting} placeholder="Mon, Wed 10:00 AM" />
                    </div>
                    <div className="col-12">
                      <label className="form-label text-muted small">Course Description</label>
                      <textarea className="form-control" rows="3" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} disabled={modalSubmitting}></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowAddCourseModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Publishing..." /> : 'Save & Publish Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {showEditCourseModal && editCourse && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Edit Course: {editCourse.title}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditCourseModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleEditCourseSubmit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label text-muted small">Course Code *</label>
                      <input type="text" className="form-control" required value={editCourseForm.courseCode} onChange={(e) => setEditCourseForm({ ...editCourseForm, courseCode: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-8">
                      <label className="form-label text-muted small">Course Title *</label>
                      <input type="text" className="form-control" required value={editCourseForm.title} onChange={(e) => setEditCourseForm({ ...editCourseForm, title: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Department</label>
                      <input type="text" className="form-control" value={editCourseForm.department} onChange={(e) => setEditCourseForm({ ...editCourseForm, department: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label text-muted small">Credits</label>
                      <input type="number" className="form-control" value={editCourseForm.credits} onChange={(e) => setEditCourseForm({ ...editCourseForm, credits: parseInt(e.target.value) })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label text-muted small">Capacity</label>
                      <input type="number" className="form-control" value={editCourseForm.capacity} onChange={(e) => setEditCourseForm({ ...editCourseForm, capacity: parseInt(e.target.value) })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Instructor Name</label>
                      <input type="text" className="form-control" value={editCourseForm.instructorName} onChange={(e) => setEditCourseForm({ ...editCourseForm, instructorName: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-muted small">Schedule</label>
                      <input type="text" className="form-control" value={editCourseForm.schedule} onChange={(e) => setEditCourseForm({ ...editCourseForm, schedule: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-12">
                      <label className="form-label text-muted small">Course Description</label>
                      <textarea className="form-control" rows="3" value={editCourseForm.description} onChange={(e) => setEditCourseForm({ ...editCourseForm, description: e.target.value })} disabled={modalSubmitting}></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowEditCourseModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Saving..." /> : 'Save Course Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* EDIT NOTICE MODAL */}
      {showEditNoticeModal && editNotice && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Edit Announcement: {editNotice.title}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditNoticeModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleEditNoticeSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Announcement Title *</label>
                    <input type="text" className="form-control" required value={editNoticeForm.title} onChange={(e) => setEditNoticeForm({ ...editNoticeForm, title: e.target.value })} disabled={modalSubmitting} />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Category</label>
                      <select className="form-select" value={editNoticeForm.category} onChange={(e) => setEditNoticeForm({ ...editNoticeForm, category: e.target.value })} disabled={modalSubmitting}>
                        <option value="GENERAL">GENERAL</option>
                        <option value="EXAM">EXAM</option>
                        <option value="EVENT">EVENT</option>
                        <option value="ACADEMIC">ACADEMIC</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Target Audience</label>
                      <select className="form-select" value={editNoticeForm.targetAudience} onChange={(e) => setEditNoticeForm({ ...editNoticeForm, targetAudience: e.target.value })} disabled={modalSubmitting}>
                        <option value="ALL">ALL (Students & Faculty)</option>
                        <option value="STUDENTS">STUDENTS ONLY</option>
                        <option value="FACULTY">FACULTY ONLY</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Announcement Content *</label>
                    <textarea className="form-control" rows="4" required value={editNoticeForm.content} onChange={(e) => setEditNoticeForm({ ...editNoticeForm, content: e.target.value })} disabled={modalSubmitting}></textarea>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="editPinnedNotice" checked={editNoticeForm.pinned} onChange={(e) => setEditNoticeForm({ ...editNoticeForm, pinned: e.target.checked })} disabled={modalSubmitting} />
                    <label className="form-check-label text-white" htmlFor="editPinnedNotice">Pin to top of Bulletin Board</label>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowEditNoticeModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Saving..." /> : 'Save Announcement'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* EDIT FEE INVOICE MODAL */}
      {showEditInvoiceModal && editInvoice && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Edit Fee Invoice #{editInvoice.id}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditInvoiceModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleEditInvoiceSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Invoice Title *</label>
                    <input type="text" className="form-control" required value={editInvoiceForm.title} onChange={(e) => setEditInvoiceForm({ ...editInvoiceForm, title: e.target.value })} disabled={modalSubmitting} />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Category</label>
                      <select className="form-select" value={editInvoiceForm.category} onChange={(e) => setEditInvoiceForm({ ...editInvoiceForm, category: e.target.value })} disabled={modalSubmitting}>
                        <option value="Tuition">Tuition</option>
                        <option value="Lab">Lab</option>
                        <option value="Library">Library</option>
                        <option value="Exam">Exam</option>
                        <option value="Course">Course Fee</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Amount ($) *</label>
                      <input type="number" step="0.01" className="form-control" required value={editInvoiceForm.amount} onChange={(e) => setEditInvoiceForm({ ...editInvoiceForm, amount: parseFloat(e.target.value) })} disabled={modalSubmitting} />
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label text-muted small">Due Date</label>
                      <input type="date" className="form-control" value={editInvoiceForm.dueDate} onChange={(e) => setEditInvoiceForm({ ...editInvoiceForm, dueDate: e.target.value })} disabled={modalSubmitting} />
                    </div>
                    <div className="col-6">
                      <label className="form-label text-muted small">Invoice Status</label>
                      <select className="form-select" value={editInvoiceForm.status} onChange={(e) => setEditInvoiceForm({ ...editInvoiceForm, status: e.target.value })} disabled={modalSubmitting}>
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="OVERDUE">OVERDUE</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowEditInvoiceModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Saving..." /> : 'Save Invoice Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* EDIT ATTENDANCE MODAL */}
      {showEditAttendanceModal && editAttendance && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">Edit Attendance Record</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditAttendanceModal(false)} disabled={modalSubmitting}></button>
              </div>
              <form onSubmit={handleEditAttendanceSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label text-muted small">Course Code / Title</label>
                    <input type="text" className="form-control" value={`${editAttendanceForm.courseCode} - ${editAttendanceForm.courseTitle}`} disabled style={{ opacity: 0.7 }} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Attendance Status</label>
                    <select className="form-select" value={editAttendanceForm.status} onChange={(e) => setEditAttendanceForm({ ...editAttendanceForm, status: e.target.value })} disabled={modalSubmitting}>
                      <option value="PRESENT">PRESENT</option>
                      <option value="ABSENT">ABSENT</option>
                      <option value="LATE">LATE</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label text-muted small">Session Date</label>
                    <input type="date" className="form-control" value={editAttendanceForm.date} onChange={(e) => setEditAttendanceForm({ ...editAttendanceForm, date: e.target.value })} disabled={modalSubmitting} />
                  </div>
                </div>
                <div className="modal-footer modal-footer-custom">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowEditAttendanceModal(false)} disabled={modalSubmitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalSubmitting}>
                    {modalSubmitting ? <ButtonSpinner text="Saving..." /> : 'Save Attendance Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-sm modal-dialog-centered">
            <div className="modal-content modal-content-custom text-center p-4">
              <FaExclamationTriangle className="text-danger fs-1 mb-3" />
              <h5 className="fw-bold text-white mb-2">
                Delete {deleteItemInfo ? deleteItemInfo.type.charAt(0).toUpperCase() + deleteItemInfo.type.slice(1) : 'Item'}
              </h5>
              <p className="text-muted small mb-4">
                Are you sure you want to permanently delete {deleteItemInfo?.title ? `"${deleteItemInfo.title}"` : 'this record'}?
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <button type="button" onClick={() => { setShowDeleteModal(false); setDeleteItemInfo(null); }} className="btn btn-sm btn-outline-light" disabled={modalSubmitting}>Cancel</button>
                <button type="button" onClick={handleDeleteConfirm} className="btn btn-sm btn-danger" disabled={modalSubmitting}>
                  {modalSubmitting ? <ButtonSpinner text="Deleting..." /> : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
