import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  FaBullhorn, 
  FaSearch, 
  FaThumbtack, 
  FaCalendarAlt, 
  FaUserTie, 
  FaTag, 
  FaFilter,
  FaArrowRight
} from 'react-icons/fa';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedNoticeModal, setSelectedNoticeModal] = useState(null);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const response = await api.get('/api/notices');
      setNotices(response.data);
    } catch (err) {
      console.error("Error fetching campus notices:", err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['ALL', 'EXAM', 'EVENT', 'GENERAL', 'URGENT'];

  const filteredNotices = notices.filter((n) => {
    const matchesCat = selectedCategory === 'ALL' || n.category === selectedCategory;
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const pinnedNotices = filteredNotices.filter(n => n.pinned);
  const regularNotices = filteredNotices.filter(n => !n.pinned);

  return (
    <div className="animate-fade-in pb-5">
      {/* Header */}
      <div className="glass-card p-4 mb-4">
        <div className="row align-items-center">
          <div className="col-md-7">
            <h2 className="fw-bold text-white mb-1"><FaBullhorn className="me-2 text-warning" style={{ color: '#fbbf24' }} /> Campus Notice Bulletin</h2>
            <p className="text-muted mb-0">Official university broadcasts, exam timetables, hackathon news, and administrative alerts.</p>
          </div>
          <div className="col-md-5 mt-3 mt-md-0">
            <div className="search-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search announcements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="d-flex flex-wrap gap-2 mt-4 align-items-center">
          <small className="text-muted me-2"><FaFilter /> Filter Category:</small>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-outline-light'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : filteredNotices.length === 0 ? (
        <div className="glass-card p-5 text-center text-muted">
          <h5>No notices found in bulletin</h5>
        </div>
      ) : (
        <>
          {/* Pinned Priority Notices */}
          {pinnedNotices.length > 0 && (
            <div className="mb-4">
              <h5 className="fw-bold text-white mb-3"><FaThumbtack className="me-2 text-danger" style={{ color: '#f87171' }} /> Pinned Priority Alerts</h5>
              <div className="row g-4">
                {pinnedNotices.map((notice) => (
                  <div key={notice.id} className="col-md-6">
                    <div className="glass-card p-4 h-100 border-start border-4 border-warning d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-warning text-dark px-3 py-1"><FaThumbtack className="me-1" /> Pinned Alert</span>
                          <small className="text-muted"><FaCalendarAlt className="me-1" /> {notice.postedDate ? new Date(notice.postedDate).toLocaleDateString() : 'Recent'}</small>
                        </div>
                        <h4 className="fw-bold text-white mb-2">{notice.title}</h4>
                        <p className="text-muted small mb-3">{notice.content}</p>
                      </div>
                      <div className="pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                        <small className="text-muted"><FaUserTie className="me-1" /> Author: <strong className="text-white">{notice.authorName || 'University Admin'}</strong></small>
                        <button onClick={() => setSelectedNoticeModal(notice)} className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1">
                          Read Full Announcement <FaArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regular Bulletins */}
          <div>
            {pinnedNotices.length > 0 && <h5 className="fw-bold text-white mb-3">General Announcements</h5>}
            <div className="row g-4">
              {regularNotices.map((notice) => (
                <div key={notice.id} className="col-md-6 col-lg-4">
                  <div className="glass-card h-100 p-4 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`badge ${notice.category === 'EXAM' ? 'bg-danger' : notice.category === 'EVENT' ? 'bg-warning text-dark' : 'bg-primary'} px-2 py-1`}>
                          {notice.category}
                        </span>
                        <small className="text-muted"><FaCalendarAlt className="me-1" /> {notice.postedDate ? new Date(notice.postedDate).toLocaleDateString() : 'Recent'}</small>
                      </div>
                      <h5 className="fw-bold text-white mb-2">{notice.title}</h5>
                      <p className="text-muted small mb-3">{notice.content}</p>
                    </div>

                    <div className="pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                      <small className="text-muted"><FaUserTie className="me-1" /> {notice.authorName || 'Registrar'}</small>
                      <button onClick={() => setSelectedNoticeModal(notice)} className="btn btn-sm btn-outline-light">
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Notice Detail Modal */}
      {selectedNoticeModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white">
                  {selectedNoticeModal.title}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedNoticeModal(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="d-flex gap-3 mb-3 text-muted small">
                  <span><FaTag className="me-1 text-info" /> Category: <strong className="text-white">{selectedNoticeModal.category}</strong></span>
                  <span><FaCalendarAlt className="me-1 text-warning" /> Date: <strong className="text-white">{selectedNoticeModal.postedDate ? new Date(selectedNoticeModal.postedDate).toLocaleString() : 'N/A'}</strong></span>
                  <span><FaUserTie className="me-1 text-success" /> Posted By: <strong className="text-white">{selectedNoticeModal.authorName || 'Admin'}</strong></span>
                </div>
                <hr className="border-secondary opacity-25" />
                <p className="text-white fs-5 leading-relaxed">{selectedNoticeModal.content}</p>
              </div>
              <div className="modal-footer modal-footer-custom">
                <button type="button" className="btn btn-outline-light" onClick={() => setSelectedNoticeModal(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notices;
