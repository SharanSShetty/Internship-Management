import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPaperPlane, faSpinner } from '@fortawesome/free-solid-svg-icons';

export default function FacForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const e = localStorage.getItem('fac_reset_email');
    if (e) setEmail(e);
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return alert('Please enter your registered email');
    
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/fac/send-otp', { email });
      localStorage.setItem('fac_reset_email', email);
      alert(res.data?.message || 'OTP sent');
      navigate('/fac-verify-otp');
    } catch (err) {
      const apiErr = err.response?.data;
      const msg = apiErr?.error || 'Failed to send OTP';
      const details = apiErr?.details ? `\nDetails: ${apiErr.details}` : '';
      alert(msg + details);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#ffffff', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", padding: 20 }}>
      <motion.div initial={{ opacity: 0, y: -30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }} style={{ background: '#fff', padding: '50px 45px', borderRadius: 20, boxShadow: '0 10px 40px rgba(0,0,0,.12)', width: '100%', maxWidth: 440, border: '1px solid #e8e8e8' }}>
        <div style={{ width: 70, height: 70, margin: '0 auto 25px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(240,147,251,.4)' }}>
          <FontAwesomeIcon icon={faPaperPlane} style={{ color: '#fff', fontSize: 28 }} />
        </div>
        <h2 style={{ marginBottom: 10, textAlign: 'center', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: 28, fontWeight: 700 }}>Forgot Password</h2>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: 30, fontSize: 14 }}>Enter your registered email to receive an OTP</p>
        <form onSubmit={handleSendOtp}>
          <label style={{ display: 'block', marginBottom: 8, color: '#333', fontSize: 14, fontWeight: 600 }}>Email</label>
          <div style={{ position: 'relative', marginBottom: 20 }}>
            <FontAwesomeIcon icon={faEnvelope} style={iconStyle} />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="faculty@example.com" required disabled={loading} style={{...inputStyle, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'text'}} />
          </div>
          <motion.button 
            whileHover={!loading ? { scale: 1.02, boxShadow: '0 12px 40px rgba(240,147,251,.4)' } : {}} 
            whileTap={!loading ? { scale: 0.98 } : {}} 
            type="submit" 
            disabled={loading}
            style={{ 
              width: '100%', 
              padding: 15, 
              background: loading ? '#ccc' : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
              color: '#fff', 
              border: 'none', 
              borderRadius: 12, 
              fontSize: 16, 
              fontWeight: 600, 
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading && (
              <FontAwesomeIcon 
                icon={faSpinner} 
                style={{ 
                  animation: 'spin 1s linear infinite'
                }} 
              />
            )}
            {loading ? 'Sending...' : 'Send OTP'}
          </motion.button>
        </form>
      </motion.div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const inputStyle = { width: '100%', padding: '14px 14px 14px 42px', fontSize: 15, borderRadius: 12, border: '2px solid #e0e0e0', outline: 'none', transition: 'all .3s', backgroundColor: '#fafafa', boxSizing: 'border-box' };
const iconStyle = { position: 'absolute', top: '50%', left: 14, transform: 'translateY(-50%)', color: '#f093fb', fontSize: 16, opacity: .6, zIndex: 1 };