import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faKey, faEnvelope } from '@fortawesome/free-solid-svg-icons';

export default function StudVerifyOtp() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  useEffect(() => {
    const e = localStorage.getItem('stud_reset_email');
    if (e) setEmail(e);
  }, []);

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // only digits
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // only last char
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (!email || otpString.length !== 6) return alert('Please enter complete 6-digit OTP');
    try {
      const res = await axios.post('http://localhost:5000/stud/verify-otp', { email, otp: otpString });
      const token = res.data?.resetToken;
      if (!token) throw new Error('No reset token issued');
      localStorage.setItem('stud_reset_token', token);
      alert('OTP verified. Please set a new password.');
      navigate('/stud-change-password');
    } catch (err) {
      const apiErr = err.response?.data;
      const msg = apiErr?.error || err.message || 'Failed to verify OTP';
      alert(msg);
    }
  };

  const startCooldown = (seconds = 60) => {
    setCooldown(seconds);
    const interval = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (!email) return alert('Please enter your registered email');
    if (cooldown > 0) return; // avoid double clicks
    try {
      setResending(true);
      const res = await axios.post('http://localhost:5000/stud/send-otp', { email });
      alert(res.data?.message || 'OTP resent');
      startCooldown(60);
    } catch (err) {
      const apiErr = err.response?.data;
      const msg = apiErr?.error || 'Failed to resend OTP';
      const details = apiErr?.details ? `\nDetails: ${apiErr.details}` : '';
      alert(msg + details);
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#ffffff', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", padding: 20 }}>
      <motion.div initial={{ opacity: 0, y: -30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }} style={{ background: '#fff', padding: '50px 45px', borderRadius: 20, boxShadow: '0 10px 40px rgba(0,0,0,.12)', width: '100%', maxWidth: 440, border: '1px solid #e8e8e8' }}>
        <div style={{ width: 70, height: 70, margin: '0 auto 25px', background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(17,153,142,.4)' }}>
          <FontAwesomeIcon icon={faKey} style={{ color: '#fff', fontSize: 28 }} />
        </div>
        <h2 style={{ marginBottom: 10, textAlign: 'center', background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: 28, fontWeight: 700 }}>Verify OTP</h2>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: 30, fontSize: 14 }}>We sent an OTP to your email</p>
        <form onSubmit={handleVerify}>
          <label style={{ display: 'block', marginBottom: 8, color: '#333', fontSize: 14, fontWeight: 600 }}>Email</label>
          <div style={{ position: 'relative', marginBottom: 20 }}>
            <FontAwesomeIcon icon={faEnvelope} style={iconStyle} />
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="student@example.com" 
              required 
              style={{
                width: '100%',
                padding: '14px 14px 14px 42px',
                fontSize: 15,
                borderRadius: 12,
                border: '2px solid #e0e0e0',
                outline: 'none',
                transition: 'all .3s',
                backgroundColor: '#fafafa',
                boxSizing: 'border-box'
              }} 
            />
          </div>
          <label style={{ display: 'block', marginBottom: 12, color: '#333', fontSize: 14, fontWeight: 600, textAlign: 'center' }}>Enter OTP</label>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 24 }}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                style={{
                  width: 48,
                  height: 56,
                  fontSize: 24,
                  fontWeight: 700,
                  textAlign: 'center',
                  border: '2px solid #e0e0e0',
                  borderRadius: 12,
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  backgroundColor: '#fafafa',
                  color: '#11998e',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.border = '2px solid #11998e';
                  e.target.style.backgroundColor = '#fff';
                  e.target.style.boxShadow = '0 0 0 4px rgba(17, 153, 142, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.border = '2px solid #e0e0e0';
                  e.target.style.backgroundColor = '#fafafa';
                  e.target.style.boxShadow = 'none';
                }}
              />
            ))}
          </div>
          <motion.button whileHover={{ scale: 1.02, boxShadow: '0 12px 40px rgba(17,153,142,.4)' }} whileTap={{ scale: 0.98 }} type="submit" style={{ width: '100%', padding: 15, background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>
            Verify OTP
          </motion.button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            style={{
              width: '100%',
              padding: 14,
              backgroundColor: 'transparent',
              color: cooldown > 0 ? '#9ca3af' : '#11998e',
              border: '2px solid #e0e0e0',
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 600,
              cursor: (resending || cooldown > 0) ? 'not-allowed' : 'pointer',
              marginTop: 12
            }}
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : (resending ? 'Resending...' : 'Resend OTP')}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

const iconStyle = { position: 'absolute', top: '50%', left: 14, transform: 'translateY(-50%)', color: '#11998e', fontSize: 16, opacity: .6, zIndex: 1 };
