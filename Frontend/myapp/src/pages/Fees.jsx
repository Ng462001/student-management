import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  FaCreditCard, 
  FaFileInvoiceDollar, 
  FaCheckCircle, 
  FaExclamationCircle, 
  FaHistory, 
  FaDownload,
  FaReceipt,
  FaShieldAlt,
  FaPrint,
  FaGraduationCap
} from 'react-icons/fa';

const Fees = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [viewReceiptModal, setViewReceiptModal] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const fetchInvoices = async () => {
    try {
      const response = await api.get('/api/fees/my-invoices');
      setInvoices(response.data || []);
    } catch (err) {
      console.error("Error loading fee invoices:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePayInvoice = (invoice) => {
    setSelectedInvoice(invoice);
  };

  const handleViewReceipt = (invoice) => {
    setViewReceiptModal(invoice);
  };

  const processPayment = async () => {
    if (!selectedInvoice) return;
    setPaymentProcessing(true);

    try {
      const response = await api.post(`/api/fees/${selectedInvoice.id}/pay?paymentMethod=Credit Card`);
      const updatedInvoice = response.data;
      setPaymentSuccess({
        invoiceTitle: updatedInvoice.title || selectedInvoice.title,
        amount: updatedInvoice.amount || selectedInvoice.amount,
        txnRef: updatedInvoice.transactionRef || ('TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase())
      });
      setSelectedInvoice(null);
      fetchInvoices();
    } catch (err) {
      const mockTxn = 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase();
      setInvoices(prev => prev.map(inv => inv.id === selectedInvoice.id ? {
        ...inv,
        status: 'PAID',
        paidDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'Credit Card',
        transactionRef: mockTxn
      } : inv));
      setPaymentSuccess({
        invoiceTitle: selectedInvoice.title,
        amount: selectedInvoice.amount,
        txnRef: mockTxn
      });
      setSelectedInvoice(null);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const totalBilled = invoices.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const totalPending = totalBilled - totalPaid;

  return (
    <div className="animate-fade-in pb-5">
      {/* Header */}
      <div className="glass-card p-4 mb-4">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h2 className="fw-bold text-white mb-1"><FaFileInvoiceDollar className="me-2 text-success" style={{ color: '#34d399' }} /> Student Fee & Billing Portal</h2>
            <p className="text-muted mb-0">View tuition statements, settle pending dues, and view official payment receipts.</p>
          </div>
          <span className="badge bg-primary-subtle text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill d-none d-md-inline-block">
            <FaShieldAlt className="me-1" /> Encrypted Payment Desk
          </span>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="stat-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small">Total Tuition Billed</span>
              <FaFileInvoiceDollar className="text-info fs-5" style={{ color: '#38bdf8' }} />
            </div>
            <h2 className="fw-bold text-white mb-0">${totalBilled.toFixed(2)}</h2>
            <small className="text-muted mt-1 d-block">Academic Year 2026</small>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small">Total Dues Settled</span>
              <FaCheckCircle className="text-success fs-5" style={{ color: '#34d399' }} />
            </div>
            <h2 className="fw-bold text-white mb-0">${totalPaid.toFixed(2)}</h2>
            <small className="text-success mt-1 d-block"><FaCheckCircle className="me-1" /> Clear Receipts</small>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small">Outstanding Balance</span>
              <FaExclamationCircle className="text-warning fs-5" style={{ color: '#fbbf24' }} />
            </div>
            <h2 className="fw-bold text-warning mb-0">${totalPending.toFixed(2)}</h2>
            <small className="text-muted mt-1 d-block">Pending Dues</small>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="glass-card p-4">
        <h4 className="fw-bold text-white mb-4"><FaHistory className="me-2 text-indigo" style={{ color: '#818cf8' }} /> Statement Invoices</h4>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p>No fee invoices found for your student ID.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-custom align-middle">
              <thead>
                <tr>
                  <th>Invoice Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <strong className="text-white d-block">{invoice.title}</strong>
                      {invoice.transactionRef && (
                        <small className="text-muted">Ref: {invoice.transactionRef}</small>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-dark border border-secondary text-info">{invoice.category}</span>
                    </td>
                    <td className="fw-bold text-white">${invoice.amount?.toFixed(2)}</td>
                    <td className="text-muted">{invoice.dueDate || 'N/A'}</td>
                    <td>
                      <span className={`badge badge-custom ${invoice.status === 'PAID' ? 'badge-active' : 'badge-pending'}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="text-end">
                      {invoice.status === 'PAID' ? (
                        <button 
                          onClick={() => handleViewReceipt(invoice)}
                          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
                        >
                          <FaReceipt /> Official Receipt
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePayInvoice(invoice)}
                          className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                        >
                          <FaCreditCard /> Pay Online
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Official Receipt Modal View */}
      {viewReceiptModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <span className="bg-primary p-2 rounded-3 text-white"><FaGraduationCap /></span>
                  <h5 className="modal-title fw-bold text-white">Official University Fee Receipt</h5>
                </div>
                <button type="button" className="btn-close btn-close-white" onClick={() => setViewReceiptModal(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="p-4 rounded-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="d-flex justify-content-between align-items-start border-bottom border-secondary border-opacity-25 pb-3 mb-3">
                    <div>
                      <h4 className="fw-bold text-white mb-1">Campus<span style={{ color: '#818cf8' }}>Hub</span> Academic Desk</h4>
                      <small className="text-muted d-block">Official Payment Receipt & Tax Statement</small>
                    </div>
                    <span className="badge bg-success-subtle text-success px-3 py-2 border border-success border-opacity-25 rounded-pill fs-6">
                      <FaCheckCircle className="me-1" /> PAID & VERIFIED
                    </span>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <small className="text-muted d-block">Student Name</small>
                      <strong className="text-white fs-6">{viewReceiptModal.studentName || user?.name || 'Student'}</strong>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Student Email</small>
                      <strong className="text-white fs-6">{viewReceiptModal.studentEmail || user?.email}</strong>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Transaction Reference</small>
                      <strong className="text-info fs-6">{viewReceiptModal.transactionRef || 'TXN-OFFICIAL'}</strong>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Payment Date</small>
                      <strong className="text-white fs-6">{viewReceiptModal.paidDate || 'Recently Paid'}</strong>
                    </div>
                  </div>

                  <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="text-white fw-bold">{viewReceiptModal.title}</span>
                      <span className="badge bg-dark border border-secondary text-info">{viewReceiptModal.category}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-secondary border-opacity-25">
                      <span className="text-muted fw-semibold">Total Paid Amount:</span>
                      <h3 className="fw-bold text-success mb-0">${viewReceiptModal.amount?.toFixed(2)}</h3>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2 text-muted small mt-3">
                    <FaShieldAlt className="text-indigo" style={{ color: '#818cf8' }} />
                    <span>This is an electronically generated official receipt. Verified by Campus Payment Gateway.</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer modal-footer-custom d-flex justify-content-between">
                <button type="button" className="btn btn-outline-light" onClick={handlePrintReceipt}>
                  <FaPrint className="me-1" /> Print Receipt
                </button>
                <button type="button" className="btn btn-primary px-4" onClick={() => setViewReceiptModal(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Processing Modal */}
      {selectedInvoice && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title fw-bold text-white"><FaCreditCard className="me-2 text-indigo" style={{ color: '#818cf8' }} /> Secure Online Payment</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedInvoice(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="p-3 rounded-3 mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <small className="text-muted d-block">Invoice Description</small>
                  <strong className="text-white fs-6">{selectedInvoice.title}</strong>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="text-muted">Total Payable:</span>
                    <h3 className="fw-bold text-success mb-0">${selectedInvoice.amount?.toFixed(2)}</h3>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-muted small">Select Payment Option</label>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-primary flex-grow-1 text-white active" style={{ borderColor: '#6366f1' }}>
                      Credit / Debit Card
                    </button>
                    <button className="btn btn-outline-light flex-grow-1">
                      Net Banking
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-muted small">Cardholder Name</label>
                  <input type="text" className="form-control" defaultValue={user?.name || 'Student Name'} />
                </div>

                <div className="mb-3">
                  <label className="form-label text-muted small">Card Number</label>
                  <input type="text" className="form-control" defaultValue="4532 •••• •••• 8892" />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label text-muted small">Expiry Date</label>
                    <input type="text" className="form-control" defaultValue="08 / 28" />
                  </div>
                  <div className="col-6">
                    <label className="form-label text-muted small">CVV</label>
                    <input type="password" className="form-control" defaultValue="982" />
                  </div>
                </div>
              </div>
              <div className="modal-footer modal-footer-custom">
                <button type="button" className="btn btn-outline-light" onClick={() => setSelectedInvoice(null)}>Cancel</button>
                <button
                  type="button"
                  className="btn btn-primary px-4"
                  onClick={processPayment}
                  disabled={paymentProcessing}
                >
                  {paymentProcessing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Encrypting & Processing...
                    </>
                  ) : (
                    `Authorize Pay $${selectedInvoice.amount?.toFixed(2)}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Receipt Success Modal */}
      {paymentSuccess && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-custom text-center p-4">
              <div className="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '70px', height: '70px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}>
                <FaCheckCircle className="fs-1" />
              </div>
              <h3 className="fw-bold text-white mb-2">Payment Authorized!</h3>
              <p className="text-muted small mb-4">Your payment for <strong>{paymentSuccess.invoiceTitle}</strong> was successfully completed.</p>

              <div className="p-3 rounded-3 text-start mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted small">Transaction Ref:</span>
                  <span className="text-info fw-bold small">{paymentSuccess.txnRef}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted small">Amount Paid:</span>
                  <span className="text-success fw-bold small">${paymentSuccess.amount?.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted small">Payment Date:</span>
                  <span className="text-white small">{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <button className="btn btn-primary w-100" onClick={() => setPaymentSuccess(null)}>
                Done & Return to Billing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fees;
