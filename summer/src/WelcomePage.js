import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const WelcomePage = () => {
  const navigate = useNavigate();

  const handleStudentApply = () => {
    navigate('/studlogin');
  };

  const handleFacultyApply = () => {
    navigate('/faclogin');
  };

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(135deg, #e0f7ff, #ffffff)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`,
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden',
    },
    floatingCircle: {
      position: 'absolute',
      width: '500px',
      height: '500px',
      background: 'radial-gradient(circle, rgba(59,130,246,0.2), transparent)',
      top: '-100px',
      right: '-100px',
      borderRadius: '50%',
      zIndex: 0,
      animation: 'float 10s ease-in-out infinite alternate',
    },
    logoContainer: {
      display: 'flex',
      justifyContent: 'center',
      gap: '40px',
      flexWrap: 'wrap',
      marginBottom: '40px',
      zIndex: 2,
    },
    logo: {
      height: '70px',
      objectFit: 'contain',
      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
    },
    heading: {
      fontSize: '42px',
      fontWeight: '800',
      color: '#1e3a8a',
      marginBottom: '20px',
      zIndex: 2,
    },
    desc: {
      fontSize: '18px',
      color: '#333',
      maxWidth: '700px',
      margin: '0 auto 30px',
      lineHeight: '1.6',
      zIndex: 2,
    },
    buttonContainer: {
      display: 'flex',
      gap: '20px',
      flexWrap: 'wrap',
      justifyContent: 'center',
      zIndex: 2,
    },
    button: {
      background: 'linear-gradient(to right, #2563eb, #1d4ed8)',
      color: '#fff',
      border: 'none',
      padding: '14px 36px',
      borderRadius: '40px',
      fontSize: '17px',
      fontWeight: '600',
      cursor: 'pointer',
      boxShadow: '0 8px 20px rgba(37,99,235,0.3)',
      transition: 'all 0.3s ease-in-out',
    },
    buttonFaculty: {
      background: 'linear-gradient(to right, #7c3aed, #6d28d9)',
      color: '#fff',
      border: 'none',
      padding: '14px 36px',
      borderRadius: '40px',
      fontSize: '17px',
      fontWeight: '600',
      cursor: 'pointer',
      boxShadow: '0 8px 20px rgba(124,58,237,0.3)',
      transition: 'all 0.3s ease-in-out',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.floatingCircle}></div>

      {/* Logos */}
      <div style={styles.logoContainer}>
        {/* MIT Logo with animation */}
        <motion.img
          src="https://upload.wikimedia.org/wikipedia/commons/0/0c/MIT_logo.svg"
          alt="MIT Logo"
          style={styles.logo}
          initial={{ opacity: 0, y: -20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, type: 'spring', stiffness: 100 }}
        />

        {/* MAHE Logo (static) */}
        <img
          src="/logo.png"
          alt="MAHE Logo"
          style={styles.logo}
        />
      </div>

      {/* Title */}
      <motion.h1
        style={styles.heading}
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
      >
        MIT Summer Internship 2025
      </motion.h1>

      {/* Description */}
      <motion.p
        style={styles.desc}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 1 }}
      >
        Explore hands-on research and innovation this summer at Manipal Institute of Technology.
        Collaborate with experts, grow your skills, and kickstart your career journey.
      </motion.p>

      {/* Buttons */}
      <div style={styles.buttonContainer}>
        <motion.button
          style={styles.button}
          onClick={handleStudentApply}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.96 }}
        >
          Apply as Student
        </motion.button>
        
        <motion.button
          style={styles.buttonFaculty}
          onClick={handleFacultyApply}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.96 }}
        >
          Apply as Faculty
        </motion.button>
      </div>
    </div>
  );
};

export default WelcomePage;