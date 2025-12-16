import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faUserPlus } from '@fortawesome/free-solid-svg-icons';

export default function FacRegister() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState('enter');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    const allowedDomain = '@manipal.edu';
    if (!email.toLowerCase().endsWith(allowedDomain)) {
      alert(`Please use your official faculty email ending with ${allowedDomain}`);
      return;
    }
    const strongPwd = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{6,}$/;
    if (!strongPwd.test(password)) {
      alert("Password must be at least 6 characters long and include at least one number and one special character.");
      return;
    }

    if (password !== confirm) {
      alert("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post('http://localhost:5000/fac/register-start', { email, password });
      alert(res.data?.message || 'Verification code sent');
      setStep('verify');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start registration');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      alert('Please enter the 6-digit verification code');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post('http://localhost:5000/fac/register-verify', { email, otp: code });
      alert(res.data?.message || 'Registered successfully');
      navigate('/faclogin');
    } catch (err) {
      alert(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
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
            width: '70px',
            height: '70px',
            margin: '0 auto 25px',
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(240, 147, 251, 0.4)'
          }}
        >
          <FontAwesomeIcon icon={faUserPlus} style={{ color: '#fff', fontSize: '28px' }} />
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
          Faculty Registration
        </h2>
        <p style={{
          textAlign: 'center',
          color: '#666',
          marginBottom: '35px',
          fontSize: '14px',
          fontWeight: '400'
        }}>
          Create your faculty account
        </p>

        <form onSubmit={step === 'enter' ? handleRegister : handleVerify}>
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
                disabled={step === 'verify'}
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
          {step === 'enter' && (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{ marginBottom: '22px' }}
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
                  type="password"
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
              </div>
            </motion.div>
          )}

          {step === 'enter' && (
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{ marginBottom: '28px' }}
          >
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Confirm Password
            </label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon icon={faLock} style={iconStyle} />
              <input
                type="password"
                value={confirm}
                required
                onChange={(e) => setConfirm(e.target.value)}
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
            </div>
          </motion.div>
          )}

          {step === 'verify' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: 600, textAlign: 'center' }}>Enter Verification Code</label>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    style={{ width: 46, height: 52, fontSize: 22, fontWeight: 700, textAlign: 'center', border: '2px solid #e0e0e0', borderRadius: 12, outline: 'none', transition: 'all 0.3s ease', backgroundColor: '#fafafa', color: '#f093fb' }}
                    onFocus={(e) => { e.target.style.border = '2px solid #f093fb'; e.target.style.backgroundColor = '#fff'; e.target.style.boxShadow = '0 0 0 4px rgba(240,147,251,0.1)'; }}
                    onBlur={(e) => { e.target.style.border = '2px solid #e0e0e0'; e.target.style.backgroundColor = '#fafafa'; e.target.style.boxShadow = 'none'; }}
                  />
                ))}
              </div>
            </div>
          )}

          <motion.button
            whileHover={{ 
              scale: 1.02,
              boxShadow: '0 12px 40px rgba(240, 147, 251, 0.4)'
            }}
            whileTap={{ scale: 0.98 }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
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
            disabled={loading}
          >
            {step === 'enter' ? (loading ? 'Sending Code...' : 'Register') : (loading ? 'Verifying...' : 'Verify')}
          </motion.button>
        </form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{
            marginTop: '25px',
            textAlign: 'center',
            fontSize: '14px',
            color: '#666'
          }}
        >
          Already have an account?{' '}
          <a
            href="/faclogin"
            style={{
              color: '#f093fb',
              textDecoration: 'none',
              fontWeight: '600',
              transition: 'color 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.color = '#f5576c'}
            onMouseLeave={(e) => e.target.style.color = '#f093fb'}
          >
            Sign in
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
