import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faKey, faLock } from '@fortawesome/free-solid-svg-icons';

export default function StudChangePassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('stud_reset_token');
    if (token) setResetToken(token);
  }, []);

  const handleReset = async (e) => {
    e.preventDefault();
    if (!newPassword) {
      alert('Please enter the new password.');
      return;
    }
    const strongPwd = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{6,}$/;
    if (!strongPwd.test(newPassword)) {
      alert('Password must be at least 6 characters long and include at least one number and one special character.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    try {
      if (!resetToken) {
        alert('Reset token missing. Please verify OTP again.');
        return;
      }
      await axios.post('http://localhost:5000/stud/reset-password', { resetToken, newPassword });
      alert('Password updated successfully. Please login.');
      localStorage.removeItem('stud_reset_email');
      localStorage.removeItem('stud_reset_token');
      navigate('/studlogin');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reset password');
    }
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
        transition={{ duration: 0.6, ease: 'easeOut' }}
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
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          style={{
            width: '70px',
            height: '70px',
            margin: '0 auto 25px',
            background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(17, 153, 142, 0.4)'
          }}
        >
          <FontAwesomeIcon icon={faKey} style={{ color: '#fff', fontSize: '28px' }} />
        </motion.div>

        <h2 style={{
          marginBottom: '10px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '28px',
          fontWeight: '700',
          letterSpacing: '-0.5px'
        }}>
          Reset Password
        </h2>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px', fontSize: '14px' }}>
          Set your new password
        </p>

        <form onSubmit={handleReset}>
          {/* Only new password fields in this step */}

          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#333', fontSize: 14, fontWeight: 600 }}>New Password</label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon icon={faLock} style={iconStyle} />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#333', fontSize: 14, fontWeight: 600 }}>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon icon={faLock} style={iconStyle} />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
                required
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02, boxShadow: '0 12px 40px rgba(17, 153, 142, 0.4)' }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            style={{
              width: '100%',
              padding: 15,
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxSizing: 'border-box',
              boxShadow: '0 6px 20px rgba(17, 153, 142, 0.35)'
            }}
          >
            Update Password
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '14px 14px 14px 42px',
  fontSize: 15,
  borderRadius: 12,
  border: '2px solid #e0e0e0',
  outline: 'none',
  transition: 'all 0.3s ease',
  boxSizing: 'border-box',
  backgroundColor: '#fafafa',
  fontFamily: 'inherit'
};

const iconStyle = {
  position: 'absolute',
  top: '50%',
  left: 14,
  transform: 'translateY(-50%)',
  color: '#11998e',
  fontSize: 16,
  opacity: 0.6
};
