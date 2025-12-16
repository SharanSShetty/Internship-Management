// FacultyLayout.jsx
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBars } from 'react-icons/fa';
import FacultySidebar from './FacultySidebar';

// Custom JWT decode function
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Error decoding token:', e);
    return null;
  }
};

const FacultyLayout = ({ children, title = 'Dashboard' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const verifyAuth = useCallback(() => {
    const token = localStorage.getItem('factoken');
    if (!token) {
      navigate('/faclogin', { state: { from: location.pathname } });
      return false;
    }

    try {
      const decoded = decodeJWT(token);
      if (!decoded || !decoded.email) {
        throw new Error('Invalid token format or missing email');
      }
      setEmail(decoded.email);
      return true;
    } catch (error) {
      console.error('Error verifying token:', error);
      localStorage.removeItem('factoken');
      navigate('/faclogin', { state: { from: location.pathname } });
      return false;
    }
  }, [navigate, location]);

  useEffect(() => {
    const isAuthenticated = verifyAuth();
    if (isAuthenticated) {
      setLoading(false);
    }
  }, [verifyAuth, location]);

  const handleLogout = () => {
    localStorage.removeItem('factoken');
    navigate('/faclogin');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingContent}>
          <div className="spinner"></div>
          <div style={{ fontSize: '18px', color: '#4b5563', marginTop: '16px' }}>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.layout}>
      {/* Sidebar */}
      <FacultySidebar 
        email={email} 
        onLogout={handleLogout} 
        currentPage={title}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
      />

      {/* Main Content */}
      <div style={styles.mainContainer}>
        {/* Hamburger Button */}
        <motion.button
          style={styles.hamburgerButton}
          whileHover={{ 
            backgroundColor: '#2563eb',
            scale: 1.05,
          }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleSidebar}
        >
          <FaBars style={{ fontSize: '20px' }} />
        </motion.button>

        <div style={styles.content}>
          {/* Page Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={styles.header}
          >
            <h1 style={styles.title}>{title}</h1>
          </motion.div>

          {/* Page Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={styles.pageContent}
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    backgroundColor: '#f8fafc',
    boxSizing: 'border-box',
  },
  mainContainer: {
    flex: 1,
    padding: '40px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    width: '100%',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  },
  hamburgerButton: {
    position: 'fixed',
    top: '24px',
    left: '24px',
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: '#1e40af',
    color: '#fff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(30, 64, 175, 0.3)',
    zIndex: 40,
    transition: 'all 0.3s ease',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  header: {
    marginBottom: '32px',
    paddingBottom: '24px',
    borderBottom: '1px solid #e5e7eb',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
    background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  pageContent: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06), 0 4px 24px rgba(0, 0, 0, 0.04)',
    border: '1px solid #f1f5f9',
    padding: '32px',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    width: '100%',
    backgroundColor: '#f8fafc',
  },
  loadingContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
};

export default FacultyLayout;