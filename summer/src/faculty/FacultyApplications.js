import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import FacultyLayout from './components/FacultyLayout';
import styles from './FacultyApplications.module.css';

const FacultyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('factoken');
        if (!token) {
          navigate('/faclogin');
          return;
        }

        const response = await axios.get('http://localhost:5000/api/faculty/applications', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        setApplications(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching applications:', err);
        setError('Failed to load applications. Please try again later.');
        setLoading(false);
      }
    };

    fetchApplications();
  }, [navigate]);

  if (loading) {
    return (
      <FacultyLayout title="My Applications">
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <div>Loading your applications...</div>
        </div>
      </FacultyLayout>
    );
  }

  if (error) {
    return (
      <FacultyLayout title="Error">
        <div className={styles.errorContainer}>
          <div className={styles.errorMessage}>{error}</div>
          <button 
            className={styles.retryButton}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </FacultyLayout>
    );
  }

  return (
    <FacultyLayout title="My Applications">
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>My Project Applications</h1>
          <p className={styles.subtitle}>View and manage all your submitted project applications</p>
        </div>

        {applications.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h3>No applications found</h3>
            <p>You haven't submitted any project applications yet.</p>
            <button 
              className={styles.primaryButton}
              onClick={() => navigate('/faculty-form')}
            >
              Create New Application
            </button>
          </div>
        ) : (
          <div className={styles.applicationsGrid}>
            {applications.map((app, index) => (
              <motion.div 
                key={app._id || index}
                className={styles.applicationCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className={styles.cardHeader}>
                  <h3 className={styles.appTitle}>{app.projectTitle || 'Untitled Project'}</h3>
                  <span className={`${styles.statusBadge} ${styles[app.status || 'pending']}`}>
                    {app.status || 'Pending'}
                  </span>
                </div>
                
                <div className={styles.cardBody}>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Domain:</span>
                    <span className={styles.detailValue}>{app.domain || 'Not specified'}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Submitted:</span>
                    <span className={styles.detailValue}>
                      {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Students:</span>
                    <span className={styles.detailValue}>
                      {app.studentsAssigned || 0} assigned
                    </span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <button 
                    className={styles.secondaryButton}
                    onClick={() => navigate(`/edit-form/${app._id}`)}
                  >
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </FacultyLayout>
  );
};

export default FacultyApplications;
