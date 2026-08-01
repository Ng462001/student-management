/**
 * Standard Centered Loading Spinner with optional label
 */
export const LoadingSpinner = ({ message = 'Loading catalog data...', size = 'md' }) => {
  const spinnerClass = size === 'sm' ? 'spinner-border-sm' : size === 'lg' ? 'style-lg' : '';

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
      <div
        className={`spinner-border text-indigo mb-3 ${spinnerClass}`}
        style={{ color: '#818cf8', width: size === 'lg' ? '3rem' : undefined, height: size === 'lg' ? '3rem' : undefined }}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {message && <p className="text-muted small fw-medium mb-0 animate-pulse">{message}</p>}
    </div>
  );
};

/**
 * Full Page Centered Loader
 */
export const FullPageSpinner = ({ message = 'Initializing Campus Portal...' }) => {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '75vh' }}>
      <div
        className="spinner-border text-primary mb-3"
        style={{ width: '3.5rem', height: '3.5rem', color: '#6366f1' }}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="text-light fw-semibold fs-5 mb-0 animate-pulse">{message}</p>
    </div>
  );
};

/**
 * Card Skeleton Loader for Course & Notice Grids
 */
export const SkeletonCard = ({ count = 3 }) => {
  return (
    <div className="row g-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="col-md-6 col-lg-4">
          <div className="glass-card h-100 p-4 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="skeleton-box" style={{ width: '70px', height: '24px' }}></span>
                <span className="skeleton-box" style={{ width: '80px', height: '24px' }}></span>
              </div>
              <div className="skeleton-box mb-2" style={{ width: '85%', height: '22px' }}></div>
              <div className="skeleton-box mb-3" style={{ width: '100%', height: '48px' }}></div>
              <div className="d-flex flex-column gap-2 mb-3">
                <span className="skeleton-box" style={{ width: '60%', height: '16px' }}></span>
                <span className="skeleton-box" style={{ width: '50%', height: '16px' }}></span>
              </div>
            </div>
            <div className="pt-3 border-top border-secondary border-opacity-25 d-flex gap-2">
              <span className="skeleton-box flex-grow-1" style={{ height: '36px' }}></span>
              <span className="skeleton-box" style={{ width: '90px', height: '36px' }}></span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Table Skeleton Loader for Rows
 */
export const SkeletonTable = ({ rows = 4, cols = 5 }) => {
  return (
    <div className="table-responsive">
      <table className="table table-custom align-middle mb-0">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i}>
                <span className="skeleton-box" style={{ width: '80px', height: '14px' }}></span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rIdx) => (
            <tr key={rIdx}>
              {Array.from({ length: cols }).map((_, cIdx) => (
                <td key={cIdx}>
                  <span className="skeleton-box" style={{ width: cIdx === 0 ? '50px' : '100px', height: '18px' }}></span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/**
 * Inline Button Spinner
 */
export const ButtonSpinner = ({ text = 'Processing...', size = 'sm' }) => {
  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className={`spinner-border spinner-border-${size}`} role="status" aria-hidden="true"></span>
      <span>{text}</span>
    </span>
  );
};

/**
 * Section Loading Overlay
 */
export const LoadingOverlay = ({ message = 'Updating...' }) => {
  return (
    <div className="loading-overlay animate-fade-in">
      <div className="spinner-border text-primary mb-2" role="status" style={{ color: '#6366f1' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <small className="text-light fw-medium">{message}</small>
    </div>
  );
};

export default LoadingSpinner;
