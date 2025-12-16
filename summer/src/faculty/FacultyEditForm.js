import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import FacultyLayout from './components/FacultyLayout';

const domainOptions = [
  'Web Development',
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Cyber Security',
  'Other',
];

const FacultyEditForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formDisabled, setFormDisabled] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [notRegistered, setNotRegistered] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const email = localStorage.getItem('facultyEmail');

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!email) return navigate('/faclogin');

    const fetchFormState = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/formstate/faculty_form');
        setFormDisabled(Boolean(res.data.is_disabled));
      } catch (err) {
        console.error('Form state fetch error:', err);
      }
    };

    const fetchFormData = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/faculty/${email}`);
        const data = res.data;

        const formattedDomains = data.domains.map((d) => ({
          domain: domainOptions.includes(d.domain) ? d.domain : 'Other',
          customDomain: domainOptions.includes(d.domain) ? '' : d.domain,
          students: d.students,
        }));

        setFormData({
          name: data.name,
          email: data.email,
          phone: data.phone,
          domains: formattedDomains,
        });

        setLoading(false);
      } catch (err) {
        console.error('Error loading form:', err);
        if (err.response && err.response.status === 404) {
          setNotRegistered(true);
          setLoading(false);
        } else {
          alert('Something went wrong. Try again later.');
        }
      }
    };

    fetchFormState();
    fetchFormData();
  }, [email, navigate]);

  const validatePhone = (phone) => {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone);
  };

  const validateStudents = (students) => {
    if (students === 'unlimited') return true;
    const num = parseInt(students, 10);
    return !isNaN(num) && num >= 0;
  };

  const handleChange = (e, index = null, field = null) => {
    const { name, value } = e.target;
    let newValue = value;

    // Phone number validation
    if (name === 'phone') {
      // Only allow digits and limit to 10 characters
      newValue = value.replace(/\D/g, '').slice(0, 10);
    }

    // Students validation
    if (field === 'students' && value !== 'unlimited') {
      // Only allow positive numbers
      newValue = value.replace(/[^0-9]/g, '');
    }

    if (index !== null && field !== null) {
      const updated = [...formData.domains];
      updated[index][field] = newValue;
      setFormData({ ...formData, domains: updated });

      // Clear validation error for this field
      if (validationErrors[`domain_${index}_${field}`]) {
        const newErrors = { ...validationErrors };
        delete newErrors[`domain_${index}_${field}`];
        setValidationErrors(newErrors);
      }
    } else {
      setFormData({ ...formData, [name]: newValue });

      // Clear validation error for this field
      if (validationErrors[name]) {
        const newErrors = { ...validationErrors };
        delete newErrors[name];
        setValidationErrors(newErrors);
      }
    }
  };

  const addDomain = () => {
    setFormData({
      ...formData,
      domains: [...formData.domains, { domain: '', students: 'unlimited', customDomain: '' }],
    });
  };

  const removeDomain = (index) => {
    const updated = [...formData.domains];
    updated.splice(index, 1);
    setFormData({ ...formData, domains: updated });
  };

  const getAvailableDomains = (currentIndex) => {
    const selected = formData.domains
      .map((d, i) =>
        i !== currentIndex ? (d.domain === 'Other' ? d.customDomain : d.domain) : null
      )
      .filter(Boolean);

    return domainOptions.filter((opt) => opt === 'Other' || !selected.includes(opt));
  };

  const validateForm = () => {
    const errors = {};

    // Validate phone
    if (!validatePhone(formData.phone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }

    // Validate domains
    formData.domains.forEach((domain, index) => {
      if (!domain.domain) {
        errors[`domain_${index}_domain`] = 'Domain is required';
      }
      
      if (domain.domain === 'Other' && !domain.customDomain.trim()) {
        errors[`domain_${index}_customDomain`] = 'Custom domain is required when "Other" is selected';
      }

      if (!validateStudents(domain.students)) {
        errors[`domain_${index}_students`] = 'Student count must be a non-negative number or "unlimited"';
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePreview = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setShowPreview(true);
      // Prevent body scroll on mobile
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

  const handleFinalUpdate = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const processed = formData.domains.map((d) => ({
      domain: d.domain === 'Other' ? d.customDomain : d.domain,
      students: d.students,
    }));

    try {
      await axios.put(`http://localhost:5000/api/faculty/${formData.email}`, {
        ...formData,
        domains: processed,
      });
      alert('Form updated successfully!');
      closePreview();
    } catch (err) {
      console.error(err);
      alert('Failed to update form.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStyles = () => ({
    wrapper: {
      background: '#ffffff',
      minHeight: '100vh',
      padding: isMobile ? '20px 0' : isTablet ? '30px 20px' : '40px 20px',
      fontFamily: '"Inter", "Segoe UI", sans-serif',
    },
    container: {
      backgroundColor: '#ffffff',
      maxWidth: '800px',
      margin: '0 auto',
      padding: isMobile ? '24px' : isTablet ? '32px' : '40px',
      borderRadius: isMobile ? '12px' : '16px',
      boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e5e7eb',
    },
    title: {
      fontSize: isMobile ? '24px' : isTablet ? '28px' : '32px',
      fontWeight: '700',
      marginBottom: '8px',
      color: '#1f2937',
      textAlign: 'center',
      letterSpacing: '-0.025em',
      lineHeight: 1.2,
    },
    subtitle: {
      textAlign: 'center',
      fontSize: isMobile ? '14px' : isTablet ? '16px' : '18px',
      marginBottom: isMobile ? '24px' : '32px',
      color: '#6b7280',
      lineHeight: '1.6',
    },
    messageBox: {
      fontSize: isMobile ? '13px' : '14px',
      color: '#065f46',
      backgroundColor: '#d1fae5',
      padding: isMobile ? '10px 14px' : '12px 16px',
      borderRadius: '8px',
      marginTop: '12px',
      display: 'inline-block',
      border: '1px solid #a7f3d0',
      fontWeight: '500',
    },
    formGroup: {
      marginBottom: isMobile ? '20px' : '24px',
    },
    label: {
      fontWeight: '600',
      marginBottom: isMobile ? '6px' : '8px',
      display: 'block',
      color: '#374151',
      fontSize: isMobile ? '13px' : '14px',
      letterSpacing: '0.025em',
    },
    input: {
      width: '100%',
      padding: isMobile ? '12px 14px' : '12px 16px',
      borderRadius: '8px',
      border: '2px solid #e5e7eb',
      fontSize: isMobile ? '14px' : '16px',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
      backgroundColor: '#ffffff',
    },
    inputFocus: {
      outline: 'none',
      borderColor: '#3b82f6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
    },
    inputError: {
      borderColor: '#ef4444',
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)',
    },
    inputDisabled: {
      backgroundColor: '#f9fafb',
      cursor: 'not-allowed',
    },
    select: {
      width: '100%',
      padding: isMobile ? '12px 14px' : '12px 16px',
      borderRadius: '8px',
      border: '2px solid #e5e7eb',
      fontSize: isMobile ? '14px' : '16px',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s ease-in-out',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
    },
    errorText: {
      color: '#ef4444',
      fontSize: isMobile ? '11px' : '12px',
      marginTop: '4px',
      fontWeight: '500',
    },
    button: {
      padding: isMobile ? '12px 20px' : '12px 24px',
      color: '#ffffff',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease-in-out',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      minHeight: isMobile ? '44px' : '48px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
    },
    primaryButton: {
      backgroundColor: '#3b82f6',
    },
    primaryButtonHover: {
      backgroundColor: '#2563eb',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    },
    successButton: {
      backgroundColor: '#10b981',
    },
    successButtonHover: {
      backgroundColor: '#059669',
    },
    warningButton: {
      backgroundColor: '#f59e0b',
    },
    warningButtonHover: {
      backgroundColor: '#d97706',
    },
    disabledButton: {
      backgroundColor: '#9ca3af',
      cursor: 'not-allowed',
    },
    removeBtn: {
      background: 'none',
      border: '2px solid #ef4444',
      color: '#ef4444',
      cursor: 'pointer',
      padding: isMobile ? '8px 14px' : '8px 16px',
      borderRadius: '6px',
      fontSize: isMobile ? '13px' : '14px',
      fontWeight: '600',
      transition: 'all 0.2s ease-in-out',
      minHeight: isMobile ? '40px' : '44px',
    },
    removeBtnHover: {
      backgroundColor: '#ef4444',
      color: '#ffffff',
    },
    addButton: {
      backgroundColor: '#10b981',
      marginBottom: '20px',
      width: isMobile ? '100%' : 'auto',
    },
    addButtonHover: {
      backgroundColor: '#059669',
    },
    domainBox: {
      background: '#f9fafb',
      padding: isMobile ? '16px' : '20px',
      borderRadius: isMobile ? '10px' : '12px',
      marginBottom: isMobile ? '12px' : '16px',
      border: '1px solid #e5e7eb',
    },
    domainHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: isMobile ? '12px' : '16px',
    },
    domainNumber: {
      fontWeight: '600',
      color: '#1f2937',
      fontSize: isMobile ? '13px' : '14px',
    },
    notRegisteredBox: {
      textAlign: 'center',
      fontSize: isMobile ? '16px' : '18px',
      fontWeight: '600',
      color: '#dc2626',
      backgroundColor: '#fef2f2',
      padding: isMobile ? '24px' : '32px',
      borderRadius: isMobile ? '10px' : '12px',
      border: '1px solid #fecaca',
      lineHeight: '1.6',
    },
    formClosedBox: {
      backgroundColor: '#fef2f2',
      color: '#dc2626',
      padding: isMobile ? '12px' : '16px',
      borderRadius: '8px',
      marginBottom: isMobile ? '20px' : '24px',
      textAlign: 'center',
      fontWeight: '600',
      border: '1px solid #fecaca',
      fontSize: isMobile ? '13px' : '14px',
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: isMobile ? 'flex-end' : 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
      padding: isMobile ? '0' : '20px',
    },
    modalContent: {
      backgroundColor: '#ffffff',
      padding: isMobile ? '24px 20px' : isTablet ? '28px' : '32px',
      borderRadius: isMobile ? '16px 16px 0 0' : '16px',
      maxWidth: isMobile ? '100%' : '500px',
      width: isMobile ? '100%' : '90%',
      maxHeight: isMobile ? '85vh' : '80vh',
      overflow: 'auto',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      border: '1px solid #e5e7eb',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: isMobile ? '20px' : '24px',
      paddingBottom: isMobile ? '16px' : '20px',
      borderBottom: '2px solid #e5e7eb',
    },
    modalTitle: {
      fontSize: isMobile ? '20px' : '24px',
      fontWeight: '700',
      color: '#1f2937',
      margin: 0,
    },
    modalCloseBtn: {
      width: '32px',
      height: '32px',
      borderRadius: '8px',
      background: '#f3f4f6',
      border: 'none',
      color: '#6b7280',
      fontSize: '20px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease',
    },
    previewItem: {
      marginBottom: isMobile ? '16px' : '20px',
      lineHeight: '1.5',
      paddingBottom: isMobile ? '12px' : '16px',
      borderBottom: '1px solid #e5e7eb',
    },
    previewLabel: {
      fontWeight: '600',
      color: '#374151',
      fontSize: isMobile ? '13px' : '14px',
      display: 'block',
      marginBottom: '4px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    previewValue: {
      color: '#1f2937',
      fontSize: isMobile ? '15px' : '16px',
      fontWeight: '500',
    },
    previewList: {
      margin: '8px 0',
      paddingLeft: isMobile ? '16px' : '20px',
      listStyle: 'none',
    },
    previewListItem: {
      marginBottom: '8px',
      color: '#6b7280',
      fontSize: isMobile ? '14px' : '15px',
      background: '#f9fafb',
      padding: isMobile ? '10px 12px' : '12px 14px',
      borderRadius: '6px',
      borderLeft: '3px solid #3b82f6',
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '50vh',
      fontSize: isMobile ? '16px' : '18px',
      color: '#6b7280',
      flexDirection: 'column',
      gap: '16px',
      padding: isMobile ? '20px' : '0',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      flexDirection: isMobile ? 'column-reverse' : 'row',
      marginTop: isMobile ? '20px' : '24px',
      paddingTop: isMobile ? '20px' : '24px',
      borderTop: '2px solid #e5e7eb',
    },
    spinner: {
      width: '16px',
      height: '16px',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    },
  });

  const styles = getStyles();

  if (loading) {
    return (
      <FacultyLayout title="">
        <div style={styles.loadingContainer}>
          <div className="spinner" style={{
            width: isMobile ? '32px' : '40px',
            height: isMobile ? '32px' : '40px',
            border: '4px solid rgba(0, 0, 0, 0.1)',
            borderLeftColor: '#3b82f6',
            borderRadius: '50%',
          }}></div>
          <p style={{ fontSize: isMobile ? '16px' : '18px', color: '#6b7280', textAlign: 'center' }}>
            Loading your application...
          </p>
        </div>
      </FacultyLayout>
    );
  }

  if (notRegistered) {
    return (
      <FacultyLayout title="">
        <div style={styles.notRegisteredBox}>
          <h2 style={{ 
            fontSize: isMobile ? '20px' : '24px', 
            fontWeight: 'bold', 
            marginBottom: isMobile ? '12px' : '16px' 
          }}>
            No application found
          </h2>
          <p style={{ 
            marginBottom: isMobile ? '20px' : '24px',
            fontSize: isMobile ? '14px' : '16px'
          }}>
            You haven't submitted an application yet.
          </p>
          <button
            onClick={() => navigate('/faculty-form')}
            style={{
              ...styles.button,
              ...styles.primaryButton,
              width: isMobile ? '100%' : 'auto',
            }}
          >
            Create New Application
          </button>
        </div>
      </FacultyLayout>
    );
  }

  return (
    <FacultyLayout title="">
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          
          .spinner {
            animation: spin 1s linear infinite;
          }

          @media (max-width: 767px) {
            body {
              overflow-x: hidden;
            }
          }
        `}
      </style>

      <div style={styles.wrapper}>
        {/* Form Header */}
        <div style={{ textAlign: 'center', marginBottom: isMobile ? '24px' : '32px' }}>
          <img
            src="/logo1.png"
            alt="Logo"
            style={{ width: '260px', height: 'auto', margin: '0 auto 12px', display: 'block' }}
          />
          <h1 style={styles.title}>
            Edit Application
          </h1>
          <p style={styles.subtitle}>
            {isMobile ? 'Update your details' : 'Update your application details below'}
          </p>
        </div>

        {formDisabled && (
          <div style={styles.formClosedBox}>
            ⚠️ Application is currently closed.
          </div>
        )}

        <form onSubmit={handlePreview}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              style={{
                ...styles.input,
                ...(validationErrors.name ? styles.inputError : {}),
              }}
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={formDisabled}
              placeholder="Enter your full name"
            />
            {validationErrors.name && (
              <div style={styles.errorText}>{validationErrors.name}</div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input
              style={{
                ...styles.input,
                ...styles.inputDisabled,
              }}
              name="email"
              value={formData.email}
              disabled
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone Number (10 digits)</label>
            <input
              style={{
                ...styles.input,
                ...(validationErrors.phone ? styles.inputError : {}),
              }}
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter 10-digit phone number"
              required
              disabled={formDisabled}
              maxLength="10"
            />
            {validationErrors.phone && (
              <div style={styles.errorText}>{validationErrors.phone}</div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Domains Interested</label>
            {formData.domains.map((domainItem, index) => {
              const isOther = domainItem.domain === 'Other';
              return (
                <div key={index} style={styles.domainBox}>
                  <div style={styles.domainHeader}>
                    <span style={styles.domainNumber}>Domain {index + 1}</span>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => removeDomain(index)}
                        style={styles.removeBtn}
                        disabled={formDisabled}
                        onMouseEnter={(e) => {
                          if (!formDisabled && !isMobile) {
                            Object.assign(e.target.style, styles.removeBtnHover);
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!formDisabled && !isMobile) {
                            Object.assign(e.target.style, styles.removeBtn);
                          }
                        }}
                      >
                        {isMobile ? '✕' : '🗑️ Remove'}
                      </button>
                    )}
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <select
                      style={{
                        ...styles.select,
                        ...(validationErrors[`domain_${index}_domain`] ? styles.inputError : {}),
                      }}
                      value={domainItem.domain}
                      onChange={(e) => handleChange(e, index, 'domain')}
                      required
                      disabled={formDisabled}
                    >
                      <option value="">-- Select Domain --</option>
                      {getAvailableDomains(index).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {validationErrors[`domain_${index}_domain`] && (
                      <div style={styles.errorText}>
                        {validationErrors[`domain_${index}_domain`]}
                      </div>
                    )}
                  </div>

                  {isOther && (
                    <div style={{ marginBottom: '12px' }}>
                      <input
                        style={{
                          ...styles.input,
                          ...(validationErrors[`domain_${index}_customDomain`] ? styles.inputError : {}),
                        }}
                        placeholder="Enter custom domain"
                        value={domainItem.customDomain}
                        onChange={(e) => handleChange(e, index, 'customDomain')}
                        required
                        disabled={formDisabled}
                      />
                      {validationErrors[`domain_${index}_customDomain`] && (
                        <div style={styles.errorText}>
                          {validationErrors[`domain_${index}_customDomain`]}
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ marginBottom: '12px' }}>
                    <input
                      style={{
                        ...styles.input,
                        ...(validationErrors[`domain_${index}_students`] ? styles.inputError : {}),
                      }}
                      placeholder="Max Students (e.g., 5 or unlimited)"
                      value={domainItem.students}
                      onChange={(e) => handleChange(e, index, 'students')}
                      disabled={formDisabled}
                    />
                    {validationErrors[`domain_${index}_students`] && (
                      <div style={styles.errorText}>
                        {validationErrors[`domain_${index}_students`]}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addDomain}
              disabled={formDisabled}
              style={{
                ...styles.button,
                ...styles.addButton,
                ...(formDisabled ? styles.disabledButton : {}),
              }}
              onMouseEnter={(e) => {
                if (!formDisabled && !isMobile) {
                  Object.assign(e.target.style, {
                    ...styles.button,
                    ...styles.addButton,
                    ...styles.addButtonHover,
                  });
                }
              }}
              onMouseLeave={(e) => {
                if (!formDisabled && !isMobile) {
                  Object.assign(e.target.style, {
                    ...styles.button,
                    ...styles.addButton,
                  });
                }
              }}
            >
              ➕ Add Another Domain
            </button>
          </div>

          <button
            type="submit"
            disabled={formDisabled}
            style={{
              ...styles.button,
              ...styles.primaryButton,
              ...(formDisabled ? styles.disabledButton : {}),
              width: '100%',
              fontSize: isMobile ? '16px' : '18px',
              padding: isMobile ? '14px' : '16px',
            }}
            onMouseEnter={(e) => {
              if (!formDisabled && !isMobile) {
                Object.assign(e.target.style, {
                  ...styles.button,
                  ...styles.primaryButton,
                  ...styles.primaryButtonHover,
                  width: '100%',
                  fontSize: isMobile ? '16px' : '18px',
                  padding: isMobile ? '14px' : '16px',
                });
              }
            }}
            onMouseLeave={(e) => {
              if (!formDisabled && !isMobile) {
                Object.assign(e.target.style, {
                  ...styles.button,
                  ...styles.primaryButton,
                  width: '100%',
                  fontSize: isMobile ? '16px' : '18px',
                  padding: isMobile ? '14px' : '16px',
                });
              }
            }}
          >
            {isMobile ? 'Preview' : 'Preview & Update Form'}
          </button>
        </form>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            style={styles.modalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePreview}
          >
            <motion.div
              style={styles.modalContent}
              initial={{ 
                scale: isMobile ? 1 : 0.8, 
                opacity: 0,
                y: isMobile ? '100%' : 0 
              }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                y: 0 
              }}
              exit={{ 
                scale: isMobile ? 1 : 0.8, 
                opacity: 0,
                y: isMobile ? '100%' : 0 
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>📝 Preview Submission</h3>
                {isMobile && (
                  <button
                    onClick={closePreview}
                    style={styles.modalCloseBtn}
                    disabled={isSubmitting}
                  >
                    ✕
                  </button>
                )}
              </div>
              
              <div>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Name:</span>
                  <div style={styles.previewValue}>{formData.name}</div>
                </div>
                
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Email:</span>
                  <div style={styles.previewValue}>{formData.email}</div>
                </div>
                
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Phone:</span>
                  <div style={styles.previewValue}>{formData.phone}</div>
                </div>
                
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Domains:</span>
                  <ul style={styles.previewList}>
                    {formData.domains.map((d, idx) => (
                      <li key={idx} style={styles.previewListItem}>
                        <strong>{d.domain === 'Other' ? d.customDomain : d.domain}</strong>
                        <br />
                        <span style={{ fontSize: isMobile ? '13px' : '14px', color: '#6b7280' }}>
                          Max Students: {d.students}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div style={styles.buttonGroup}>
                <button
                  onClick={handleFinalUpdate}
                  disabled={isSubmitting}
                  style={{
                    ...styles.button,
                    ...styles.successButton,
                    ...(isSubmitting ? styles.disabledButton : {}),
                    flex: isMobile ? 'none' : 1,
                    width: isMobile ? '100%' : 'auto',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting && !isMobile) {
                      Object.assign(e.target.style, {
                        ...styles.button,
                        ...styles.successButton,
                        ...styles.successButtonHover,
                      });
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitting && !isMobile) {
                      Object.assign(e.target.style, {
                        ...styles.button,
                        ...styles.successButton,
                      });
                    }
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div style={styles.spinner}></div>
                      {isMobile ? 'Updating...' : 'Updating...'}
                    </>
                  ) : (
                    <>✅ {isMobile ? 'Confirm' : 'Confirm Update'}</>
                  )}
                </button>
                <button
                  onClick={closePreview}
                  disabled={isSubmitting}
                  style={{
                    ...styles.button,
                    ...styles.warningButton,
                    ...(isSubmitting ? styles.disabledButton : {}),
                    flex: isMobile ? 'none' : 1,
                    width: isMobile ? '100%' : 'auto',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting && !isMobile) {
                      Object.assign(e.target.style, {
                        ...styles.button,
                        ...styles.warningButton,
                        ...styles.warningButtonHover,
                      });
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitting && !isMobile) {
                      Object.assign(e.target.style, {
                        ...styles.button,
                        ...styles.warningButton,
                      });
                    }
                  }}
                >
                  ✏️ Edit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </FacultyLayout>
  );
};

export default FacultyEditForm;