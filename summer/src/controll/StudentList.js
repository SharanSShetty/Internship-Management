import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { 
  faUsers, 
  faTrash, 
  faUserShield, 
  faFilePdf,
  faSpinner,
  faExclamationTriangle,
  faGraduationCap,
  faToggleOn,
  faToggleOff,
  faExpand,
  faTimes,
  faEye,
  faUserGraduate,
  faBuilding,
  faEnvelope,
  faChartLine,
  faBriefcase,
  faFileAlt,
  faUserTie,
  faClipboardList,
  faSignOutAlt,
  faHome
} from '@fortawesome/free-solid-svg-icons';

const StudentList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const [formEnabled, setFormEnabled] = useState(true);
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const iframeRef = useRef(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchFormState();
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
  };

  const confirmLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const fetchStudents = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/students')
      .then(res => {
        setStudents(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching students:', err);
        setLoading(false);
      });
  };

  const fetchFormState = () => {
    axios.get('http://localhost:5000/api/form/status')
      .then(res => setFormEnabled(res.data.enabled))
      .catch(err => console.error('Error getting form status:', err));
  };

  const toggleForm = () => {
    setUpdating(true);
    const newState = !formEnabled;
    axios.post('http://localhost:5000/api/form/status', { enabled: newState })
      .then(res => {
        setFormEnabled(newState);
        alert(res.data.message);
        setUpdating(false);
      })
      .catch(err => {
        console.error('Error updating form status:', err);
        setUpdating(false);
      });
  };

  const handleSingleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;

    axios.delete(`http://localhost:5000/api/student/${id}`)
      .then(() => {
        alert('Student deleted');
        fetchStudents();
      })
      .catch(err => console.error('Error deleting student:', err));
  };

  const handleBulkDelete = () => {
    if (selected.length === 0) return alert('No students selected.');
    if (!window.confirm('Delete selected students?')) return;

    axios.post('http://localhost:5000/api/student/bulk-delete', { ids: selected })
      .then(() => {
        alert('Selected students deleted');
        setSelected([]);
        fetchStudents();
      })
      .catch(err => console.error('Bulk delete failed:', err));
  };

  const handleCheckboxChange = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelected(students.map(s => s.id));
    } else {
      setSelected([]);
    }
  };

  const handleFullScreen = () => {
    if (iframeRef.current) {
      if (iframeRef.current.requestFullscreen) {
        iframeRef.current.requestFullscreen();
      } else if (iframeRef.current.webkitRequestFullscreen) {
        iframeRef.current.webkitRequestFullscreen();
      } else if (iframeRef.current.mozRequestFullScreen) {
        iframeRef.current.mozRequestFullScreen();
      } else if (iframeRef.current.msRequestFullscreen) {
        iframeRef.current.msRequestFullscreen();
      } else {
        alert('Fullscreen not supported in this browser.');
      }
    }
  };

  const assignedStudents = students.filter(s => s.assigned_to_name).length;
  const unassignedStudents = students.length - assignedStudents;
  const avgCGPA = students.length > 0 
    ? (students.reduce((sum, s) => sum + parseFloat(s.cgpa || 0), 0) / students.length).toFixed(2)
    : '0.00';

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
                onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
              <div style={{ ...logoFallbackStyle, display: 'none' }}>MIT</div>
            </div>
            <div>
              <h1 style={logoTitleStyle}>MIT</h1>
              <p style={logoSubtitleStyle}>Internship Portal</p>
            </div>
          </div>
        </div>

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
                <FontAwesomeIcon icon={faUserTie} style={navIconStyle} />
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
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerContent}>
            <h1 style={styles.pageTitle}>
              <FontAwesomeIcon icon={faUserGraduate} style={styles.pageTitleIcon} />
              Student Management
            </h1>
            <p style={styles.pageSubtitle}>
              Monitor student registrations, manage form access, and review applications
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div style={styles.content}>
          <div style={styles.contentContainer}>
            {/* Statistics and Controls Grid */}
            <div style={styles.actionGrid}>
              {/* Form Control Card */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={{ ...styles.actionIconContainer, backgroundColor: formEnabled ? '#bbf7d0' : '#fecaca' }}>
                    <FontAwesomeIcon icon={formEnabled ? faToggleOn : faToggleOff} style={{ ...styles.actionIcon, color: formEnabled ? '#16a34a' : '#dc2626' }} />
                  </div>
                  <h3 style={styles.actionCardTitle}>Student Form Control</h3>
                </div>
                <p style={styles.actionCardDescription}>Enable or disable student registration form access</p>
                <div style={styles.controlSection}>
                  <div style={styles.statusBadge}>
                    <span style={{ ...styles.statusText, color: formEnabled ? '#16a34a' : '#dc2626' }}>Form is {formEnabled ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  <button style={{ ...styles.toggleButton, backgroundColor: formEnabled ? '#dc2626' : '#16a34a' }} onClick={toggleForm} disabled={updating}>
                    {updating ? (<><FontAwesomeIcon icon={faSpinner} className="fa-spin" style={styles.buttonIcon} />Updating...</>) : (<><FontAwesomeIcon icon={faUserShield} style={styles.buttonIcon} />{formEnabled ? 'Disable Form' : 'Enable Form'}</>)}
                  </button>
                </div>
              </div>

              {/* Statistics Card */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={{ ...styles.actionIconContainer, backgroundColor: '#dbeafe' }}>
                    <FontAwesomeIcon icon={faChartLine} style={{ ...styles.actionIcon, color: '#2563eb' }} />
                  </div>
                  <h3 style={styles.actionCardTitle}>Registration Statistics</h3>
                </div>
                <div style={styles.statsGrid}>
                  <div style={styles.statItem}>
                    <span style={{ ...styles.statValue, color: '#2563eb' }}>{students.length}</span>
                    <span style={styles.statLabel}>Total Students</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={{ ...styles.statValue, color: '#16a34a' }}>{assignedStudents}</span>
                    <span style={styles.statLabel}>Assigned</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={{ ...styles.statValue, color: '#f59e0b' }}>{unassignedStudents}</span>
                    <span style={styles.statLabel}>Unassigned</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={{ ...styles.statValue, color: '#8b5cf6' }}>{avgCGPA}</span>
                    <span style={styles.statLabel}>Avg CGPA</span>
                  </div>
                </div>
              </div>

              {/* Selection Summary Card */}
              <div style={styles.actionCard}>
                <div style={styles.actionCardHeader}>
                  <div style={{ ...styles.actionIconContainer, backgroundColor: '#fef3c7' }}>
                    <FontAwesomeIcon icon={faUsers} style={{ ...styles.actionIcon, color: '#d97706' }} />
                  </div>
                  <h3 style={styles.actionCardTitle}>Selection Summary</h3>
                </div>
                <div style={styles.selectionInfo}>
                  <div style={styles.selectionItem}>
                    <span style={styles.selectionCount}>{selected.length}</span>
                    <span style={styles.selectionLabel}>Selected Students</span>
                  </div>
                  {selected.length > 1 && (
                    <button onClick={handleBulkDelete} style={styles.bulkActionButton}>
                      <FontAwesomeIcon icon={faTrash} style={styles.buttonIcon} />
                      Delete Selected
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Students Table */}
            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h2 style={styles.tableTitle}>
                  <FontAwesomeIcon icon={faGraduationCap} style={styles.tableTitleIcon} />
                  Student Directory
                </h2>
                <div style={styles.tableHeaderActions}>
                  <span style={styles.recordCount}>{students.length} {students.length === 1 ? 'student' : 'students'} registered</span>
                </div>
              </div>

              {loading ? (
                <div style={styles.loadingContainer}>
                  <FontAwesomeIcon icon={faSpinner} className="fa-spin" style={styles.loadingIcon} />
                  <p style={styles.loadingText}>Loading student data...</p>
                </div>
              ) : students.length === 0 ? (
                <div style={styles.emptyContainer}>
                  <FontAwesomeIcon icon={faExclamationTriangle} style={styles.emptyIcon} />
                  <p style={styles.emptyText}>No students registered yet</p>
                </div>
              ) : (
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeaderRow}>
                        <th style={styles.tableHeaderCell}>
                          <input type="checkbox" checked={selected.length === students.length && students.length > 0} onChange={handleSelectAll} style={styles.checkbox} />
                        </th>
                        <th style={styles.tableHeaderCell}>ID</th>
                        <th style={styles.tableHeaderCell}>Student Info</th>
                        <th style={styles.tableHeaderCell}>Institution</th>
                        <th style={styles.tableHeaderCell}>CGPA</th>
                        <th style={styles.tableHeaderCell}>Domain</th>
                        <th style={styles.tableHeaderCell}>Resume</th>
                        <th style={styles.tableHeaderCell}>Assignment</th>
                        <th style={styles.tableHeaderCell}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(student => (
                        <tr key={student.id} style={styles.tableRow}>
                          <td style={styles.tableCell}>
                            <input type="checkbox" checked={selected.includes(student.id)} onChange={() => handleCheckboxChange(student.id)} style={styles.checkbox} />
                          </td>
                          <td style={styles.tableCell}><span style={styles.studentId}>#{student.id}</span></td>
                          <td style={styles.tableCell}>
                            <div style={styles.studentInfo}>
                              <div style={styles.studentName}>{student.name}</div>
                              <div style={styles.studentEmail}><FontAwesomeIcon icon={faEnvelope} style={styles.infoIcon} />{student.email}</div>
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.institutionInfo}><FontAwesomeIcon icon={faBuilding} style={styles.infoIcon} /><span>{student.institution}</span></div>
                          </td>
                          <td style={styles.tableCell}><span style={styles.cgpa}>{student.cgpa}</span></td>
                          <td style={styles.tableCell}><span style={styles.domainTag}>{student.domain}</span></td>
                          <td style={styles.tableCell}>
                            {student.resume ? (
                              <button onClick={() => setSelectedResume(`http://localhost:5000/resume/${student.resume}`)} style={styles.resumeButton} title="View Resume">
                                <FontAwesomeIcon icon={faFilePdf} style={styles.resumeIcon} />
                                <span>View</span>
                              </button>
                            ) : (
                              <span style={styles.noResume}>No Resume</span>
                            )}
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.assignmentInfo}>
                              {student.assigned_to_name ? (
                                <div style={styles.assignedInfo}>
                                  <FontAwesomeIcon icon={faUserShield} style={styles.assignedIcon} />
                                  <span style={styles.assignedName}>{student.assigned_to_name}</span>
                                </div>
                              ) : (
                                <span style={styles.unassigned}>Not Assigned</span>
                              )}
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <button onClick={() => handleSingleDelete(student.id)} style={styles.deleteButton} title="Delete Student">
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

        {/* Resume Preview Modal */}
        {selectedResume && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <div style={styles.modalHeaderContent}>
                  <FontAwesomeIcon icon={faFileAlt} style={styles.modalIcon} />
                  <h3 style={styles.modalTitle}>Resume Preview</h3>
                </div>
                <div style={styles.modalHeaderActions}>
                  <button onClick={handleFullScreen} style={styles.fullscreenButton}>
                    <FontAwesomeIcon icon={faExpand} style={styles.buttonIcon} />
                    Fullscreen
                  </button>
                  <button onClick={() => setSelectedResume(null)} style={styles.modalCloseButton}>
                    <FontAwesomeIcon icon={faTimes} />
                  </button>
                </div>
              </div>
              <div style={styles.modalBody}>
                <iframe ref={iframeRef} src={selectedResume} title="Resume PDF" style={styles.resumeFrame} />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={modalIconStyle} />
            <h3 style={modalTitleStyle}>Confirm Logout</h3>
            <p style={modalTextStyle}>Are you sure you want to logout?</p>
            <div style={modalButtonsStyle}>
              <button onClick={() => setShowLogoutModal(false)} style={cancelButtonStyle}>Cancel</button>
              <button onClick={confirmLogout} style={confirmButtonStyle}>Logout</button>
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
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
  },
  
  actionIcon: {
    fontSize: '18px',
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
    alignSelf: 'flex-start',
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
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '4px',
  },
  
  statLabel: {
    fontSize: '11px',
    color: '#64748b',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  
  selectionInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '16px',
  },
  
  selectionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
  },
  
  selectionCount: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#d97706',
  },
  
  selectionLabel: {
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '500',
  },
  
  bulkActionButton: {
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
  
  tableHeaderActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  
  recordCount: {
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '500',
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
  
  studentId: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  
  studentInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  
  studentName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1e293b',
  },
  
  studentEmail: {
    fontSize: '12px',
    color: '#3b82f6',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  
  institutionInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    color: '#64748b',
  },
  
  infoIcon: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  
  cgpa: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#059669',
    padding: '4px 8px',
    backgroundColor: '#dcfce7',
    borderRadius: '6px',
    border: '1px solid #bbf7d0',
    display: 'inline-block',
  },
  
  domainTag: {
    padding: '4px 12px',
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    fontSize: '12px',
    fontWeight: '500',
    borderRadius: '16px',
    border: '1px solid #bfdbfe',
    display: 'inline-block',
  },
  
  resumeButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  
  resumeIcon: {
    fontSize: '14px',
  },
  
  noResume: {
    fontSize: '12px',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  
  assignmentInfo: {
    minWidth: '120px',
  },
  
  assignedInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    backgroundColor: '#f0f9ff',
    borderRadius: '6px',
    border: '1px solid #bae6fd',
  },
  
  assignedIcon: {
    fontSize: '12px',
    color: '#0369a1',
  },
  
  assignedName: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#0369a1',
  },
  
  unassigned: {
    fontSize: '12px',
    color: '#f59e0b',
    fontWeight: '500',
    padding: '4px 8px',
    backgroundColor: '#fef3c7',
    borderRadius: '6px',
    border: '1px solid #fed7aa',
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
    maxWidth: '900px',
    height: '80vh',
    overflow: 'hidden',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
  },
  
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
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
    color: '#dc2626',
  },
  
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0',
  },
  
  modalHeaderActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  
  fullscreenButton: {
    padding: '8px 12px',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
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
    flex: 1,
    padding: '0',
    overflow: 'hidden',
  },
  
  resumeFrame: {
    width: '100%',
    height: '100%',
    border: 'none',
    backgroundColor: '#f8fafc',
  },
  
  // Sidebar and layout styles
  containerStyle: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    backgroundColor: '#f8fafc',
  },
  
  sidebarStyle: {
    width: '280px',
    backgroundColor: '#1e293b',
    color: '#f1f5f9',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '4px 0 24px rgba(0, 0, 0, 0.12)',
    position: 'relative',
    zIndex: 10,
  },
  
  sidebarHeaderStyle: {
    padding: '32px 24px',
    borderBottom: '1px solid #334155',
  },
  
  logoContainerStyle: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  
  logoIconStyle: {
    width: '60px',
    height: '60px',
    backgroundColor: 'transparent',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'none',
    position: 'relative',
  },
  
  logoImageStyle: {
    width: '52px',
    height: '52px',
    objectFit: 'contain',
    borderRadius: '4px',
  },
  
  logoFallbackStyle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  
  logoTitleStyle: {
    fontSize: '24px',
    fontWeight: '700',
    margin: 0,
    color: '#f1f5f9',
    letterSpacing: '-0.025em',
  },
  
  logoSubtitleStyle: {
    fontSize: '14px',
    color: '#94a3b8',
    margin: '4px 0 0 0',
    fontWeight: '500',
  },
  
  navigationContainerStyle: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '0 24px',
  },
  
  navStyle: { flex: 1 },
  
  navButtonStyle: {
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
  },
  
  navIconStyle: { marginRight: '12px', fontSize: '16px' },
  
  logoutSectionStyle: {
    paddingTop: '24px',
    borderTop: '1px solid #334155',
    marginTop: 'auto',
    paddingBottom: '24px',
  },
  
  logoutButtonStyle: {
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
  },
  
  mainContentStyle: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  
  // Logout modal styles
  modalOverlayStyle: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  
  modalBoxStyle: {
    backgroundColor: '#ffffff',
    padding: '32px',
    borderRadius: '12px',
    width: '400px',
    maxWidth: '90vw',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    textAlign: 'center',
  },
  
  modalIconStyle: { fontSize: '48px', color: '#f59e0b', marginBottom: '16px' },
  modalTitleStyle: { fontSize: '20px', fontWeight: '600', color: '#1e293b', margin: '0 0 8px 0' },
  modalTextStyle: { fontSize: '14px', color: '#64748b', margin: '0 0 24px 0' },
  modalButtonsStyle: { display: 'flex', justifyContent: 'flex-end', gap: '12px' },
  cancelButtonStyle: { padding: '10px 20px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' },
  confirmButtonStyle: { padding: '10px 20px', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' },
};

// Expose sidebar/layout styles as top-level constants for JSX references
const {
  containerStyle,
  sidebarStyle,
  sidebarHeaderStyle,
  logoContainerStyle,
  logoIconStyle,
  logoImageStyle,
  logoFallbackStyle,
  logoTitleStyle,
  logoSubtitleStyle,
  navigationContainerStyle,
  navStyle,
  navButtonStyle,
  navIconStyle,
  logoutSectionStyle,
  logoutButtonStyle,
  mainContentStyle,
  modalOverlayStyle,
  modalBoxStyle,
  modalIconStyle,
  modalTitleStyle,
  modalTextStyle,
  modalButtonsStyle,
  cancelButtonStyle,
  confirmButtonStyle,
} = styles;

export default StudentList;