// FacultyForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import FacultyLayout from './components/FacultyLayout';
import styles from './FacultyForm.module.css';

const domainOptions = [
  'Web Development',
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Cyber Security',
  'Other',
];

const FacultyForm = () => {
  const navigate = useNavigate();
  const [formDisabled, setFormDisabled] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    domains: [{ domain: '', students: '', customDomain: '' }],
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const loggedInEmail = localStorage.getItem('facultyEmail');
    if (loggedInEmail) {
      setFormData((prevData) => ({
        ...prevData,
        email: loggedInEmail,
      }));
      checkIfSubmitted(loggedInEmail);
    } else {
      navigate('/faclogin');
    }

    const fetchFormState = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/formstate/faculty_form');
        setFormDisabled(Boolean(res.data.is_disabled));
      } catch (error) {
        console.error('Failed to fetch form state:', error);
      }
    };

    fetchFormState();
  }, [navigate]);

  const checkIfSubmitted = (email) => {
    axios.get(`http://localhost:5000/api/faculty/${email}`)
      .then(res => {
        if (res.data) {
          setHasSubmitted(true);
        }
      })
      .catch(err => {
        console.error('Error checking submission status:', err);
      });
  };

  const validateForm = () => {
    const errors = {};

    // Phone validation - exactly 10 digits
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }

    // Domain validation
    formData.domains.forEach((domainItem, index) => {
      if (!domainItem.domain) {
        errors[`domain_${index}`] = 'Please select a domain';
      }
      
      if (domainItem.domain === 'Other' && !domainItem.customDomain.trim()) {
        errors[`customDomain_${index}`] = 'Please specify the custom domain';
      }

      // Students validation - must be non-negative number or 'unlimited'
      if (domainItem.students !== 'unlimited' && domainItem.students !== '') {
        const studentCount = parseInt(domainItem.students);
        if (isNaN(studentCount) || studentCount < 0) {
          errors[`students_${index}`] = 'Number of students must be a non-negative number';
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e, index = null, field = null) => {
    const { name, value } = e.target;
    
    if (index !== null && field !== null) {
      const newDomains = [...formData.domains];
      
      // Special handling for students field
      if (field === 'students') {
        // Allow only numbers or 'unlimited'
        if (value === 'unlimited' || value === '' || /^\d+$/.test(value)) {
          newDomains[index][field] = value;
        }
      } else {
        newDomains[index][field] = value;
      }
      
      setFormData({ ...formData, domains: newDomains });
      
      // Clear validation error for this field
      const errorKey = field === 'customDomain' ? `customDomain_${index}` : 
                      field === 'students' ? `students_${index}` : 
                      `domain_${index}`;
      if (validationErrors[errorKey]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[errorKey];
          return newErrors;
        });
      }
    } else {
      // Special handling for phone field
      if (name === 'phone') {
        // Allow only numbers and limit to 10 digits
        if (value === '' || (/^\d+$/.test(value) && value.length <= 10)) {
          setFormData({ ...formData, [name]: value });
        }
      } else {
        setFormData({ ...formData, [name]: value });
      }
      
      // Clear validation error
      if (validationErrors[name]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    }
  };

  const addDomain = () => {
    setFormData({
      ...formData,
      domains: [...formData.domains, { domain: '', students: '', customDomain: '' }],
    });
  };

  const removeDomain = (index) => {
    const newDomains = [...formData.domains];
    newDomains.splice(index, 1);
    setFormData({ ...formData, domains: newDomains });
    
    // Clear validation errors for removed domain
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`domain_${index}`];
      delete newErrors[`students_${index}`];
      delete newErrors[`customDomain_${index}`];
      return newErrors;
    });
  };

  const handlePreview = (e) => {
    e.preventDefault();
    if (formDisabled || hasSubmitted) {
      alert(hasSubmitted ? 'You have already submitted the form.' : 'Application is currently closed.');
      return;
    }
    
    if (validateForm()) {
      setShowPreview(true);
      // Prevent body scroll on mobile when modal is open
      if (isMobile) {
        document.body.style.overflow = 'hidden';
      }
    }
  };

  const closePreview = () => {
    setShowPreview(false);
    // Restore body scroll
    document.body.style.overflow = 'auto';
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const processedDomains = formData.domains.map((d) => ({
      domain: d.domain === 'Other' ? d.customDomain : d.domain,
      students: d.students === '' ? 'unlimited' : d.students,
    }));

    try {
      await axios.post('http://localhost:5000/api/faculty', {
        ...formData,
        domains: processedDomains,
      });
      alert('Faculty data submitted successfully!');
      setHasSubmitted(true);
      closePreview();
      setFormData({
        name: '',
        email: localStorage.getItem('facultyEmail') || '',
        phone: '',
        domains: [{ domain: '', students: '', customDomain: '' }],
      });
    } catch (error) {
      console.error(error);
      alert('Failed to submit faculty data');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvailableDomains = (currentIndex) => {
    const selectedDomains = formData.domains
      .map((d, i) =>
        i !== currentIndex ? (d.domain === 'Other' ? d.customDomain : d.domain) : null
      )
      .filter(Boolean);
    return domainOptions.filter((option) => {
      if (option === 'Other') return true;
      return !selectedDomains.includes(option);
    });
  };

  return (
    <FacultyLayout title="">
      <div className={styles.formContainer}>
        {/* Form Header */}
        <div className={styles.formHeader}>
          <img
            src="/logo1.png"
            alt="Logo"
            style={{ width: '260px', height: 'auto', margin: '0 auto 12px', display: 'block' }}
          />
          <h1 className={styles.formTitle}>
            Choose Domain
          </h1>
          <p className={styles.formSubtitle}>
            {isMobile 
              ? 'Submit your project application' 
              : 'Fill out the form below to submit your Domain Interest application'}
          </p>
        </div>

        {formDisabled && (
          <div className={`${styles.statusMessage} ${styles.statusError}`}>
            ⚠️ Application is currently closed.
          </div>
        )}
        
        {hasSubmitted && (
          <div className={`${styles.statusMessage} ${styles.statusSuccess}`}>
            ✅ You have already submitted the form.
          </div>
        )}

        <form onSubmit={handlePreview}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Full Name</label>
            <input
              className={styles.formInput}
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={formDisabled || hasSubmitted}
              placeholder="Enter your full name"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Email</label>
            <input
              className={styles.formInput}
              name="email"
              type="email"
              value={formData.email}
              disabled
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Phone Number</label>
            <input
              className={`${styles.formInput} ${validationErrors.phone ? styles.error : ''}`}
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              required
              disabled={formDisabled || hasSubmitted}
              placeholder="Enter 10-digit phone number"
              maxLength="10"
            />
            {validationErrors.phone && (
              <div className={styles.errorMessage}>{validationErrors.phone}</div>
            )}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Domains of Interest</label>
            {formData.domains.map((domainItem, index) => {
              const isOther = domainItem.domain === 'Other';
              return (
                <div key={index} className={styles.domainBox}>
                  <div className={styles.domainHeader}>
                    <span className={styles.domainNumber}>Domain {index + 1}</span>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => removeDomain(index)}
                        className={`${styles.btn} ${styles.btnRemove} ${styles.btnRemoveInline}`}
                        disabled={formDisabled || hasSubmitted}
                      >
                        ✕ Remove
                      </button>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <select
                      className={`${styles.formSelect} ${validationErrors[`domain_${index}`] ? styles.error : ''}`}
                      value={domainItem.domain}
                      onChange={(e) => handleChange(e, index, 'domain')}
                      required
                      disabled={formDisabled || hasSubmitted}
                    >
                      <option value="">-- Select Domain --</option>
                      {getAvailableDomains(index).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {validationErrors[`domain_${index}`] && (
                      <div className={styles.errorMessage}>{validationErrors[`domain_${index}`]}</div>
                    )}
                  </div>

                  {isOther && (
                    <div className={styles.formGroup}>
                      <input
                        className={`${styles.formInput} ${validationErrors[`customDomain_${index}`] ? styles.error : ''}`}
                        placeholder="Specify custom domain"
                        value={domainItem.customDomain}
                        onChange={(e) => handleChange(e, index, 'customDomain')}
                        required
                        disabled={formDisabled || hasSubmitted}
                      />
                      {validationErrors[`customDomain_${index}`] && (
                        <div className={styles.errorMessage}>{validationErrors[`customDomain_${index}`]}</div>
                      )}
                    </div>
                  )}

                  <div className={styles.formGroup}>
                    <input
                      className={`${styles.formInput} ${validationErrors[`students_${index}`] ? styles.error : ''}`}
                      placeholder="Max Students (number or 'unlimited')"
                      value={domainItem.students}
                      onChange={(e) => handleChange(e, index, 'students')}
                      disabled={formDisabled || hasSubmitted}
                    />
                    {validationErrors[`students_${index}`] && (
                      <div className={styles.errorMessage}>{validationErrors[`students_${index}`]}</div>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              className={`${styles.btn} ${styles.btnAdd}`}
              onClick={addDomain}
              disabled={formDisabled || hasSubmitted}
            >
              + Add Another Domain
            </button>
          </div>

          <button
            type="submit"
            className={`${styles.btn} ${
              formDisabled || hasSubmitted ? styles.btnDanger : styles.btnPrimary
            }`}
            disabled={formDisabled || hasSubmitted}
          >
            {isMobile ? 'Preview' : 'Preview & Submit'}
          </button>
        </form>

        <AnimatePresence>
          {showPreview && (
            <motion.div
              className={styles.modalOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closePreview}
            >
              <motion.div
                className={styles.modalContent}
                initial={{ scale: 0.9, y: isMobile ? '100%' : 0 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: isMobile ? '100%' : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className={styles.modalHeader}>
                  <h3 className={styles.modalTitle}>📝 Preview Submission</h3>
                  {isMobile && (
                    <button
                      type="button"
                      onClick={closePreview}
                      className={styles.modalCloseBtn}
                      disabled={isSubmitting}
                    >
                      ✕
                    </button>
                  )}
                </div>
                
                <div className={styles.modalBody}>
                  <div className={styles.previewSection}>
                    <div className={styles.previewLabel}>Name:</div>
                    <div className={styles.previewValue}>{formData.name}</div>
                  </div>

                  <div className={styles.previewSection}>
                    <div className={styles.previewLabel}>Email:</div>
                    <div className={styles.previewValue}>{formData.email}</div>
                  </div>

                  <div className={styles.previewSection}>
                    <div className={styles.previewLabel}>Phone:</div>
                    <div className={styles.previewValue}>{formData.phone}</div>
                  </div>

                  <div className={styles.previewSection}>
                    <div className={styles.previewLabel}>Domains:</div>
                    <ul className={styles.previewList}>
                      {formData.domains.map((d, idx) => (
                        <li key={idx} className={styles.previewListItem}>
                          <strong>{d.domain === 'Other' ? d.customDomain : d.domain}</strong>
                          <br />
                          <span className={styles.previewStudents}>
                            Max Students: {d.students || 'unlimited'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className={styles.modalButtons}>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    className={`${styles.btn} ${styles.btnSuccess} ${isSubmitting ? styles.loadingBtn : ''}`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className={styles.spinner}></div>
                        {isMobile ? 'Submitting...' : 'Submitting...'}
                      </>
                    ) : (
                      <>✅ {isMobile ? 'Confirm' : 'Confirm Submit'}</>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={closePreview}
                    className={`${styles.btn} ${styles.btnWarning}`}
                    disabled={isSubmitting}
                  >
                    ✏️ Edit
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FacultyLayout>
  );
};

export default FacultyForm;