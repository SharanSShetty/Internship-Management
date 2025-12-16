import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserTie,
  faUserGraduate,
  faClipboardList,
  faSignOutAlt,
  faExclamationTriangle,
  faHome
} from '@fortawesome/free-solid-svg-icons';

const AssignPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleAssign = async () => {
    setStatus('');
    setIsLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/assign-students');
      setStatus(
        `${res.data.message} (${res.data.totalAssigned || 0} students assigned). Note: Faculties without seniority will not be assigned students.`
      );
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to assign students");
    }
    setIsLoading(false);
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const confirmLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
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
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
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
        <div style={headerStyle}>
          <div style={headerContentStyle}>
            <h1 style={welcomeTitleStyle}>Assign Students</h1>
            <p style={welcomeSubtitleStyle}>Automatically assign students to faculty based on availability</p>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={styles.card}>
              <h2 style={styles.title}>🎓 Admin Panel - Assign Students</h2>
              <button
                onClick={handleAssign}
                style={{ ...styles.button, ...(isLoading && styles.buttonDisabled) }}
                disabled={isLoading}
              >
                {isLoading ? 'Assigning...' : '🚀 Assign Students'}
              </button>
              {status && (
                <p style={styles.status} className="fade-in">{status}</p>
              )}
            </div>
          </div>
          <style jsx>{`
            .fade-in { animation: fadeIn 0.6s ease-in-out; }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            button:hover:not(:disabled) { transform: scale(1.05); background-color: #2563eb; }
          `}</style>
        </div>
      </div>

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

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(to right, #f0f4f8, #d9e2ec)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Arial, sans-serif',
  },
  card: {
    background: '#ffffff',
    padding: '40px',
    borderRadius: '15px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    maxWidth: '450px',
    width: '100%',
  },
  title: {
    marginBottom: '30px',
    fontSize: '24px',
    color: '#333',
  },
  button: {
    padding: '12px 25px',
    fontSize: '16px',
    borderRadius: '8px',
    backgroundColor: '#1d4ed8',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  buttonDisabled: {
    backgroundColor: '#94a3b8',
    cursor: 'not-allowed',
  },
  status: {
    marginTop: '20px',
    fontSize: '16px',
    color: '#1f2937',
  }
};

export default AssignPage;

// Sidebar and layout styles copied from Home.js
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

const navStyle = { flex: 1 };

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

const navIconStyle = { marginRight: '12px', fontSize: '16px' };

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

const headerStyle = {
  backgroundColor: '#ffffff',
  borderBottom: '1px solid #e2e8f0',
  padding: '24px 32px',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
};

const headerContentStyle = { maxWidth: '1200px', margin: '0 auto' };
const welcomeTitleStyle = { fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' };
const welcomeSubtitleStyle = { fontSize: '16px', color: '#64748b', margin: 0 };

// Logout modal styles
const modalOverlayStyle = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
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

const modalIconStyle = { fontSize: '48px', color: '#f59e0b', marginBottom: '16px' };
const modalTitleStyle = { fontSize: '20px', fontWeight: '600', color: '#1e293b', margin: '0 0 8px 0' };
const modalTextStyle = { fontSize: '14px', color: '#64748b', margin: '0 0 24px 0' };
const modalButtonsStyle = { display: 'flex', justifyContent: 'flex-end', gap: '12px' };
const cancelButtonStyle = { padding: '10px 20px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' };
const confirmButtonStyle = { padding: '10px 20px', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' };
