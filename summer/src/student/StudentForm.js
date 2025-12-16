import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaPaperPlane, FaEye, FaTimesCircle, FaSpinner } from 'react-icons/fa';

const StudentForm = () => {
  const fileInputRef = useRef(null);
  const [domains, setDomains] = useState([]);
  const [isFormEnabled, setIsFormEnabled] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    institution: '',
    email: '',
    cgpa: '',
    domain: '',
    resume: null
  });

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);
    
    axios.get('http://localhost:5000/api/domains')
      .then(res => setDomains(res.data))
      .catch(err => console.error('Error fetching domains:', err));

    const storedEmail = localStorage.getItem('studentemail');
    if (storedEmail) {
      setFormData(prev => ({ ...prev, email: storedEmail }));
      checkIfSubmitted(storedEmail);
    }

    axios.get('http://localhost:5000/api/form/status')
      .then(res => setIsFormEnabled(res.data.enabled))
      .catch(err => console.error('Error checking form status:', err));
  }, []);

  const checkIfSubmitted = (email) => {
    axios.get(`http://localhost:5000/api/student/view?email=${email}`)
      .then(res => {
        if (res.data) {
          setHasSubmitted(true);
        }
      })
      .catch(err => {
        console.error('Error checking submission status:', err);
      });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    // Validate CGPA field
    if (name === 'cgpa') {
      // Only allow numbers, decimal point, and prevent negative values
      const cgpaRegex = /^[0-9]*\.?[0-9]*$/;
      if (!cgpaRegex.test(value)) {
        return; // Don't update if invalid format
      }
      
      // Convert to number and check bounds
      const numericValue = parseFloat(value);
      if (value !== '' && (numericValue < 0 || numericValue > 10)) {
        return; // Don't update if out of bounds
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handlePreview = (e) => {
    e.preventDefault();
    if (!isFormEnabled || hasSubmitted) {
      alert(hasSubmitted ? 'You have already submitted the form.' : 'Registration is currently disabled by admin.');
      return;
    }
    setShowPreview(true);
    setShowResume(false);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => form.append(key, value));

    try {
      await axios.post('http://localhost:5000/api/student', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('✅ Student registered successfully!');
      setHasSubmitted(true);
      setFormData({
        name: '',
        institution: '',
        email: formData.email,
        cgpa: '',
        domain: '',
        resume: null
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowPreview(false);
    } catch (err) {
      console.error(err);
      alert('❌ Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* MIT Manipal Logo Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={styles.logoContainer}
      >
        <div style={styles.logoWrapper}>
          <img 
            src="/logo.png" 
            alt="MIT Manipal Logo" 
            style={styles.mitLogo}
          />
          <div style={styles.headerText}>
            <h1 style={styles.instituteName}>Manipal Institute of Technology</h1>
            <p style={styles.tagline}>Excellence in Engineering Education</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={styles.card}
      >
        <div style={styles.cardHeader}>
          <h2 style={styles.title}>
            Summer Internship {new Date().getFullYear()}
          </h2>
          <div style={styles.divider}></div>
        </div>

        {!isFormEnabled && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={styles.statusMessage}
          >
            <p style={styles.disabledMessage}>❌ Registration is currently Closed.</p>
          </motion.div>
        )}
        {hasSubmitted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={styles.statusMessage}
          >
            <p style={styles.disabledMessage}>✅ You have already submitted the form.</p>
          </motion.div>
        )}

        <form onSubmit={handlePreview} encType="multipart/form-data" style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Full Name *</label>
            <input 
              name="name" 
              placeholder="Enter your full name" 
              value={formData.name} 
              required 
              disabled={!isFormEnabled || hasSubmitted} 
              onChange={handleChange} 
              style={styles.input(isFormEnabled && !hasSubmitted)} 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Institution *</label>
            <input 
              name="institution" 
              placeholder="Enter your institution name" 
              value={formData.institution} 
              required 
              disabled={!isFormEnabled || hasSubmitted} 
              onChange={handleChange} 
              style={styles.input(isFormEnabled && !hasSubmitted)} 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Email Address</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              readOnly 
              disabled 
              style={styles.readOnlyInput}
            />
            <small style={styles.helpText}>This email cannot be changed</small>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>CGPA *</label>
            <input 
              type="text" 
              name="cgpa" 
              placeholder="Enter your CGPA (e.g., 8.5)" 
              value={formData.cgpa} 
              required 
              disabled={!isFormEnabled || hasSubmitted} 
              onChange={handleChange} 
              style={styles.input(isFormEnabled && !hasSubmitted)}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Select Domain *</label>
            <div style={styles.radioGroup}>
              {domains.map((dom, idx) => (
                <label key={idx} style={styles.radioLabel(formData.domain === dom)}>
                  <input 
                    type="radio" 
                    name="domain" 
                    value={dom} 
                    checked={formData.domain === dom} 
                    required 
                    disabled={!isFormEnabled || hasSubmitted} 
                    onChange={handleChange}
                    style={styles.radioInput}
                  />
                  <span style={styles.radioText}>{dom}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Upload Resume *</label>
            <div style={styles.fileInputWrapper}>
              <input 
                type="file" 
                name="resume" 
                accept=".pdf,.doc,.docx" 
                required 
                disabled={!isFormEnabled || hasSubmitted} 
                ref={fileInputRef} 
                onChange={handleChange} 
                style={styles.fileInput(isFormEnabled && !hasSubmitted)}
                id="resume-upload"
              />
              <label htmlFor="resume-upload" style={styles.fileInputLabel(isFormEnabled && !hasSubmitted)}>
                {formData.resume ? formData.resume.name : 'Choose file (PDF, DOC, DOCX)'}
              </label>
            </div>
            <small style={styles.helpText}>Accepted formats: PDF, DOC, DOCX (Max: 10MB)</small>
          </div>

          <motion.button 
            whileHover={{ scale: isFormEnabled && !hasSubmitted ? 1.04 : 1 }} 
            whileTap={{ scale: isFormEnabled && !hasSubmitted ? 0.97 : 1 }} 
            type="submit" 
            disabled={!isFormEnabled || hasSubmitted} 
            style={styles.previewButton(isFormEnabled && !hasSubmitted)}
          >
            <FaEye style={styles.buttonIcon} /> Preview Before Submit
          </motion.button>
        </form>
      </motion.div>

      {showPreview && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          style={styles.modalOverlay}
        >
          <motion.div 
            initial={{ scale: 0.8 }} 
            animate={{ scale: 1 }} 
            style={styles.modalContent}
          >
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>📝 Preview Submission</h2>
              <div style={styles.modalDivider}></div>
            </div>

            <div style={styles.previewContent}>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>Name:</strong> 
                <span style={styles.previewValue}>{formData.name}</span>
              </div>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>Institution:</strong> 
                <span style={styles.previewValue}>{formData.institution}</span>
              </div>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>Email:</strong> 
                <span style={styles.previewValue}>{formData.email}</span>
              </div>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>CGPA:</strong> 
                <span style={styles.previewValue}>{formData.cgpa}</span>
              </div>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>Domain:</strong> 
                <span style={styles.previewValue}>{formData.domain}</span>
              </div>
              <div style={styles.previewItem}>
                <strong style={styles.previewLabel}>Resume:</strong> 
                <span style={styles.previewValue}>{formData.resume?.name}</span>
              </div>

              {formData.resume && (
                <div style={styles.resumeSection}>
                  <motion.button 
                    onClick={() => setShowResume(!showResume)} 
                    style={styles.toggleResume(showResume)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {showResume ? 'Hide Resume' : 'Preview Resume'}
                  </motion.button>
                  {showResume && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      style={styles.resumePreview}
                    >
                      {formData.resume.type === "application/pdf" ? (
                        <iframe 
                          src={URL.createObjectURL(formData.resume)} 
                          title="Resume Preview" 
                          width="100%" 
                          height="400px" 
                          style={styles.resumeIframe}
                        />
                      ) : (
                        <div style={styles.resumeNotAvailable}>
                          <p style={{ color: '#ef4444', fontStyle: 'italic' }}>
                            Preview not available for Word documents.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            <div style={styles.modalButtons}>
              <motion.button
                onClick={handleSubmit}
                disabled={isSubmitting}
                style={styles.confirmBtn(isSubmitting)}
                whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      style={styles.spinner}
                    >
                      <FaSpinner />
                    </motion.div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <FaPaperPlane style={styles.buttonIcon} /> Submit
                  </>
                )}
              </motion.button>
              <motion.button
                onClick={() => setShowPreview(false)}
                disabled={isSubmitting}
                style={styles.cancelBtn(isSubmitting)}
                whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
              >
                <FaTimesCircle style={styles.buttonIcon} /> Cancel
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: '#ffffff',
    minHeight: '100vh',
    padding: '2rem 1rem',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  },
  logoContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '2rem'
  },
  logoWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  mitLogo: {
    width: '70px',
    height: '70px',
    objectFit: 'contain',
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
  },
  headerText: {
    textAlign: 'left'
  },
  instituteName: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#DC143C',
    margin: '0',
    letterSpacing: '-0.5px'
  },
  tagline: {
    fontSize: '0.9rem',
    color: '#666',
    margin: '0.25rem 0 0 0',
    fontStyle: 'italic'
  },
  card: {
    background: '#ffffff',
    maxWidth: '700px',
    margin: '0 auto',
    padding: '2.5rem',
    borderRadius: '16px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.05)',
    border: '1px solid #f1f1f1'
  },
  cardHeader: {
    textAlign: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 1rem 0',
    letterSpacing: '-0.5px'
  },
  divider: {
    width: '80px',
    height: '3px',
    backgroundColor: '#DC143C',
    margin: '0 auto',
    borderRadius: '2px'
  },
  statusMessage: {
    marginBottom: '1.5rem'
  },
  disabledMessage: {
    color: '#ef4444',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '1rem',
    padding: '1rem',
    backgroundColor: '#fef2f2',
    borderRadius: '8px',
    border: '1px solid #fecaca'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  inputLabel: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '0.5rem',
    letterSpacing: '0.3px'
  },
  input: (enabled) => ({
    width: '100%',
    padding: '0.875rem 1rem',
    fontSize: '1rem',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    backgroundColor: enabled ? '#ffffff' : '#f9fafb',
    color: enabled ? '#1f2937' : '#9ca3af',
    cursor: enabled ? 'text' : 'not-allowed',
    outline: 'none',
    boxSizing: 'border-box'
  }),
  readOnlyInput: {
    width: '100%',
    padding: '0.875rem 1rem',
    fontSize: '1rem',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    cursor: 'not-allowed',
    boxSizing: 'border-box'
  },
  helpText: {
    fontSize: '0.8rem',
    color: '#6b7280',
    marginTop: '0.25rem'
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  radioLabel: (checked) => ({
    display: 'flex',
    alignItems: 'center',
    padding: '0.875rem 1rem',
    border: `2px solid ${checked ? '#DC143C' : '#e5e7eb'}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: checked ? '#fef2f2' : '#ffffff'
  }),
  radioInput: {
    marginRight: '0.75rem',
    accentColor: '#DC143C'
  },
  radioText: {
    fontSize: '0.95rem',
    color: '#374151'
  },
  fileInputWrapper: {
    position: 'relative'
  },
  fileInput: (enabled) => ({
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
    cursor: enabled ? 'pointer' : 'not-allowed'
  }),
  fileInputLabel: (enabled) => ({
    display: 'block',
    padding: '0.875rem 1rem',
    border: '2px dashed #d1d5db',
    borderRadius: '8px',
    textAlign: 'center',
    cursor: enabled ? 'pointer' : 'not-allowed',
    backgroundColor: enabled ? '#fafafa' : '#f3f4f6',
    color: enabled ? '#374151' : '#9ca3af',
    transition: 'all 0.2s ease'
  }),
  previewButton: (enabled) => ({
    backgroundColor: enabled ? '#DC143C' : '#9ca3af',
    color: 'white',
    padding: '1rem 2rem',
    fontSize: '1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: enabled ? 'pointer' : 'not-allowed',
    marginTop: '0.5rem',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '0.75rem',
    transition: 'all 0.2s ease',
    boxShadow: enabled ? '0 4px 12px rgba(220, 20, 60, 0.2)' : 'none',
    width: '100%'
  }),
  buttonIcon: {
    fontSize: '1rem'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '1rem'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '1rem',
    padding: '2rem',
    width: '95%',
    maxWidth: '650px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
  },
  modalHeader: {
    textAlign: 'center',
    marginBottom: '2rem'
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: '1rem',
    fontSize: '1.5rem',
    color: '#1f2937'
  },
  modalDivider: {
    width: '60px',
    height: '3px',
    backgroundColor: '#DC143C',
    margin: '0 auto',
    borderRadius: '2px'
  },
  previewContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '2rem'
  },
  previewItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    flexWrap: 'wrap',
    gap: '0.5rem'
  },
  previewLabel: {
    fontSize: '0.9rem',
    color: '#1f2937',
    fontWeight: '600'
  },
  previewValue: {
    fontSize: '0.9rem',
    color: '#4b5563',
    textAlign: 'right',
    wordBreak: 'break-word'
  },
  resumeSection: {
    marginTop: '1rem'
  },
  toggleResume: (show) => ({
    backgroundColor: show ? '#f87171' : '#6366f1',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    marginTop: '1rem',
    cursor: 'pointer',
    border: 'none'
  }),
  resumePreview: {
    marginTop: '1rem'
  },
  resumeIframe: {
    borderRadius: '0.5rem',
    border: '1px solid #ccc'
  },
  resumeNotAvailable: {
    textAlign: 'center',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0'
  },
  modalButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '2rem'
  },
  confirmBtn: (isSubmitting) => ({
    backgroundColor: isSubmitting ? '#9ca3af' : '#10b981',
    color: '#fff',
    padding: '0.6rem 1.5rem',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: isSubmitting ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    opacity: isSubmitting ? 0.7 : 1,
    transition: 'all 0.2s ease'
  }),
  cancelBtn: (isSubmitting) => ({
    backgroundColor: isSubmitting ? '#9ca3af' : '#ef4444',
    color: '#fff',
    padding: '0.6rem 1.5rem',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: isSubmitting ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    opacity: isSubmitting ? 0.7 : 1,
    transition: 'all 0.2s ease'
  }),
  spinner: {
    display: 'flex',
    alignItems: 'center'
  }
};

export default StudentForm;