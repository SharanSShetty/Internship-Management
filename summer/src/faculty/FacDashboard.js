import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { motion } from 'framer-motion';
import { FaUserGraduate, FaWpforms, FaClipboardList, FaUserEdit, FaHome } from 'react-icons/fa';
import FacultyLayout from './components/FacultyLayout';

export default function FacDashboard() {
  const [email, setEmail] = useState('');
  const [greeting, setGreeting] = useState('');
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);
  const navigate = useNavigate();

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('factoken');
    if (!token) {
      navigate('/faclogin');
      return false;
    }
    return true;
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!checkAuth()) return;

    const loadData = async () => {
      try {
        const token = localStorage.getItem('factoken');
        const decoded = jwtDecode(token);
        setEmail(decoded.email);

        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good morning");
        else if (hour < 17) setGreeting("Good afternoon");
        else setGreeting("Good evening");
        
        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard:', error);
        localStorage.removeItem('factoken');
        navigate('/faclogin');
      }
    };

    loadData();
  }, [navigate, checkAuth]);

  const handleLogout = () => {
    localStorage.removeItem('factoken');
    navigate('/faclogin');
  };

  const handleApply = () => navigate('/faculty-form');
  const handleViewStudents = () => navigate('/assigned');
  const handleEditForm = () => navigate('/edit-form');
  const handleViewApplications = () => navigate('/faculty-applications');
  const handleDashboard = () => navigate('/dashboard');

  const getStyles = () => ({
    content: {
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%',
      padding: isMobile ? '0' : '0',
    },
    header: {
      paddingBottom: isMobile ? '16px' : '24px',
      borderBottom: '1px solid #e5e7eb',
      marginBottom: isMobile ? '24px' : '32px',
    },
    greeting: {
      fontSize: isMobile ? '24px' : isTablet ? '28px' : '32px',
      fontWeight: '800',
      color: '#1f2937',
      margin: 0,
      marginBottom: isMobile ? '8px' : '12px',
      background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      lineHeight: 1.2,
      wordBreak: 'break-word',
    },
    subtitle: {
      fontSize: isMobile ? '14px' : '16px',
      color: '#6b7280',
      margin: 0,
      fontWeight: '500',
      lineHeight: 1.5,
    },
    quickActions: {
      display: 'grid',
      gridTemplateColumns: isMobile 
        ? '1fr' 
        : isTablet 
          ? 'repeat(2, 1fr)' 
          : 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: isMobile ? 16 : isTablet ? 20 : 24,
      marginTop: 8,
    },
    actionCard: {
      backgroundColor: '#fff',
      padding: isMobile ? '24px' : isTablet ? '28px' : '32px',
      borderRadius: isMobile ? '12px' : '16px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06), 0 4px 24px rgba(0, 0, 0, 0.04)',
      border: '1px solid #f1f5f9',
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? 12 : 16,
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      overflow: 'hidden',
    },
    actionCardHover: {
      transform: isMobile ? 'translateY(-2px)' : 'translateY(-4px)',
      boxShadow: '0 8px 32px rgba(30, 58, 138, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
      borderColor: '#e0e7ff',
    },
    actionCardIcon: {
      width: isMobile ? 48 : isTablet ? 52 : 56,
      height: isMobile ? 48 : isTablet ? 52 : 56,
      borderRadius: isMobile ? '12px' : '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: isMobile ? 20 : isTablet ? 22 : 24,
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: isMobile ? 4 : 8,
      flexShrink: 0,
    },
    actionCardTitle: {
      fontSize: isMobile ? '18px' : isTablet ? '19px' : '20px',
      fontWeight: '700',
      color: '#1f2937',
      margin: 0,
      lineHeight: 1.3,
    },
    actionCardDescription: {
      fontSize: isMobile ? '14px' : '15px',
      color: '#6b7280',
      margin: 0,
      lineHeight: 1.6,
    },
    loadingContainer: {
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: isMobile ? '50vh' : '60vh',
      flexDirection: 'column',
      gap: '16px',
      padding: isMobile ? '20px' : '0',
    },
    spinner: {
      width: isMobile ? '32px' : '40px',
      height: isMobile ? '32px' : '40px',
      border: '4px solid rgba(0, 0, 0, 0.1)',
      borderLeftColor: '#3b82f6',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
    loadingText: {
      fontSize: isMobile ? '16px' : '18px',
      color: '#4b5563',
      textAlign: 'center',
    },
  });

  const styles = getStyles();

  const quickActions = [
    {
      icon: <FaWpforms />,
      title: 'Apply Domain',
      description: 'Submit new project applications and track their status',
      color: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      onClick: handleApply,
    },
    {
      icon: <FaUserEdit />,
      title: 'Edit Forms',
      description: 'Modify existing applications and update project details',
      color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      onClick: handleEditForm,
    },
    {
      icon: <FaUserGraduate />,
      title: 'View Students',
      description: 'Monitor assigned students and their progress',
      color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      onClick: handleViewStudents,
    },
    {
      icon: <FaClipboardList />,
      title: 'My Applications',
      description: 'View and manage all your submitted applications',
      color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      onClick: handleViewApplications,
    },
  ];

  if (loading) {
    return (
      <FacultyLayout title="Loading...">
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <div style={styles.loadingText}>Loading dashboard...</div>
        </div>
      </FacultyLayout>
    );
  }

  return (
    <FacultyLayout title="">
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @media (max-width: 767px) {
            .dashboard-content {
              padding: 0 !important;
            }
          }

          /* Ensure smooth scrolling on mobile */
          @media (max-width: 767px) {
            body {
              overflow-x: hidden;
            }
          }

          /* Better touch targets for mobile */
          @media (max-width: 767px) {
            button, a {
              min-height: 44px;
              min-width: 44px;
            }
          }
        `}
      </style>
      
      <div style={styles.content} className="dashboard-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={styles.header}
        >
          <div>
            <h1 style={styles.greeting}>
              {greeting}, {isMobile ? email.split('@')[0].substring(0, 15) : email.split('@')[0]}
              {isMobile && email.split('@')[0].length > 15 ? '...' : ''}
            </h1>
            <p style={styles.subtitle}>
              {isMobile 
                ? 'Welcome to your dashboard' 
                : 'Welcome to your personalized faculty dashboard'}
            </p>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={styles.quickActions}
        >
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              style={styles.actionCard}
              whileHover={!isMobile ? styles.actionCardHover : {}}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * index }}
              onClick={action.onClick}
            >
              <div style={{ ...styles.actionCardIcon, background: action.color }}>
                {action.icon}
              </div>
              <h3 style={styles.actionCardTitle}>{action.title}</h3>
              <p style={styles.actionCardDescription}>{action.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </FacultyLayout>
  );
}