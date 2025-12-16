import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { 
  faUpload, 
  faTimes, 
  faTrash, 
  faSync, 
  faUserShield, 
  faCheck, 
  faUsers,
  faSpinner,
  faExclamationTriangle,
  faEye,
  faFileExcel,
  faToggleOn,
  faToggleOff,
  faUserGraduate,
  faClipboardList,
  faSignOutAlt,
  faHome
} from '@fortawesome/free-solid-svg-icons';

const FacultyList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const [faculty, setFaculty] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [file, setFile] = useState(null);
  const [formDisabled, setFormDisabled] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    fetchFaculty();
    fetchFormState();
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
  };

  const confirmLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const fetchFaculty = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/faculty')
      .then(res => {
        setFaculty(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchFormState = () => {
    axios.get('http://localhost:5000/api/formstate/faculty_form')
      .then(res => setFormDisabled(res.data.is_disabled))
      .catch(err => console.error('Failed to fetch form state:', err));
  };

  const handleToggleForm = async () => {
    try {
      const newState = !formDisabled;
      await axios.post('http://localhost:5000/api/formstate/faculty_form', {
        is_disabled: newState
      });
      setFormDisabled(newState);
      alert(`Faculty form has been ${newState ? 'disabled' : 'enabled'}.`);
    } catch (err) {
      alert('Failed to update form state.');
    }
  };

  const handleUpload = (e) => setFile(e.target.files[0]);

  const handleSubmit = async () => {
    if (!file) return alert("Please select a file.");
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:5000/api/preview-seniority', formData);
      setPreviewData(res.data);
      setShowModal(true);
      setUploading(false);
    } catch (err) {
      console.error(err);
      alert('Preview failed.');
      setUploading(false);
    }
  };

  const handleConfirm = async () => {
    if (!previewData?.matched) return;

    try {
      const updates = previewData.matched.map(m => ({
        name: m.originalName,
        seniority: m.newSeniority
      }));

      await axios.post('http://localhost:5000/api/confirm-seniority', { updates });
      alert('Seniority updated!');
      fetchFaculty();
      setPreviewData(null);
      setFile(null);
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update.');
    }
  };

  const handleSingleDelete = async (id) => {
    if (!window.confirm('Delete this faculty?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/faculty/${id}`);
      await axios.post('http://localhost:5000/api/faculty/reset-ids');
      fetchFaculty();
    } catch (err) {
      console.error(err);
      alert('Delete failed.');
    }
  };

  const handleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length < 2) return;
    if (!window.confirm('Delete selected faculty?')) return;

    try {
      await axios.post('http://localhost:5000/api/faculty/bulk-delete', { ids: selectedIds });
      await axios.post('http://localhost:5000/api/faculty/reset-ids');
      setSelectedIds([]);
      fetchFaculty();
    } catch (err) {
      console.error(err);
      alert('Bulk delete failed.');
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(faculty.map(f => f.id));
    } else {
      setSelectedIds([]);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={sidebarStyle}>
        <div style={sidebarHeaderStyle}>
          <div style={logoContainerStyle}>
            <div style={logoIconStyle}>
              <img 
                src="/logo.png" 
                alt="MIT Logo" 
                style={logoImageStyle}
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }}
              />
              <div style={{...logoFallbackStyle, display: 'none'}}>
                MIT
              </div>
            </div>
            <div>
              <h1 style={logoTitleStyle}>MIT</h1>
              <p style={logoSubtitleStyle}>Internship Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div style={navigationContainerStyle}>
          <nav style={navStyle}>
            {pathname !== '/home' && (
              <button onClick={() => handleNavigate('/home')} style={navButtonStyle}>
                <FontAwesomeIcon icon={faHome} style={navIconStyle} />
                Home
              </button>
            )}
            {pathname !== '/faculty-list' && (
              <button onClick={() => handleNavigate('/faculty-list')} style={navButtonStyle}>
                <FontAwesomeIcon icon={faUsers} style={navIconStyle} />
                All Faculty
              </button>
            )}
            {pathname !== '/student-list' && (
              <button onClick={() => handleNavigate('/student-list')} style={navButtonStyle}>
                <FontAwesomeIcon icon={faUserGraduate} style={navIconStyle} />
                Students
              </button>
            )}
            {pathname !== '/assign' && (
              <button onClick={() => handleNavigate('/assign')} style={navButtonStyle}>
                <FontAwesomeIcon icon={faClipboardList} style={navIconStyle} />
                Assign
              </button>
            )}
          </nav>

          <div style={logoutSectionStyle}>
            <button onClick={() => setShowLogoutModal(true)} style={logoutButtonStyle}>
              <FontAwesomeIcon icon={faSignOutAlt} style={navIconStyle} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={mainContentStyle}>
        <div style={styles.header}>
          <div style={styles.headerContent}>
            <h1 style={styles.pageTitle}>
              <FontAwesomeIcon icon={faUsers} style={styles.pageTitleIcon} />
              Faculty Management
            </h1>
            <p style={styles.pageSubtitle}>
              Manage faculty profiles, upload seniority data, and control form access
            </p>
          </div>
        </div>

        <div style={styles.content}>
          <div style={styles.contentContainer}>
            {/* Action Cards Grid */}
            <div style={styles.actionGrid}>
              {/* Upload Section */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={styles.actionIconContainer}>
                    <FontAwesomeIcon icon={faFileExcel} style={styles.actionIcon} />
                  </div>
                  <h3 style={styles.actionCardTitle}>Seniority Upload</h3>
                </div>
                <p style={styles.actionCardDescription}>
                  Upload Excel file to update faculty seniority rankings
                </p>
                <div style={styles.uploadSection}>
                  <input 
                    type="file" 
                    accept=".xlsx, .xls" 
                    onChange={handleUpload}
                    style={styles.fileInput}
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" style={styles.fileLabel}>
                    <FontAwesomeIcon icon={faUpload} style={styles.fileLabelIcon} />
                    Choose Excel File
                  </label>
                  {file && (
                    <div style={styles.fileInfo}>
                      <span style={styles.fileName}>{file.name}</span>
                    </div>
                  )}
                  <button 
                    onClick={handleSubmit} 
                    style={styles.previewButton}
                    disabled={!file || uploading}
                  >
                    {uploading ? (
                      <>
                        <FontAwesomeIcon icon={faSpinner} className="fa-spin" style={styles.buttonIcon} />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faEye} style={styles.buttonIcon} />
                        Preview Changes
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Form Control Section */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={{...styles.actionIconContainer, backgroundColor: formDisabled ? '#fecaca' : '#bbf7d0'}}>
                    <FontAwesomeIcon 
                      icon={formDisabled ? faToggleOff : faToggleOn} 
                      style={{...styles.actionIcon, color: formDisabled ? '#dc2626' : '#16a34a'}} 
                    />
                  </div>
                  <h3 style={styles.actionCardTitle}>Form Access Control</h3>
                </div>
                <p style={styles.actionCardDescription}>
                  Enable or disable faculty registration form access
                </p>
                <div style={styles.controlSection}>
                  <div style={styles.statusBadge}>
                    <span style={{
                      ...styles.statusText,
                      color: formDisabled ? '#dc2626' : '#16a34a'
                    }}>
                      Form is {formDisabled ? 'Disabled' : 'Enabled'}
                    </span>
                  </div>
                  <button 
                    style={{
                      ...styles.toggleButton,
                      backgroundColor: formDisabled ? '#16a34a' : '#dc2626'
                    }} 
                    onClick={handleToggleForm}
                  >
                    <FontAwesomeIcon icon={faUserShield} style={styles.buttonIcon} />
                    {formDisabled ? 'Enable Form' : 'Disable Form'}
                  </button>
                </div>
              </div>

              {/* Statistics Card */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={{...styles.actionIconContainer, backgroundColor: '#dbeafe'}}>
                    <FontAwesomeIcon icon={faUsers} style={{...styles.actionIcon, color: '#2563eb'}} />
                  </div>
                  <h3 style={styles.actionCardTitle}>Faculty Statistics</h3>
                </div>
                <div style={styles.statsGrid}>
                  <div style={styles.statItem}>
                    <span style={styles.statValue}>{faculty.length}</span>
                    <span style={styles.statLabel}>Total Faculty</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statValue}>{selectedIds.length}</span>
                    <span style={styles.statLabel}>Selected</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Faculty Table */}
            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h2 style={styles.tableTitle}>
                  <FontAwesomeIcon icon={faUsers} style={styles.tableTitleIcon} />
                  Faculty Directory
                </h2>
                {selectedIds.length > 1 && (
                  <button onClick={handleBulkDelete} style={styles.bulkDeleteButton}>
                    <FontAwesomeIcon icon={faTrash} style={styles.buttonIcon} />
                    Delete Selected ({selectedIds.length})
                  </button>
                )}
              </div>

              {loading ? (
                <div style={styles.loadingContainer}>
                  <FontAwesomeIcon icon={faSpinner} className="fa-spin" style={styles.loadingIcon} />
                  <p style={styles.loadingText}>Loading faculty data...</p>
                </div>
              ) : faculty.length === 0 ? (
                <div style={styles.emptyContainer}>
                  <FontAwesomeIcon icon={faExclamationTriangle} style={styles.emptyIcon} />
                  <p style={styles.emptyText}>No faculty members found</p>
                </div>
              ) : (
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeaderRow}>
                        <th style={styles.tableHeaderCell}>
                          <input
                            type="checkbox"
                            onChange={handleSelectAll}
                            checked={selectedIds.length === faculty.length && faculty.length > 0}
                            style={styles.checkbox}
                          />
                        </th>
                        <th style={styles.tableHeaderCell}>Name</th>
                        <th style={styles.tableHeaderCell}>Email</th>
                        <th style={styles.tableHeaderCell}>Phone</th>
                        <th style={styles.tableHeaderCell}>Seniority</th>
                        <th style={styles.tableHeaderCell}>Domains</th>
                        <th style={styles.tableHeaderCell}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {faculty.map((f) => (
                        <tr key={f.id} style={styles.tableRow}>
                          <td style={styles.tableCell}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(f.id)}
                              onChange={() => handleSelect(f.id)}
                              style={styles.checkbox}
                            />
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.nameCell}>
                              <span style={styles.facultyName}>{f.name}</span>
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <span style={styles.email}>{f.email}</span>
                          </td>
                          <td style={styles.tableCell}>
                            <span style={styles.phone}>{f.phone}</span>
                          </td>
                          <td style={styles.tableCell}>
                            <span style={styles.seniority}>
                              {f.seniority || 'Not Set'}
                            </span>
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.domainsCell}>
                              {
                                (() => {
                                  try {
                                    let domains = f.domains_json;
                                    if (typeof domains === 'string') domains = JSON.parse(domains);
                                    if (Array.isArray(domains)) {
                                      return domains.map((d, idx) => (
                                        <span key={idx} style={styles.domainTag}>
                                          {d.domain}
                                        </span>
                                      ));
                                    }
                                    return <span style={styles.invalidDomain}>Invalid</span>;
                                  } catch {
                                    return <span style={styles.invalidDomain}>Invalid</span>;
                                  }
                                })()
                              }
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <button 
                              onClick={() => handleSingleDelete(f.id)} 
                              style={styles.deleteButton}
                              title="Delete Faculty"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showModal && previewData && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div style={styles.modalHeaderContent}>
                <FontAwesomeIcon icon={faEye} style={styles.modalIcon} />
                <h3 style={styles.modalTitle}>Preview Seniority Updates</h3>
              </div>
              <button 
                style={styles.modalCloseButton}
                onClick={() => setShowModal(false)}
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div style={styles.modalBody}>
              {previewData.matched && previewData.matched.length > 0 && (
                <div style={styles.previewSection}>
                  <h4 style={styles.previewSectionTitle}>
                    <FontAwesomeIcon icon={faCheck} style={styles.previewSectionIcon} />
                    Matched Records ({previewData.matched.length})
                  </h4>
                  <div style={styles.previewTableContainer}>
                    <table style={styles.previewTable}>
                      <thead>
                        <tr>
                          <th style={styles.previewTableHeader}>Faculty Name</th>
                          <th style={styles.previewTableHeader}>New Seniority</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.matched.map((m, idx) => (
                          <tr key={idx} style={styles.previewTableRow}>
                            <td style={styles.previewTableCell}>{m.originalName}</td>
                            <td style={styles.previewTableCell}>
                              <span style={styles.seniorityBadge}>{m.newSeniority}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {previewData.unmatched && previewData.unmatched.length > 0 && (
                <div style={styles.unmatchedSection}>
                  <h4 style={styles.unmatchedTitle}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={styles.unmatchedIcon} />
                    Unmatched Names ({previewData.unmatched.length})
                  </h4>
                  <div style={styles.unmatchedList}>
                    {previewData.unmatched.map((name, idx) => (
                      <span key={idx} style={styles.unmatchedTag}>{name}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={styles.modalFooter}>
              <button 
                onClick={() => setShowModal(false)} 
                style={styles.modalCancelButton}
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirm} 
                style={styles.modalConfirmButton}
                disabled={!previewData.matched || previewData.matched.length === 0}
              >
                <FontAwesomeIcon icon={faCheck} style={styles.buttonIcon} />
                Confirm & Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={modalIconStyle} />
            <h3 style={modalTitleStyle}>Confirm Logout</h3>
            <p style={modalTextStyle}>Are you sure you want to logout?</p>
            <div style={modalButtonsStyle}>
              <button onClick={() => setShowLogoutModal(false)} style={cancelButtonStyle}>
                Cancel
              </button>
              <button onClick={confirmLogout} style={confirmButtonStyle}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Professional Styles
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  
  header: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '32px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  
  pageTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 8px 0',
    display: 'flex',
    alignItems: 'center',
    letterSpacing: '-0.025em',
  },
  
  pageTitleIcon: {
    marginRight: '16px',
    fontSize: '28px',
    color: '#3b82f6',
  },
  
  pageSubtitle: {
    fontSize: '16px',
    color: '#64748b',
    margin: '0',
    fontWeight: '400',
  },
  
  content: {
    padding: '32px',
  },
  
  contentContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  
  actionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  
  actionCard: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
    transition: 'all 0.2s ease',
  },
  
  actionCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  
  actionIconContainer: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
  },
  
  actionIcon: {
    fontSize: '18px',
    color: '#2563eb',
  },
  
  actionCardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0',
  },
  
  actionCardDescription: {
    fontSize: '14px',
    color: '#64748b',
    margin: '0 0 20px 0',
    lineHeight: '1.5',
  },
  
  uploadSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  
  fileInput: {
    display: 'none',
  },
  
  fileLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '12px 20px',
    backgroundColor: '#f8fafc',
    color: '#374151',
    border: '2px dashed #d1d5db',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    textAlign: 'center',
    justifyContent: 'center',
  },
  
  fileLabelIcon: {
    marginRight: '8px',
    fontSize: '16px',
  },
  
  fileInfo: {
    padding: '8px 12px',
    backgroundColor: '#f0f9ff',
    borderRadius: '6px',
    border: '1px solid #bae6fd',
  },
  
  fileName: {
    fontSize: '12px',
    color: '#0369a1',
    fontWeight: '500',
  },
  
  previewButton: {
    padding: '12px 20px',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  
  controlSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 12px',
    borderRadius: '20px',
    backgroundColor: '#f1f5f9',
  },
  
  statusText: {
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  
  toggleButton: {
    padding: '12px 20px',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginTop: '16px',
  },
  
  statItem: {
    textAlign: 'center',
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
  },
  
  statValue: {
    display: 'block',
    fontSize: '24px',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '4px',
  },
  
  statLabel: {
    fontSize: '12px',
    color: '#64748b',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  
  tableCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
  },
  
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
  },
  
  tableTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0',
    display: 'flex',
    alignItems: 'center',
  },
  
  tableTitleIcon: {
    marginRight: '12px',
    color: '#3b82f6',
  },
  
  bulkDeleteButton: {
    padding: '10px 16px',
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    gap: '16px',
  },
  
  loadingIcon: {
    fontSize: '32px',
    color: '#3b82f6',
  },
  
  loadingText: {
    fontSize: '16px',
    color: '#64748b',
    margin: '0',
  },
  
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    gap: '16px',
  },
  
  emptyIcon: {
    fontSize: '32px',
    color: '#f59e0b',
  },
  
  emptyText: {
    fontSize: '16px',
    color: '#64748b',
    margin: '0',
  },
  
  tableContainer: {
    overflowX: 'auto',
  },
  
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  
  tableHeaderRow: {
    backgroundColor: '#f8fafc',
  },
  
  tableHeaderCell: {
    padding: '16px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid #e5e7eb',
  },
  
  tableRow: {
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#f8fafc',
    },
  },
  
  tableCell: {
    padding: '16px',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle',
  },
  
  checkbox: {
    width: '16px',
    height: '16px',
    cursor: 'pointer',
  },
  
  nameCell: {
    display: 'flex',
    alignItems: 'center',
  },
  
  facultyName: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#1e293b',
  },
  
  email: {
    fontSize: '14px',
    color: '#3b82f6',
  },
  
  phone: {
    fontSize: '14px',
    color: '#64748b',
  },
  
  seniority: {
    fontSize: '14px',
    color: '#059669',
    fontWeight: '500',
  },
  
  domainsCell: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  
  domainTag: {
    padding: '2px 8px',
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    fontSize: '11px',
    fontWeight: '500',
    borderRadius: '12px',
    border: '1px solid #bfdbfe',
  },
  
  invalidDomain: {
    fontSize: '12px',
    color: '#dc2626',
    fontStyle: 'italic',
  },
  
  deleteButton: {
    padding: '8px 10px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    transition: 'all 0.2s ease',
  },
  
  buttonIcon: {
    marginRight: '4px',
  },
  
  // Modal Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '700px',
    maxHeight: '80vh',
    overflow: 'hidden',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
  },
  
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f8fafc',
  },
  
  modalHeaderContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  
  modalIcon: {
    fontSize: '20px',
    color: '#3b82f6',
  },
  
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0',
  },
  
  modalCloseButton: {
    padding: '8px',
    backgroundColor: 'transparent',
    color: '#6b7280',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '18px',
    transition: 'all 0.2s ease',
  },
  
  modalBody: {
    padding: '24px',
    overflowY: 'auto',
    flex: 1,
  },
  
  previewSection: {
    marginBottom: '24px',
  },
  
  previewSectionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#059669',
    margin: '0 0 16px 0',
    display: 'flex',
    alignItems: 'center',
  },
  
  previewSectionIcon: {
    marginRight: '8px',
    fontSize: '14px',
  },
  
  previewTableContainer: {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  
  previewTable: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  
  previewTableHeader: {
    padding: '12px 16px',
    backgroundColor: '#f8fafc',
    fontSize: '12px',
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    textAlign: 'left',
  },
  
  previewTableRow: {
    ':nth-child(even)': {
      backgroundColor: '#f8fafc',
    },
  },
  
  previewTableCell: {
    padding: '12px 16px',
    fontSize: '14px',
    color: '#1e293b',
    borderTop: '1px solid #f1f5f9',
  },
  
  seniorityBadge: {
    padding: '4px 8px',
    backgroundColor: '#dcfce7',
    color: '#166534',
    fontSize: '12px',
    fontWeight: '500',
    borderRadius: '6px',
    border: '1px solid #bbf7d0',
  },
  
  unmatchedSection: {
    padding: '16px',
    backgroundColor: '#fef2f2',
    borderRadius: '8px',
    border: '1px solid #fecaca',
  },
  
  unmatchedTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#dc2626',
    margin: '0 0 12px 0',
    display: 'flex',
    alignItems: 'center',
  },
  
  unmatchedIcon: {
    marginRight: '8px',
    fontSize: '12px',
  },
  
  unmatchedList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  
  unmatchedTag: {
    padding: '4px 8px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    fontSize: '12px',
    fontWeight: '500',
    borderRadius: '6px',
    border: '1px solid #fca5a5',
  },
  
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    padding: '24px',
    borderTop: '1px solid #e5e7eb',
    backgroundColor: '#f8fafc',
  },
  
  modalCancelButton: {
    padding: '10px 20px',
    backgroundColor: '#ffffff',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  
  modalConfirmButton: {
    padding: '10px 20px',
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
};

// Sidebar and Layout Styles (copied from Home.js for consistency)
const containerStyle = {
  display: 'flex',
  minHeight: '100vh',
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  backgroundColor: '#f8fafc',
};

const sidebarStyle = {
  width: '280px',
  backgroundColor: '#1e293b',
  color: '#f1f5f9',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '4px 0 24px rgba(0, 0, 0, 0.12)',
  position: 'relative',
  zIndex: 10,
};

const sidebarHeaderStyle = {
  padding: '32px 24px',
  borderBottom: '1px solid #334155',
};

const logoContainerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
};

const logoIconStyle = {
  width: '60px',
  height: '60px',
  backgroundColor: 'transparent',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: 'none',
  position: 'relative',
};

const logoImageStyle = {
  width: '52px',
  height: '52px',
  objectFit: 'contain',
  borderRadius: '4px',
};

const logoFallbackStyle = {
  fontSize: '14px',
  fontWeight: '700',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
};

const logoTitleStyle = {
  fontSize: '24px',
  fontWeight: '700',
  margin: 0,
  color: '#f1f5f9',
  letterSpacing: '-0.025em',
};

const logoSubtitleStyle = {
  fontSize: '14px',
  color: '#94a3b8',
  margin: '4px 0 0 0',
  fontWeight: '500',
};

const navigationContainerStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  padding: '0 24px',
};

const navStyle = {
  flex: 1,
};

const navButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '12px 16px',
  marginBottom: '8px',
  backgroundColor: 'transparent',
  color: '#cbd5e1',
  border: 'none',
  borderRadius: '8px',
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontWeight: '500',
  textAlign: 'left',
};

const navIconStyle = {
  marginRight: '12px',
  fontSize: '16px',
};

const logoutSectionStyle = {
  paddingTop: '24px',
  borderTop: '1px solid #334155',
  marginTop: 'auto',
  paddingBottom: '24px',
};

const logoutButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '12px 16px',
  backgroundColor: '#dc2626',
  color: '#ffffff',
  border: 'none',
  borderRadius: '8px',
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontWeight: '500',
};

const mainContentStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

// Logout Modal Styles (copied from Home.js)
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalBoxStyle = {
  backgroundColor: '#ffffff',
  padding: '32px',
  borderRadius: '12px',
  width: '400px',
  maxWidth: '90vw',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  textAlign: 'center',
};

const modalIconStyle = {
  fontSize: '48px',
  color: '#f59e0b',
  marginBottom: '16px',
};

const modalTitleStyle = {
  fontSize: '20px',
  fontWeight: '600',
  color: '#1e293b',
  margin: '0 0 8px 0',
};

const modalTextStyle = {
  fontSize: '14px',
  color: '#64748b',
  margin: '0 0 24px 0',
};

const modalButtonsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
};

const cancelButtonStyle = {
  padding: '10px 20px',
  backgroundColor: '#f1f5f9',
  color: '#475569',
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  fontSize: '14px',
  cursor: 'pointer',
  fontWeight: '500',
  transition: 'all 0.2s ease',
};

const confirmButtonStyle = {
  padding: '10px 20px',
  backgroundColor: '#dc2626',
  color: '#ffffff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  cursor: 'pointer',
  fontWeight: '500',
  transition: 'all 0.2s ease',
};

export default FacultyList;