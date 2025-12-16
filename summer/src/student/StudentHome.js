import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { motion } from 'framer-motion';
import {
  FaSignOutAlt, FaUserGraduate, FaHome,
  FaWpforms, FaArrowRight, FaSun, FaMoon, FaCloud,
  FaUser, FaClock, FaCalendarAlt, FaCheckCircle, FaPlusCircle
} from 'react-icons/fa';
import axios from 'axios';

export default function StudentHome() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [greeting, setGreeting] = useState('');
  const [greetingIcon, setGreetingIcon] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('studenttoken');
    if (!token) return navigate('/studlogin');

    try {
      const decoded = jwtDecode(token);
      setEmail(decoded.email);
      
      // Extract name from email for personalization
      const emailName = decoded.email.split('@')[0];
      const formattedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
      setUserName(formattedName);

      const updateGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) {
          setGreeting("Good Morning");
          setGreetingIcon(<FaSun />);
        } else if (hour < 17) {
          setGreeting("Good Afternoon");
          setGreetingIcon(<FaCloud />);
        } else {
          setGreeting("Good Evening");
          setGreetingIcon(<FaMoon />);
        }
      };

      updateGreeting();

      // Update time every second
      const timeInterval = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);

      // Check if student has registered
      axios
        .get(`http://localhost:5000/api/student/view?email=${decoded.email}`)
        .then(res => {
          if (res.data && Object.keys(res.data).length > 0) {
            setIsRegistered(true);
          } else {
            setIsRegistered(false);
          }
        })
        .catch(err => {
          console.error("Error checking registration:", err);
          setIsRegistered(false);
        });

      return () => clearInterval(timeInterval);
    } catch {
      localStorage.removeItem('studenttoken');
      navigate('/studlogin');
    }
  }, [navigate]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('studenttoken');
    navigate('/studlogin');
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString([], { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div style={styles.container}>
      {/* Background decoration */}
      <div style={styles.backgroundDecoration}></div>
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={styles.mainCard}
      >
        {/* Header Section */}
        <div style={styles.header}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            style={styles.iconContainer}
          >
            <img 
              src="/public/logo.png" 
              alt="Organization Logo" 
              style={styles.logoImage}
              onError={(e) => {
                // Fallback to home icon if logo fails to load
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <FaHome style={{...styles.homeIcon, display: 'none'}} />
          </motion.div>
          
          <div style={styles.headerText}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              style={styles.welcomeSection}
            >
              <h1 style={styles.welcomeTitle}>Student Dashboard</h1>
              <p style={styles.platformSubtitle}>Summer Internship Program 2024</p>
            </motion.div>
          </div>
        </div>

        {/* Greeting Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={styles.greetingSection}
        >
          <div style={styles.greetingCard}>
            <div style={styles.greetingContent}>
              <div style={styles.greetingIconWrapper}>
                {greetingIcon}
              </div>
              <div style={styles.greetingText}>
                <h2 style={styles.greetingMessage}>
                  {greeting}, {userName}!
                </h2>
                <p style={styles.greetingSubtext}>
                  Welcome back to your personalized dashboard
                </p>
              </div>
            </div>
            
            <div style={styles.timeSection}>
              <div style={styles.timeCard}>
                <FaClock style={styles.timeIcon} />
                <div style={styles.timeInfo}>
                  <div style={styles.currentTime}>{formatTime(currentTime)}</div>
                  <div style={styles.currentDate}>{formatDate(currentTime)}</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Status Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={styles.statusSection}
        >
          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>
              <FaUser style={styles.statusIcon} />
              <h3 style={styles.statusTitle}>Account Status</h3>
            </div>
            <div style={styles.statusContent}>
              <div style={styles.userEmail}>
                <span style={styles.emailLabel}>Email:</span>
                <span style={styles.emailValue}>{email}</span>
              </div>
              <div style={styles.applicationStatus}>
                <span style={styles.statusLabel}>Application:</span>
                <div style={isRegistered ? styles.statusRegistered : styles.statusNotRegistered}>
                  {isRegistered ? (
                    <>
                      <FaCheckCircle style={styles.statusIndicatorIcon} />
                      <span>Submitted</span>
                    </>
                  ) : (
                    <>
                      <FaPlusCircle style={styles.statusIndicatorIcon} />
                      <span>Pending</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={styles.actionSection}
        >
          <h3 style={styles.actionTitle}>Quick Actions</h3>
          
          <div style={styles.buttonGrid}>
            {/* Apply Button */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/student-form')}
              style={styles.primaryButton}
            >
              <div style={styles.buttonIcon}>
                <FaWpforms />
              </div>
              <div style={styles.buttonContent}>
                <span style={styles.buttonTitle}>Apply for Internship</span>
                <span style={styles.buttonSubtitle}>Submit your application</span>
              </div>
              <FaArrowRight style={styles.buttonArrow} />
            </motion.button>

            {/* View Application Button */}
            <motion.button
              whileHover={isRegistered ? { scale: 1.02, y: -2 } : {}}
              whileTap={isRegistered ? { scale: 0.98 } : {}}
              onClick={() => isRegistered && navigate('/application')}
              disabled={!isRegistered}
              style={isRegistered ? styles.secondaryButton : styles.disabledButton}
            >
              <div style={styles.buttonIcon}>
                <FaArrowRight />
              </div>
              <div style={styles.buttonContent}>
                <span style={styles.buttonTitle}>View My Application</span>
                <span style={styles.buttonSubtitle}>
                  {isRegistered ? 'Check application details' : 'Complete application first'}
                </span>
              </div>
              {isRegistered && <FaArrowRight style={styles.buttonArrow} />}
            </motion.button>
          </div>
        </motion.div>

        {/* Logout Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          style={styles.logoutSection}
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            <FaSignOutAlt style={styles.logoutIcon} />
            <span>Sign Out</span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={styles.modalOverlay}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 20 }}
            style={styles.modal}
          >
            <div style={styles.modalHeader}>
              <div style={styles.modalIconContainer}>
                <FaUserGraduate style={styles.modalIcon} />
              </div>
              <h2 style={styles.modalTitle}>Confirm Sign Out</h2>
              <p style={styles.modalSubtitle}>Are you sure you want to sign out of your account?</p>
            </div>
            
            <div style={styles.modalUserInfo}>
              <div style={styles.userInfoCard}>
                <FaUser style={styles.userInfoIcon} />
                <div style={styles.userInfoText}>
                  <div style={styles.userInfoName}>{userName}</div>
                  <div style={styles.userInfoEmail}>{email}</div>
                </div>
              </div>
            </div>
            
            <div style={styles.modalActions}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={confirmLogout}
                style={styles.confirmButton}
              >
                Yes, Sign Out
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={cancelLogout}
                style={styles.cancelButton}
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#ffffff',
    minHeight: '100vh',
    padding: '1rem',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    position: 'relative',
    overflow: 'hidden'
  },
  backgroundDecoration: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `
      radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(16, 185, 129, 0.03) 0%, transparent 50%)
    `,
    pointerEvents: 'none',
    zIndex: -1
  },
  mainCard: {
    maxWidth: '800px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
    borderRadius: '24px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)',
    border: '1px solid rgba(229, 231, 235, 0.3)',
    padding: '2rem',
    position: 'relative'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid #f1f5f9'
  },
  iconContainer: {
    width: '64px',
    height: '64px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '1.5rem',
    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)'
  },
  logoImage: {
    width: '36px',
    height: '36px',
    objectFit: 'contain',
    filter: 'brightness(0) invert(1)', // Makes logo white to match the gradient background
    display: 'block'
  },
  homeIcon: {
    fontSize: '24px',
    color: '#ffffff'
  },
  headerText: {
    flex: 1
  },
  welcomeSection: {},
  welcomeTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#1f2937',
    margin: '0 0 0.25rem 0',
    letterSpacing: '-0.025em'
  },
  platformSubtitle: {
    fontSize: '1rem',
    color: '#6b7280',
    margin: 0,
    fontWeight: '500'
  },
  greetingSection: {
    marginBottom: '2rem'
  },
  greetingCard: {
    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    borderRadius: '16px',
    padding: '1.5rem',
    border: '1px solid #e2e8f0'
  },
  greetingContent: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  greetingIconWrapper: {
    width: '48px',
    height: '48px',
    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '1rem',
    fontSize: '20px',
    color: '#ffffff',
    boxShadow: '0 4px 12px rgba(251, 191, 36, 0.2)'
  },
  greetingText: {
    flex: 1
  },
  greetingMessage: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 0.25rem 0'
  },
  greetingSubtext: {
    fontSize: '1rem',
    color: '#6b7280',
    margin: 0
  },
  timeSection: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1rem'
  },
  timeCard: {
    display: 'flex',
    alignItems: 'center'
  },
  timeIcon: {
    fontSize: '16px',
    color: '#6b7280',
    marginRight: '0.75rem'
  },
  timeInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  currentTime: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#1f2937'
  },
  currentDate: {
    fontSize: '0.9rem',
    color: '#6b7280'
  },
  statusSection: {
    marginBottom: '2rem'
  },
  statusCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '1.5rem'
  },
  statusHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  statusIcon: {
    fontSize: '18px',
    color: '#6b7280',
    marginRight: '0.75rem'
  },
  statusTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0
  },
  statusContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  userEmail: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  emailLabel: {
    fontSize: '0.9rem',
    color: '#6b7280',
    fontWeight: '500'
  },
  emailValue: {
    fontSize: '0.9rem',
    color: '#1f2937',
    fontWeight: '500'
  },
  applicationStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  statusLabel: {
    fontSize: '0.9rem',
    color: '#6b7280',
    fontWeight: '500'
  },
  statusRegistered: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '500'
  },
  statusNotRegistered: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '500'
  },
  statusIndicatorIcon: {
    fontSize: '12px'
  },
  actionSection: {
    marginBottom: '2rem'
  },
  actionTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 1rem 0'
  },
  buttonGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    backgroundColor: '#10b981',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
    position: 'relative',
    overflow: 'hidden'
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
  },
  disabledButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    backgroundColor: '#f3f4f6',
    color: '#9ca3af',
    border: 'none',
    borderRadius: '12px',
    cursor: 'not-allowed',
    transition: 'all 0.2s ease'
  },
  buttonIcon: {
    width: '40px',
    height: '40px',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '1rem',
    fontSize: '16px'
  },
  buttonContent: {
    flex: 1,
    textAlign: 'left'
  },
  buttonTitle: {
    display: 'block',
    fontSize: '1rem',
    fontWeight: '600',
    lineHeight: '1.2'
  },
  buttonSubtitle: {
    display: 'block',
    fontSize: '0.85rem',
    opacity: 0.8,
    marginTop: '0.25rem'
  },
  buttonArrow: {
    fontSize: '16px',
    opacity: 0.7
  },
  logoutSection: {
    textAlign: 'center',
    paddingTop: '1rem',
    borderTop: '1px solid #f1f5f9'
  },
  logoutButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#ffffff',
    color: '#ef4444',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
    transition: 'all 0.2s ease'
  },
  logoutIcon: {
    fontSize: '14px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)'
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '2rem',
    width: '90%',
    maxWidth: '400px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
  },
  modalHeader: {
    textAlign: 'center',
    marginBottom: '1.5rem'
  },
  modalIconContainer: {
    width: '60px',
    height: '60px',
    backgroundColor: '#fef3c7',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1rem auto'
  },
  modalIcon: {
    fontSize: '24px',
    color: '#f59e0b'
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 0.5rem 0'
  },
  modalSubtitle: {
    fontSize: '0.95rem',
    color: '#6b7280',
    margin: 0,
    lineHeight: '1.5'
  },
  modalUserInfo: {
    marginBottom: '2rem'
  },
  userInfoCard: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0'
  },
  userInfoIcon: {
    fontSize: '16px',
    color: '#6b7280',
    marginRight: '0.75rem'
  },
  userInfoText: {
    flex: 1
  },
  userInfoName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#1f2937'
  },
  userInfoEmail: {
    fontSize: '0.85rem',
    color: '#6b7280'
  },
  modalActions: {
    display: 'flex',
    gap: '0.75rem'
  },
  confirmButton: {
    flex: 1,
    padding: '0.75rem 1rem',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  cancelButton: {
    flex: 1,
    padding: '0.75rem 1rem',
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  }
};

// Add responsive styles and hover effects
if (typeof window !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @media (max-width: 768px) {
      .greeting-content {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }
      
      .time-section {
        text-align: center;
      }
      
      .status-content {
        text-align: center;
      }
      
      .button-grid {
        gap: 0.75rem;
      }
    }
    
    .primary-button:hover {
      background-color: #059669 !important;
      transform: translateY(-1px);
      box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3) !important;
    }
    
    .secondary-button:hover {
      background-color: #2563eb !important;
      transform: translateY(-1px);
      box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3) !important;
    }
    
    .logout-button:hover {
      background-color: #fef2f2 !important;
      border-color: #fca5a5 !important;
    }
    
    .confirm-button:hover {
      background-color: #dc2626 !important;
    }
    
    .cancel-button:hover {
      background-color: #e5e7eb !important;
    }
  `;
  document.head.appendChild(styleSheet);
}