import React, { useState, useEffect } from 'react';

const StudentEditForm = () => {
  const [studentData, setStudentData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    institution: '',
    email: '',
    cgpa: '',
    domain: ''
  });
  const [newResume, setNewResume] = useState(null);
  const [domains, setDomains] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [formEnabled, setFormEnabled] = useState(true);
  const [formStatusLoading, setFormStatusLoading] = useState(true);
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const fetchFormStatus = async () => {
    try {
      setFormStatusLoading(true);
      const response = await fetch('http://localhost:5000/api/form/status');
      const data = await response.json();
      setFormEnabled(data.enabled);
    } catch (error) {
      console.error('Error fetching form status:', error);
      setFormEnabled(true);
    } finally {
      setFormStatusLoading(false);
    }
  };

  const fetchDomains = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/domains');
      const data = await response.json();
      setDomains(data);
    } catch (error) {
      console.error('Error fetching domains:', error);
    }
  };

  const fetchStudentData = async (email) => {
    try {
      setIsLoading(true);
      const response = await fetch(`http://localhost:5000/api/student/view?email=${email}`);

      if (response.ok) {
        const data = await response.json();
        setStudentData(data);
        setFormData({
          name: data.name,
          institution: data.institution,
          email: data.email,
          cgpa: data.cgpa,
          domain: data.domain
        });
        setMessage('');
      } else {
        const error = await response.json();
        setMessage(error.error || 'Student not found');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error fetching student data');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const studentEmail = localStorage.getItem('studentemail');
    const token = localStorage.getItem('studenttoken');

    if (!studentEmail || !token) {
      setMessage('Please login first');
      setMessageType('error');
      return;
    }
    fetchDomains();
    fetchStudentData(studentEmail);
    fetchFormStatus();
  }, []);

  useEffect(() => {
    if (showSuccessBanner) {
      const timer = setTimeout(() => {
        setShowSuccessBanner(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessBanner]);

  const validateField = (name, value) => {
    const errors = {};
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          errors.name = 'Full name is required';
        } else if (value.trim().length < 2) {
          errors.name = 'Name must be at least 2 characters long';
        } else if (!/^[a-zA-Z\s]+$/.test(value.trim())) {
          errors.name = 'Name can only contain letters and spaces';
        }
        break;
        
      case 'institution':
        if (!value.trim()) {
          errors.institution = 'Institution is required';
        } else if (value.trim().length < 3) {
          errors.institution = 'Institution name must be at least 3 characters long';
        }
        break;
        
      case 'cgpa':
        if (!value) {
          errors.cgpa = 'CGPA is required';
        } else {
          const cgpaValue = parseFloat(value);
          if (isNaN(cgpaValue)) {
            errors.cgpa = 'CGPA must be a valid number';
          } else if (cgpaValue < 0) {
            errors.cgpa = 'CGPA cannot be negative';
          } else if (cgpaValue > 10) {
            errors.cgpa = 'CGPA cannot exceed 10.0';
          } else if (cgpaValue < 4 && cgpaValue > 0) {
            errors.cgpa = 'CGPA seems unusually low. Please verify.';
          }
        }
        break;
        
      case 'domain':
        if (!value) {
          errors.domain = 'Please select a preferred domain';
        }
        break;
    }
    
    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'cgpa') {
      if (value < 0) return;
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue) && numericValue > 10) return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    const fieldErrors = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: fieldErrors[name]
    }));
    
    if (message) {
      setMessage('');
      setMessageType('');
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setMessage('Please upload only PDF files');
        setMessageType('error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setMessage('File size should be less than 5MB');
        setMessageType('error');
        return;
      }
      setNewResume(file);
      setMessage('');
    }
  };

  const validateForm = () => {
    const errors = {};
    
    Object.keys(formData).forEach(field => {
      if (field !== 'email') {
        const fieldErrors = validateField(field, formData[field]);
        if (fieldErrors[field]) {
          errors[field] = fieldErrors[field];
        }
      }
    });
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formEnabled) {
      setMessage('Form submissions are currently disabled by the administrator');
      setMessageType('error');
      return;
    }

    if (!validateForm()) {
      setMessage('Please correct the errors below before submitting');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');
    setShowSuccessBanner(false);

    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name.trim());
    formDataToSend.append('institution', formData.institution.trim());
    formDataToSend.append('email', formData.email);
    formDataToSend.append('cgpa', formData.cgpa);
    formDataToSend.append('domain', formData.domain);

    if (newResume) {
      formDataToSend.append('resume', newResume);
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/student/edit/${studentData.id}`, {
        method: 'PUT',
        body: formDataToSend
      });
      const result = await response.json();
      
      if (response.ok) {
        setShowSuccessBanner(true);
        setMessage('Profile updated successfully! Your changes have been saved.');
        setMessageType('success');
        setNewResume(null);
        setValidationErrors({});
        
        await fetchStudentData(formData.email);
        
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = '';
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
      } else {
        setMessage(result.error || 'Update failed');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error updating profile. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    window.history.back();
  };

  const handleDownloadApp = () => {
    window.location.href = '/download-app';
  };

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      backgroundImage: `
        radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(16, 185, 129, 0.05) 0%, transparent 50%)
      `,
      position: 'relative',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    },
    backgroundPattern: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f1f5f9' fill-opacity='0.3'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='27' cy='7' r='1'/%3E%3Ccircle cx='47' cy='7' r='1'/%3E%3Ccircle cx='7' cy='27' r='1'/%3E%3Ccircle cx='27' cy='27' r='1'/%3E%3Ccircle cx='47' cy='27' r='1'/%3E%3Ccircle cx='7' cy='47' r='1'/%3E%3Ccircle cx='27' cy='47' r='1'/%3E%3Ccircle cx='47' cy='47' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
      `,
      opacity: 0.4,
      pointerEvents: 'none'
    },
    wrapper: {
      position: 'relative',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '1rem',
      zIndex: 1
    },
    successBanner: {
      position: 'fixed',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'linear-gradient(135deg, #10b981, #059669)',
      color: 'white',
      padding: '1rem 1.5rem',
      borderRadius: '16px',
      boxShadow: '0 20px 40px rgba(16, 185, 129, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
      zIndex: 1000,
      fontSize: '0.9rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      animation: 'slideInFromTop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
      maxWidth: '90vw',
      backdropFilter: 'blur(10px)',
      width: 'auto'
    },
    header: {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '20px',
      border: '1px solid rgba(226, 232, 240, 0.8)',
      padding: '1.5rem',
      marginBottom: '1.5rem',
      boxShadow: '0 20px 40px rgba(15, 23, 42, 0.1), 0 1px 3px rgba(15, 23, 42, 0.08)',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      position: 'relative',
      overflow: 'hidden'
    },
    headerGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '1px',
      background: 'linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.3), transparent)',
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      flex: 1
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      flexWrap: 'wrap'
    },
    headerIcon: {
      width: '50px',
      height: '50px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
      position: 'relative',
      flexShrink: 0
    },
    headerIconGlow: {
      position: 'absolute',
      top: '-2px',
      left: '-2px',
      right: '-2px',
      bottom: '-2px',
      background: 'linear-gradient(135deg, #667eea, #764ba2)',
      borderRadius: '18px',
      opacity: 0.2,
      zIndex: -1
    },
    headerContent: {
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0
    },
    title: {
      fontSize: '1.5rem',
      fontWeight: '800',
      background: 'linear-gradient(135deg, #1e293b, #475569)',
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      margin: 0,
      lineHeight: '1.2',
      letterSpacing: '-0.02em'
    },
    subtitle: {
      color: '#64748b',
      fontSize: '0.85rem',
      margin: '0.5rem 0 0 0',
      fontWeight: '500'
    },
    backButton: {
      padding: '0.75rem 1.25rem',
      background: 'rgba(248, 250, 252, 0.9)',
      border: '1px solid rgba(226, 232, 240, 0.8)',
      borderRadius: '12px',
      color: '#475569',
      fontSize: '0.85rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      textDecoration: 'none',
      whiteSpace: 'nowrap'
    },
    downloadButton: {
      padding: '0.75rem 1.25rem',
      background: 'linear-gradient(135deg, #059669, #10b981)',
      border: '1px solid rgba(5, 150, 105, 0.3)',
      borderRadius: '12px',
      color: 'white',
      fontSize: '0.85rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      boxShadow: '0 8px 25px rgba(5, 150, 105, 0.25)',
      whiteSpace: 'nowrap'
    },
    card: {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '20px',
      border: '1px solid rgba(226, 232, 240, 0.8)',
      padding: '1.5rem',
      marginBottom: '1.5rem',
      boxShadow: '0 20px 40px rgba(15, 23, 42, 0.1), 0 1px 3px rgba(15, 23, 42, 0.08)',
      position: 'relative',
      overflow: 'hidden'
    },
    cardGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '1px',
      background: 'linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.2), transparent)',
    },
    cardHeader: {
      fontSize: '1.25rem',
      fontWeight: '700',
      color: '#1f2937',
      marginBottom: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      letterSpacing: '-0.01em'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '1.5rem',
      marginBottom: '1.5rem'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column'
    },
    label: {
      fontSize: '0.85rem',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '0.75rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    required: {
      color: '#ef4444',
      fontSize: '0.8rem'
    },
    input: {
      padding: '0.875rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      fontSize: '0.9rem',
      fontWeight: '500',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      outline: 'none',
      backgroundColor: '#ffffff',
      color: '#1f2937',
      boxShadow: '0 2px 4px rgba(15, 23, 42, 0.04)',
      width: '100%'
    },
    inputFocused: {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1), 0 4px 12px rgba(15, 23, 42, 0.1)',
      backgroundColor: '#ffffff',
      transform: 'translateY(-1px)'
    },
    inputError: {
      borderColor: '#ef4444',
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)',
      backgroundColor: '#fef2f2'
    },
    inputDisabled: {
      backgroundColor: '#f8fafc',
      color: '#94a3b8',
      cursor: 'not-allowed',
      borderColor: '#e2e8f0'
    },
    validationError: {
      color: '#ef4444',
      fontSize: '0.75rem',
      marginTop: '0.5rem',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    radioSection: {
      gridColumn: '1 / -1'
    },
    radioGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '0.75rem',
      marginTop: '1rem'
    },
    radioOption: {
      display: 'flex',
      alignItems: 'center',
      padding: '1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '14px',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      backgroundColor: '#ffffff',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: '0 2px 4px rgba(15, 23, 42, 0.04)'
    },
    radioOptionSelected: {
      borderColor: '#667eea',
      backgroundColor: 'rgba(102, 126, 234, 0.05)',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1), 0 4px 12px rgba(15, 23, 42, 0.1)',
      transform: 'translateY(-2px)'
    },
    radioInput: {
      width: '20px',
      height: '20px',
      marginRight: '1rem',
      accentColor: '#667eea',
      flexShrink: 0
    },
    radioLabel: {
      fontSize: '0.85rem',
      fontWeight: '600',
      color: '#374151',
      cursor: 'pointer',
      userSelect: 'none'
    },
    fileSection: {
      gridColumn: '1 / -1'
    },
    fileInput: {
      padding: '1.25rem',
      border: '2px dashed #cbd5e1',
      borderRadius: '14px',
      backgroundColor: '#f8fafc',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      textAlign: 'center',
      position: 'relative',
      fontSize: '0.85rem',
      fontWeight: '500',
      color: '#64748b',
      width: '100%'
    },
    fileInputHover: {
      borderColor: '#667eea',
      backgroundColor: 'rgba(102, 126, 234, 0.05)',
      transform: 'translateY(-2px)'
    },
    helpText: {
      fontSize: '0.75rem',
      color: '#6b7280',
      marginTop: '0.75rem',
      fontWeight: '400',
      lineHeight: '1.5'
    },
    successText: {
      fontSize: '0.8rem',
      color: '#059669',
      marginTop: '0.75rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      flexWrap: 'wrap'
    },
    submitSection: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginTop: '2rem',
      paddingTop: '1.5rem',
      borderTop: '1px solid #e5e7eb'
    },
    submitButton: {
      padding: '1rem 2rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '14px',
      fontSize: '0.9rem',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
      letterSpacing: '0.01em',
      width: '100%',
      justifyContent: 'center'
    },
    submitButtonDisabled: {
      background: '#d1d5db',
      cursor: 'not-allowed',
      boxShadow: 'none',
      transform: 'none'
    },
    message: {
      padding: '1rem 1.25rem',
      borderRadius: '14px',
      marginTop: '1.5rem',
      fontSize: '0.85rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem',
      border: '1px solid',
      lineHeight: '1.5'
    },
    messageError: {
      backgroundColor: '#fef2f2',
      color: '#dc2626',
      borderColor: '#fecaca'
    },
    messageSuccess: {
      backgroundColor: '#f0fdf4',
      color: '#16a34a',
      borderColor: '#bbf7d0'
    },
    loadingSpinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      borderTop: '2px solid #ffffff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      flexShrink: 0
    },
    formDisabledOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
      borderRadius: '20px',
      padding: '1rem'
    },
    formDisabledMessage: {
      backgroundColor: '#fffbeb',
      color: '#92400e',
      border: '1px solid #fde68a',
      borderRadius: '16px',
      padding: '1.5rem',
      textAlign: 'center',
      maxWidth: '400px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
    },
    loadingScreen: {
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      backgroundImage: `
        radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.05) 0%, transparent 50%)
      `,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    },
    loadingCard: {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '20px',
      border: '1px solid rgba(226, 232, 240, 0.8)',
      padding: '2rem',
      textAlign: 'center',
      boxShadow: '0 20px 40px rgba(15, 23, 42, 0.1)',
      width: '90%',
      maxWidth: '400px'
    }
  };

  const animations = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideInFromTop {
      from { opacity: 0; transform: translate(-50%, -100%); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    .fade-in {
      animation: fadeIn 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Responsive Media Queries */
    @media (min-width: 640px) {
      .wrapper {
        padding: 1.5rem !important;
      }
      
      .header {
        padding: 2rem !important;
        border-radius: 24px !important;
      }
      
      .header-icon {
        width: 60px !important;
        height: 60px !important;
        font-size: 28px !important;
      }
      
      .title {
        font-size: 2rem !important;
      }
      
      .subtitle {
        font-size: 1rem !important;
      }
      
      .card {
        padding: 2rem !important;
        border-radius: 24px !important;
      }
      
      .card-header {
        font-size: 1.5rem !important;
      }
      
      .form-grid {
        grid-template-columns: repeat(2, 1fr) !important;
        gap: 2rem !important;
      }
      
      .radio-grid {
        grid-template-columns: repeat(2, 1fr) !important;
        gap: 1rem !important;
      }
      
      .submit-button {
        width: auto !important;
        padding: 1.25rem 2.5rem !important;
      }
      
      .success-banner {
        padding: 1rem 2rem !important;
        font-size: 0.95rem !important;
      }
      
      .message {
        font-size: 0.9rem !important;
      }
    }

    @media (min-width: 768px) {
      .wrapper {
        padding: 2rem !important;
      }
      
      .header {
        flex-direction: row !important;
        justify-content: space-between !important;
        align-items: center !important;
      }
      
      .header-left {
        gap: 1.5rem !important;
      }
      
      .header-icon {
        width: 70px !important;
        height: 70px !important;
        font-size: 32px !important;
        border-radius: 20px !important;
      }
      
      .title {
        font-size: 2.5rem !important;
      }
      
      .subtitle {
        font-size: 1.1rem !important;
      }
      
      .card {
        padding: 2.5rem !important;
      }
      
      .card-header {
        font-size: 1.75rem !important;
        margin-bottom: 2rem !important;
      }
      
      .radio-grid {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)) !important;
      }
      
      .back-button,
      .download-button {
        padding: 0.875rem 1.75rem !important;
        font-size: 0.9rem !important;
      }
    }

    @media (min-width: 1024px) {
      .card {
        padding: 3rem !important;
      }
      
      .card-header {
        margin-bottom: 2.5rem !important;
      }
      
      .radio-grid {
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)) !important;
      }
      
      .submit-section {
        margin-top: 3rem !important;
        padding-top: 2rem !important;
      }
    }

    /* Mobile-specific adjustments */
    @media (max-width: 639px) {
      .success-banner {
        top: 10px !important;
        left: 10px !important;
        right: 10px !important;
        transform: none !important;
        font-size: 0.8rem !important;
        padding: 0.875rem 1rem !important;
      }
      
      .header-right {
        width: 100% !important;
      }
      
      .back-button,
      .download-button {
        flex: 1 !important;
        justify-content: center !important;
      }
      
      .input {
        font-size: 16px !important; /* Prevents zoom on iOS */
      }
      
      .form-disabled-message {
        padding: 1.5rem !important;
        font-size: 0.9rem !important;
      }
      
      .form-disabled-message h3 {
        font-size: 1.2rem !important;
      }
    }

    /* Landscape mobile */
    @media (max-height: 500px) and (orientation: landscape) {
      .header {
        padding: 1rem !important;
        margin-bottom: 1rem !important;
      }
      
      .card {
        padding: 1rem !important;
      }
      
      .header-icon {
        width: 40px !important;
        height: 40px !important;
        font-size: 20px !important;
      }
      
      .title {
        font-size: 1.25rem !important;
      }
      
      .subtitle {
        font-size: 0.75rem !important;
      }
    }

    /* Tablet landscape */
    @media (min-width: 768px) and (max-width: 1023px) and (orientation: landscape) {
      .form-grid {
        grid-template-columns: repeat(2, 1fr) !important;
      }
    }

    /* Print styles */
    @media print {
      .header-right,
      .submit-section,
      .success-banner {
        display: none !important;
      }
      
      .card {
        box-shadow: none !important;
        border: 1px solid #000 !important;
      }
    }
  `;

  if (formStatusLoading || (isLoading && !studentData)) {
    return (
      <div style={styles.loadingScreen}>
        <style>{animations}</style>
        <div style={styles.loadingCard}>
          <div style={styles.loadingSpinner}></div>
          <p style={{marginTop: '1.5rem', color: '#6b7280', fontSize: '1rem', fontWeight: '500'}}>
            {formStatusLoading ? 'Checking form availability...' : 'Loading your profile...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <style>{animations}</style>
      <div style={styles.backgroundPattern}></div>

      {showSuccessBanner && (
        <div className="success-banner" style={styles.successBanner}>
          <span style={{fontSize: '1.2rem'}}>🎉</span>
          <span style={{flex: 1}}>Profile updated successfully!</span>
          <button
            onClick={() => setShowSuccessBanner(false)}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '1.4rem',
              cursor: 'pointer',
              padding: '0.2rem',
              borderRadius: '4px',
              transition: 'background 0.2s',
              lineHeight: 1,
              minWidth: '30px',
              minHeight: '30px'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.background = 'none'}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}

      <div className="wrapper" style={styles.wrapper}>
        <div className="fade-in header" style={styles.header}>
          <div style={styles.headerGlow}></div>
          <div className="header-left" style={styles.headerLeft}>
            <div className="header-icon" style={styles.headerIcon}>
              <div style={styles.headerIconGlow}></div>
              ✏️
            </div>
            <div style={styles.headerContent}>
              <h1 className="title" style={styles.title}>Edit Application</h1>
              <p className="subtitle" style={styles.subtitle}>Update your internship application details Untill the Application is open</p>
            </div>
          </div>
          <div className="header-right" style={styles.headerRight}>
            <button
              onClick={handleDownloadApp}
              className="download-button"
              style={styles.downloadButton}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 35px rgba(5, 150, 105, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.25)';
              }}
            >
              <span>📱</span>
              <span>Download Receipt</span>
            </button>
            <button
              onClick={goBack}
              className="back-button"
              style={styles.backButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(248, 250, 252, 1)';
                e.target.style.borderColor = 'rgba(203, 213, 225, 0.9)';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(15, 23, 42, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(248, 250, 252, 0.9)';
                e.target.style.borderColor = 'rgba(226, 232, 240, 0.8)';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              ← Back
            </button>
          </div>
        </div>
        
        <div className="fade-in card" style={{...styles.card, animationDelay: '0.2s'}}>
          <div style={styles.cardGlow}></div>
          {!formEnabled && (
            <div style={styles.formDisabledOverlay}>
              <div className="form-disabled-message" style={styles.formDisabledMessage}>
                <div style={{fontSize: '2.5rem', marginBottom: '1rem'}}>⚠️</div>
                <h3 style={{margin: '0 0 1rem 0', color: '#92400e', fontSize: '1.4rem', fontWeight: '700'}}>
                  Form Currently Disabled
                </h3>
                <p style={{margin: 0, lineHeight: '1.6', fontSize: '0.95rem'}}>
                  Profile editing is temporarily disabled by the administrator.
                  Please check back later or contact support for assistance.
                </p>
              </div>
            </div>
          )}
          
          <div className="card-header" style={styles.cardHeader}>
            <span style={{fontSize: '1.5rem'}}>🔧</span>
            <span>Update Information</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid" style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  👤 Full Name <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  style={{
                    ...styles.input,
                    ...(validationErrors.name ? styles.inputError : {})
                  }}
                  onFocus={(e) => Object.assign(e.target.style, styles.inputFocused)}
                  onBlur={(e) => {
                    if (!validationErrors.name) {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.04)';
                      e.target.style.transform = 'translateY(0)';
                    }
                  }}
                  required
                />
                {validationErrors.name && (
                  <div style={styles.validationError}>
                    ❌ {validationErrors.name}
                  </div>
                )}
              </div>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  🏫 Institution <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="institution"
                  value={formData.institution}
                  onChange={handleInputChange}
                  style={{
                    ...styles.input,
                    ...(validationErrors.institution ? styles.inputError : {})
                  }}
                  onFocus={(e) => Object.assign(e.target.style, styles.inputFocused)}
                  onBlur={(e) => {
                    if (!validationErrors.institution) {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.04)';
                      e.target.style.transform = 'translateY(0)';
                    }
                  }}
                  required
                />
                {validationErrors.institution && (
                  <div style={styles.validationError}>
                    ❌ {validationErrors.institution}
                  </div>
                )}
              </div>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  📧 Email Address <span style={styles.required}>*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={{...styles.input, ...styles.inputDisabled}}
                  disabled
                />
                <p style={styles.helpText}>📝 Email cannot be changed for security reasons</p>
              </div>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  📊 CGPA <span style={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={formData.cgpa}
                  onChange={handleInputChange}
                  style={{
                    ...styles.input,
                    ...(validationErrors.cgpa ? styles.inputError : {})
                  }}
                  onFocus={(e) => Object.assign(e.target.style, styles.inputFocused)}
                  onBlur={(e) => {
                    if (!validationErrors.cgpa) {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.04)';
                      e.target.style.transform = 'translateY(0)';
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === '-' || e.key === '+' || e.key === 'e' || e.key === 'E') {
                      e.preventDefault();
                    }
                  }}
                  required
                />
                {validationErrors.cgpa && (
                  <div style={styles.validationError}>
                    ❌ {validationErrors.cgpa}
                  </div>
                )}
                <p style={styles.helpText}>💡 Enter your CGPA out of 10.0 (e.g., 8.75)</p>
              </div>
            </div>
            
            <div style={{...styles.inputGroup, ...styles.radioSection}}>
              <label style={styles.label}>
                💼 Preferred Domain <span style={styles.required}>*</span>
              </label>
              <div className="radio-grid" style={styles.radioGrid}>
                {domains.map((domain, index) => (
                  <label
                    key={index}
                    style={{
                      ...styles.radioOption,
                      ...(formData.domain === domain ? styles.radioOptionSelected : {})
                    }}
                    onMouseEnter={(e) => {
                      if (formData.domain !== domain) {
                        e.currentTarget.style.borderColor = '#cbd5e1';
                        e.currentTarget.style.backgroundColor = '#f8fafc';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (formData.domain !== domain) {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.backgroundColor = '#ffffff';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    <input
                      type="radio"
                      name="domain"
                      value={domain}
                      checked={formData.domain === domain}
                      onChange={handleInputChange}
                      style={styles.radioInput}
                    />
                    <span style={styles.radioLabel}>{domain}</span>
                  </label>
                ))}
              </div>
              {validationErrors.domain && (
                <div style={styles.validationError}>
                  ❌ {validationErrors.domain}
                </div>
              )}
            </div>
            
            <div style={{...styles.inputGroup, ...styles.fileSection}}>
              <label style={styles.label}>📄 Resume (PDF only)</label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleResumeChange}
                style={styles.fileInput}
                onMouseEnter={(e) => Object.assign(e.target.style, styles.fileInputHover)}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#cbd5e1';
                  e.target.style.backgroundColor = '#f8fafc';
                  e.target.style.transform = 'translateY(0)';
                }}
              />
              {newResume && (
                <p style={styles.successText}>
                  ✅ New resume selected: {newResume.name}
                </p>
              )}
              <p style={styles.helpText}>
                💡 Leave empty to keep current resume. Maximum file size: 5MB. Only PDF files are accepted.
              </p>
            </div>
            
            <div className="submit-section" style={styles.submitSection}>
              <button
                type="submit"
                disabled={isLoading || !formEnabled}
                className="submit-button"
                style={{
                  ...styles.submitButton,
                  ...(isLoading || !formEnabled ? styles.submitButtonDisabled : {})
                }}
                onMouseEnter={(e) => {
                  if (!isLoading && formEnabled) {
                    e.target.style.transform = 'translateY(-3px)';
                    e.target.style.boxShadow = '0 15px 40px rgba(102, 126, 234, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading && formEnabled) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.3)';
                  }
                }}
              >
                {isLoading && <div style={styles.loadingSpinner}></div>}
                <span style={{fontSize: '1.1rem'}}>
                  {isLoading ? '⏳' : '💾'}
                </span>
                <span>{isLoading ? 'Updating Profile...' : 'Update Profile'}</span>
              </button>
            </div>
          </form>
          
          {message && (
            <div className="message" style={{
              ...styles.message,
              ...(messageType === 'error' ? styles.messageError : styles.messageSuccess)
            }}>
              <span style={{fontSize: '1.2rem', flexShrink: 0}}>
                {messageType === 'error' ? '❌' : '✅'}
              </span>
              <span style={{flex: 1}}>{message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentEditForm;