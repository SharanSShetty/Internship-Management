import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import { motion } from 'framer-motion';

const StudentViewForm = () => {
  const [student, setStudent] = useState(null);
  const [timestamp, setTimestamp] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const pdfRef = useRef(null);

  useEffect(() => {
    const email = localStorage.getItem('studentemail');
    if (email) {
      axios
        .get(`http://localhost:5000/api/student/view?email=${email}`)
        .then((res) => {
          setStudent(res.data);
          setTimestamp(new Date().toLocaleString());
          setIsLoading(false);
        })
        .catch((err) => {
          console.error('Error fetching student data:', err);
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const exportPDF = () => {
    const element = pdfRef.current;
    const exportButton = document.getElementById('exportBtn');

    if (!element || !student) return;

    // Temporarily hide the export button
    if (exportButton) exportButton.style.display = 'none';

    // Create watermark
    const watermark = document.createElement('img');
    watermark.src = '/logo.png';
    watermark.className = 'watermark-logo';
    watermark.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.05;
      z-index: 0;
      pointer-events: none;
      width: 350px;
      max-width: 80%;
    `;

    // Create formal timestamp section
    const timeDiv = document.createElement('div');
    timeDiv.innerHTML = `
      <div style="
        margin-top: 2rem; 
        padding: 1.5rem; 
        background: #f8fafc; 
        border: 1px solid #e2e8f0; 
        border-radius: 8px;
        font-family: 'Times New Roman', serif;
      ">
        <div style="text-align: center; margin-bottom: 1rem; font-weight: bold; color: #1e293b; font-size: 1.1rem;">
          OFFICIAL DOCUMENT CERTIFICATION
        </div>
        <div style="border-top: 2px solid #cbd5e1; padding-top: 1rem; display: flex; justify-content: space-between; font-size: 0.9rem; color: #475569;">
          <div>
            <div><strong>Application Date:</strong> ${timestamp.split(',')[0]}</div>
            <div><strong>Submission Time:</strong> ${timestamp.split(',')[1]}</div>
          </div>
          <div style="text-align: right;">
            <div><strong>Document ID:</strong> APP-${Date.now().toString().slice(-8)}</div>
            <div><strong>Generated:</strong> ${new Date().toLocaleDateString()}</div>
          </div>
        </div>
        <div style="text-align: center; margin-top: 1rem; font-size: 0.8rem; color: #64748b;">
          This document is computer generated and does not require a signature
        </div>
      </div>
    `;

    element.appendChild(watermark);
    element.appendChild(timeDiv);

    const opt = {
      margin: 0.4,
      filename: `Official_Student_Application_${student.name.replace(/\s+/g, '_')}_${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      element.removeChild(watermark);
      element.removeChild(timeDiv);
      if (exportButton) exportButton.style.display = 'inline-flex';
    });
  };

  if (isLoading) {
    return (
      <div style={styles.loading}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={styles.spinner}
        >
          ⏳
        </motion.div>
        <p style={styles.loadingText}>Loading Application Details...</p>
        <p style={styles.loadingSubtext}>Please wait while we retrieve your information</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorBox}>
          <div style={styles.errorIcon}>📋</div>
          <h3 style={styles.errorTitle}>Application Not Found</h3>
          <p style={styles.errorText}>
            No student data found. Please verify your login credentials and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.backgroundPattern}></div>
      
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        style={styles.container}
      >
        {/* Official Header */}
        <div style={styles.officialHeader}>
          <div style={styles.headerLeft}>
            <div style={styles.logoContainer}>
              <img src="/logo.png" alt="Organization Logo" style={styles.headerLogo} />
            </div>
            <div>
              <h1 style={styles.organizationName}>Summer Internship Program {new Date().getFullYear()}</h1>
              {/* <p style={styles.departmentName}>Human Resources Department</p> */}
            </div>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.dateInfo}>
              <div style={styles.dateLabel}>Document Date</div>
              <div style={styles.dateValue}>{new Date().toLocaleDateString()}</div>
            </div>
            <div style={styles.timeInfo}>
              <div style={styles.timeLabel}>Generated</div>
              <div style={styles.timeValue}>{new Date().toLocaleTimeString()}</div>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div ref={pdfRef} style={styles.pdfContent}>
            {/* Document Title */}
            <div style={styles.documentHeader}>
              <div style={styles.documentTitle}>
                <h1>INTERNSHIP APPLICATION SUMMARY</h1>
                <div style={styles.documentSubtitle}>Official Academic and Professional Assessment</div>
                <div style={styles.titleUnderline}></div>
              </div>
            </div>

            {/* Application Details */}
            <div style={styles.content}>
              {/* Personal Information Section */}
              <motion.section
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={styles.section}
              >
                <div style={styles.sectionHeader}>
                  <h2 style={styles.sectionTitle}>I. APPLICANT INFORMATION</h2>
                  <div style={styles.sectionLine}></div>
                </div>
                
                <div style={styles.fieldGroup}>
                  <FormalDetailRow
                    icon="👤"
                    label="Full Legal Name"
                    value={student.name}
                    delay={0.4}
                  />
                  <FormalDetailRow
                    icon="🏛️"
                    label="Educational Institution"
                    value={student.institution}
                    delay={0.5}
                  />
                  <FormalDetailRow
                    icon="📧"
                    label="Official Email Address"
                    value={student.email}
                    delay={0.6}
                  />
                  <FormalDetailRow
                    icon="📊"
                    label="Cumulative Grade Point Average"
                    value={<span style={styles.gradeValue}>{student.cgpa}</span>}
                    delay={0.7}
                  />
                </div>
              </motion.section>

              {/* Program Information Section */}
              <motion.section
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                style={styles.section}
              >
                <div style={styles.sectionHeader}>
                  <h2 style={styles.sectionTitle}>II. PROGRAM SELECTION & DOCUMENTATION</h2>
                  <div style={styles.sectionLine}></div>
                </div>
                
                <div style={styles.fieldGroup}>
                  <FormalDetailRow
                    icon="💼"
                    label="Selected Domain/Specialization"
                    value={
                      <div style={styles.domainBadge}>
                        {student.domain}
                      </div>
                    }
                    delay={0.8}
                  />
                  <FormalDetailRow
                    icon="📄"
                    label="Resume/Curriculum Vitae"
                    value={
                      <a 
                        href={`http://localhost:5000/resume/${student.resume}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={styles.documentLink}
                      >
                        📎 View Attached Document
                      </a>
                    }
                    delay={0.9}
                  />
                </div>
              </motion.section>

              {/* Status Section */}
              <motion.section
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                style={styles.statusSection}
              >
                <div style={styles.statusHeader}>
                  <h2 style={styles.sectionTitle}>III. APPLICATION STATUS</h2>
                  <div style={styles.sectionLine}></div>
                </div>
                
                <div style={styles.statusContainer}>
                  <div style={styles.statusBadge}>
                    <div style={styles.statusIcon}>✅</div>
                    <div style={styles.statusText}>
                      <div style={styles.statusTitle}>APPLICATION SUCCESSFULLY SUBMITTED</div>
                      <div style={styles.statusSubtext}>Your application has been received and is under review</div>
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Declaration */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                style={styles.declaration}
              >
                <h3 style={styles.declarationTitle}>APPLICANT DECLARATION</h3>
                <p style={styles.declarationText}>
                  I hereby declare that all information provided in this application is true and accurate to the best of my knowledge. 
                  I understand that any false information may result in the rejection of my application or termination of internship if discovered later.
                </p>
              </motion.div>
            </div>

            {/* Footer */}
            <div style={styles.footer}>
              <div style={styles.footerContent}>
                <div style={styles.footerLeft}>
                  <div style={styles.footerTitle}>Summer Internship Program {new Date().getFullYear()}</div>
                  <div style={styles.footerSubtitle}>Human Resources Department</div>
                </div>
                <div style={styles.footerRight}>
                  <div style={styles.confidentialText}>CONFIDENTIAL DOCUMENT</div>
                </div>
              </div>
            </div>
          </div>

          {/* Export Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            style={styles.exportContainer}
          >
            <motion.button 
              id="exportBtn" 
              onClick={exportPDF} 
              style={styles.exportBtn}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span style={styles.buttonIcon}>📄</span>
              Download Official Document
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

const FormalDetailRow = ({ icon, label, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, x: -30 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.6 }}
    style={styles.detailRow}
  >
    <div style={styles.labelSection}>
      <span style={styles.iconLabel}>{icon}</span>
      <span style={styles.label}>{label}</span>
    </div>
    <div style={styles.valueSection}>
      {value}
    </div>
  </motion.div>
);

const styles = {
  page: {
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    padding: '1rem',
    fontFamily: "'Times New Roman', Georgia, serif",
    position: 'relative'
  },
  backgroundPattern: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: `
      linear-gradient(90deg, rgba(148, 163, 184, 0.03) 1px, transparent 1px),
      linear-gradient(rgba(148, 163, 184, 0.03) 1px, transparent 1px)
    `,
    backgroundSize: '20px 20px',
    pointerEvents: 'none',
    zIndex: -1
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    padding: '2rem'
  },
  spinner: {
    fontSize: '3rem',
    marginBottom: '1rem'
  },
  loadingText: {
    fontSize: '1.3rem',
    color: '#1e293b',
    fontWeight: '600',
    marginBottom: '0.5rem'
  },
  loadingSubtext: {
    fontSize: '1rem',
    color: '#64748b'
  },
  errorContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    padding: '2rem'
  },
  errorBox: {
    backgroundColor: '#ffffff',
    padding: '3rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
    maxWidth: '400px'
  },
  errorIcon: {
    fontSize: '3rem',
    marginBottom: '1rem'
  },
  errorTitle: {
    fontSize: '1.5rem',
    color: '#1e293b',
    marginBottom: '1rem',
    fontWeight: '700'
  },
  errorText: {
    color: '#64748b',
    lineHeight: '1.6'
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  officialHeader: {
    backgroundColor: '#1e293b',
    color: '#ffffff',
    padding: '1.5rem 2rem',
    borderRadius: '12px 12px 0 0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  logoContainer: {
    backgroundColor: '#ffffff',
    padding: '0.5rem',
    borderRadius: '8px'
  },
  headerLogo: {
    height: '40px',
    width: '40px',
    objectFit: 'contain'
  },
  organizationName: {
    fontSize: '1.4rem',
    fontWeight: '700',
    margin: 0,
    lineHeight: '1.2'
  },
  departmentName: {
    fontSize: '0.9rem',
    opacity: 0.8,
    margin: 0
  },
  headerRight: {
    display: 'flex',
    gap: '2rem',
    textAlign: 'right'
  },
  dateInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  dateLabel: {
    fontSize: '0.8rem',
    opacity: 0.7
  },
  dateValue: {
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  timeInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  timeLabel: {
    fontSize: '0.8rem',
    opacity: 0.7
  },
  timeValue: {
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '0 0 12px 12px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
    borderTop: 'none'
  },
  pdfContent: {
    padding: '2rem 3rem'
  },
  documentHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
    paddingBottom: '2rem',
    borderBottom: '2px solid #e2e8f0'
  },
  documentTitle: {
    marginBottom: '1rem'
  },
  documentSubtitle: {
    fontSize: '1.1rem',
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: '0.5rem'
  },
  titleUnderline: {
    width: '100px',
    height: '3px',
    backgroundColor: '#1e293b',
    margin: '1rem auto'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem'
  },
  section: {
    marginBottom: '2rem'
  },
  sectionHeader: {
    marginBottom: '1.5rem'
  },
  sectionTitle: {
    fontSize: '1.2rem',
    color: '#1e293b',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    margin: '0 0 0.5rem 0'
  },
  sectionLine: {
    width: '60px',
    height: '2px',
    backgroundColor: '#1e293b'
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '1.2rem',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    transition: 'all 0.3s ease'
  },
  labelSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flex: '1'
  },
  iconLabel: {
    fontSize: '1.2rem',
    width: '24px',
    textAlign: 'center'
  },
  label: {
    fontWeight: '600',
    color: '#374151',
    fontSize: '1rem'
  },
  valueSection: {
    textAlign: 'right',
    maxWidth: '50%',
    color: '#1e293b',
    fontWeight: '500'
  },
  gradeValue: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '700'
  },
  domainBadge: {
    backgroundColor: '#1e293b',
    color: '#ffffff',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  documentLink: {
    color: '#1e40af',
    textDecoration: 'none',
    fontWeight: '600',
    padding: '0.5rem 1rem',
    backgroundColor: '#dbeafe',
    borderRadius: '6px',
    border: '1px solid #3b82f6',
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  statusSection: {
    borderTop: '2px solid #e2e8f0',
    paddingTop: '2rem'
  },
  statusHeader: {
    marginBottom: '1.5rem'
  },
  statusContainer: {
    display: 'flex',
    justifyContent: 'center'
  },
  statusBadge: {
    backgroundColor: '#f0fdf4',
    border: '2px solid #16a34a',
    borderRadius: '12px',
    padding: '1.5rem 2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    maxWidth: '500px',
    width: '100%'
  },
  statusIcon: {
    fontSize: '2rem'
  },
  statusText: {
    textAlign: 'left'
  },
  statusTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#166534',
    marginBottom: '0.25rem'
  },
  statusSubtext: {
    fontSize: '0.9rem',
    color: '#15803d'
  },
  declaration: {
    backgroundColor: '#fffbeb',
    border: '1px solid #fbbf24',
    borderRadius: '8px',
    padding: '1.5rem',
    marginTop: '2rem'
  },
  declarationTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#92400e',
    marginBottom: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  declarationText: {
    fontSize: '0.9rem',
    color: '#78350f',
    lineHeight: '1.6',
    margin: 0,
    textAlign: 'justify'
  },
  footer: {
    borderTop: '2px solid #e2e8f0',
    marginTop: '3rem',
    paddingTop: '1.5rem'
  },
  footerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  footerLeft: {},
  footerTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#1e293b'
  },
  footerSubtitle: {
    fontSize: '0.8rem',
    color: '#64748b'
  },
  footerRight: {},
  confidentialText: {
    fontSize: '0.8rem',
    color: '#ef4444',
    fontWeight: '600',
    letterSpacing: '0.05em'
  },
  exportContainer: {
    padding: '2rem',
    textAlign: 'center',
    backgroundColor: '#f8fafc',
    borderTop: '1px solid #e2e8f0'
  },
  exportBtn: {
    backgroundColor: '#1e293b',
    color: '#ffffff',
    border: 'none',
    padding: '1rem 2.5rem',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  buttonIcon: {
    fontSize: '1.2rem'
  }
};

// Add responsive styles and hover effects
if (typeof window !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @media (max-width: 768px) {
      .official-header {
        flex-direction: column;
        text-align: center;
      }
      
      .detail-row {
        flex-direction: column;
        gap: 0.75rem;
      }
      
      .value-section {
        text-align: left !important;
        max-width: 100% !important;
      }
      
      .status-badge {
        flex-direction: column;
        text-align: center;
      }
    }
    
    .detail-row:hover {
      background-color: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
      transform: translateX(2px);
    }
    
    .document-link:hover {
      background-color: #bfdbfe !important;
      border-color: #2563eb !important;
    }
    
    .export-btn:hover {
      background-color: #0f172a !important;
      transform: translateY(-1px);
      box-shadow: 0 6px 12px -2px rgba(0, 0, 0, 0.15) !important;
    }
  `;
  document.head.appendChild(styleSheet);
}

export default StudentViewForm;