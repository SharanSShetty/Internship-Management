import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faChalkboardTeacher } from '@fortawesome/free-solid-svg-icons';

export default function FacLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/faclogin', { email, password });
      localStorage.setItem('factoken', res.data.token);
      localStorage.setItem('facultyEmail', email);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  const handleForgotPassword = () => {
    if (email) localStorage.setItem('fac_reset_email', email);
    navigate('/fac-forgot-password');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      padding: '20px'
    }}>
      <motion.div
        initial={{ opacity: 0, y: -30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{
          background: '#ffffff',
          padding: '50px 45px',
          borderRadius: '20px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12)',
          width: '100%',
          maxWidth: '440px',
          boxSizing: 'border-box',
          border: '1px solid #e8e8e8'
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          style={{
            marginBottom: '25px',
            textAlign: 'center'
          }}
        >
          <img
            src="/logo.png"
            alt="Logo"
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%'
            }}
          />
        </motion.div>
        
        <h2 style={{
          marginBottom: '10px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '32px',
          fontWeight: '700',
          letterSpacing: '-0.5px'
        }}>
          Faculty Portal
        </h2>
        <p style={{
          textAlign: 'center',
          color: '#666',
          marginBottom: '35px',
          fontSize: '14px',
          fontWeight: '400'
        }}>
          Sign in to access your dashboard
        </p>

        <form onSubmit={handleLogin}>
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ marginBottom: '22px' }}
          >
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon icon={faEnvelope} style={iconStyle} />
              <input
                type="email"
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}
                placeholder="faculty@example.com"
                style={{
                  width: '100%',
                  padding: '14px 14px 14px 42px',
                  fontSize: '15px',
                  borderRadius: '12px',
                  border: '2px solid #e0e0e0',
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  boxSizing: 'border-box',
                  backgroundColor: '#fafafa',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.target.style.border = '2px solid #f093fb';
                  e.target.style.backgroundColor = '#fff';
                  e.target.style.boxShadow = '0 0 0 4px rgba(240, 147, 251, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.border = '2px solid #e0e0e0';
                  e.target.style.backgroundColor = '#fafafa';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{ marginBottom: '28px' }}
          >
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon icon={faLock} style={iconStyle} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '14px 14px 14px 42px',
                  fontSize: '15px',
                  borderRadius: '12px',
                  border: '2px solid #e0e0e0',
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  boxSizing: 'border-box',
                  backgroundColor: '#fafafa',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.target.style.border = '2px solid #f093fb';
                  e.target.style.backgroundColor = '#fff';
                  e.target.style.boxShadow = '0 0 0 4px rgba(240, 147, 251, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.border = '2px solid #e0e0e0';
                  e.target.style.backgroundColor = '#fafafa';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: '#f093fb',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </motion.div>

          <motion.button
            whileHover={{ 
              scale: 1.02,
              boxShadow: '0 12px 40px rgba(240, 147, 251, 0.4)'
            }}
            whileTap={{ scale: 0.98 }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            type="submit"
            style={{
              width: '100%',
              padding: '15px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxSizing: 'border-box',
              boxShadow: '0 6px 20px rgba(240, 147, 251, 0.35)',
              letterSpacing: '0.5px'
            }}
          >
            Sign In
          </motion.button>
        </form>

        <motion.button
          whileHover={{ 
            scale: 1.02,
            backgroundColor: '#fff7fb'
          }}
          whileTap={{ scale: 0.98 }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={handleForgotPassword}
          style={{
            width: '100%',
            padding: '15px',
            backgroundColor: 'transparent',
            color: '#f093fb',
            border: '2px solid #e0e0e0',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxSizing: 'border-box',
            marginTop: '12px'
          }}
        >
          Forgot Password?
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          style={{
            marginTop: '25px',
            textAlign: 'center',
            fontSize: '14px',
            color: '#666'
          }}
        >
          Don't have an account?{' '}
          <a
            href="/facregister"
            style={{
              color: '#f093fb',
              textDecoration: 'none',
              fontWeight: '600',
              transition: 'color 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.color = '#f5576c'}
            onMouseLeave={(e) => e.target.style.color = '#f093fb'}
          >
            Sign up
          </a>
        </motion.div>
      </motion.div>
    </div>
  );
}

const iconStyle = {
  position: 'absolute',
  top: '50%',
  left: '14px',
  transform: 'translateY(-50%)',
  color: '#f093fb',
  fontSize: '16px',
  opacity: 0.6
};
