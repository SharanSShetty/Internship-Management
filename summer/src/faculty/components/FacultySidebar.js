// FacultySidebar.jsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaSignOutAlt, 
  FaUserGraduate, 
  FaWpforms, 
  FaHome,
  FaUserEdit,
  FaClipboardList,
  FaTimes
} from 'react-icons/fa';

const FacultySidebar = ({ email, onLogout, currentPage = 'Dashboard', isOpen, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { 
      path: 'Dashboard', 
      icon: <FaHome />, 
      label: 'Dashboard',
      onClick: () => {
        navigate('/dashboard');
        onToggle();
      }
    },
    { 
      path: 'Choose Domain', 
      icon: <FaWpforms />, 
      label: 'Choose Domain',
      onClick: () => {
        navigate('/faculty-form');
        onToggle();
      }
    },
    { 
      path: 'Edit Form', 
      icon: <FaUserEdit />, 
      label: 'Edit Form',
      onClick: () => {
        navigate('/edit-form');
        onToggle();
      }
    },
    { 
      path: 'View Students', 
      icon: <FaUserGraduate />, 
      label: 'View Students',
      onClick: () => {
        navigate('/assigned');
        onToggle();
      }
    }
  ];

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 49,
      backdropFilter: 'blur(4px)',
    },
    sidebar: {
      width: '280px',
      background: 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      padding: '32px 24px',
      boxShadow: '4px 0 24px rgba(30, 58, 138, 0.12)',
      position: 'fixed',
      overflowY: 'auto',
      height: '100vh',
      left: 0,
      top: 0,
      zIndex: 50,
      boxSizing: 'border-box',
    },
    sidebarOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
      pointerEvents: 'none',
    },
    sidebarContent: {
      position: 'relative',
      zIndex: 1,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    },
    closeButton: {
      position: 'absolute',
      top: '24px',
      right: '24px',
      background: 'rgba(255, 255, 255, 0.1)',
      border: 'none',
      color: '#fff',
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: '18px',
      zIndex: 2,
    },
    logoSection: {
      marginBottom: '32px',
      textAlign: 'center',
      marginTop: '24px',
    },
    logoContainer: {
      position: 'relative',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoImage: {
      height: '60px',
      width: 'auto',
      objectFit: 'contain',
      marginBottom: '8px',
    },
    sidebarTitle: {
      fontSize: '24px',
      fontWeight: '700',
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      paddingBottom: '24px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
    },
    avatar: {
      width: '44px',
      height: '44px',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: '700',
      fontSize: '18px',
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
    },
    navSection: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      marginTop: '16px',
    },
    navButton: {
      backgroundColor: 'transparent',
      color: 'rgba(255, 255, 255, 0.8)',
      border: 'none',
      borderRadius: '12px',
      padding: '14px 20px',
      fontSize: '15px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      backdropFilter: 'blur(10px)',
      position: 'relative',
      overflow: 'hidden',
      textAlign: 'left',
    },
    activeNavButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      color: '#fff',
      boxShadow: '0 4px 16px rgba(255, 255, 255, 0.1)',
    },
    icon: {
      fontSize: '18px',
      opacity: '0.9',
      minWidth: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoutButton: {
      backgroundColor: 'rgba(239, 68, 68, 0.9)',
      marginTop: 'auto',
      backdropFilter: 'blur(10px)',
    },
    userInfo: {
      marginTop: 'auto',
      paddingTop: '16px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    },
    userEmail: {
      fontSize: '14px',
      color: 'rgba(255, 255, 255, 0.8)',
      marginTop: '8px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
  };

  const sidebarVariants = {
    open: {
      x: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }
    },
    closed: {
      x: '-100%',
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }
    }
  };

  const overlayVariants = {
    open: {
      opacity: 1,
      transition: { duration: 0.3 }
    },
    closed: {
      opacity: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            style={styles.overlay}
            variants={overlayVariants}
            initial="closed"
            animate="open"
            exit="closed"
            onClick={onToggle}
          />

          {/* Sidebar */}
          <motion.div
            style={styles.sidebar}
            variants={sidebarVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >
            <motion.button
              style={styles.closeButton}
              whileHover={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                transform: 'rotate(90deg)',
              }}
              whileTap={{ scale: 0.9 }}
              onClick={onToggle}
            >
              <FaTimes />
            </motion.button>

            <div style={styles.sidebarOverlay}></div>
            <div style={styles.sidebarContent}>
              <div style={styles.logoSection}>
                <div style={styles.logoContainer}>
                  <img 
                    src="/logo.png" 
                    alt="MIT Logo" 
                    style={styles.logoImage}
                  />
                </div>
              </div>
              
              <div style={styles.sidebarTitle}>
                <div style={styles.avatar}>
                  {email ? email.charAt(0).toUpperCase() : 'F'}
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '700' }}>Faculty Panel</div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '2px' }}>{currentPage}</div>
                </div>
              </div>

              <div style={styles.navSection}>
                {navItems.map((item) => (
                  <motion.button
                    key={item.path}
                    style={{
                      ...styles.navButton,
                      ...(currentPage === item.path ? styles.activeNavButton : {}),
                    }}
                    whileHover={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      transform: 'translateX(4px)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={item.onClick}
                  >
                    <span style={styles.icon}>{item.icon}</span>
                    {item.label}
                  </motion.button>
                ))}

                <motion.button
                  style={{ ...styles.navButton, ...styles.logoutButton }}
                  whileHover={{ 
                    backgroundColor: '#ef4444',
                    transform: 'translateX(4px)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onLogout}
                >
                  <FaSignOutAlt style={styles.icon} />
                  Logout
                </motion.button>
              </div>

              <div style={styles.userInfo}>
                <div style={styles.userEmail} title={email}>
                  {email || 'faculty@example.com'}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FacultySidebar;