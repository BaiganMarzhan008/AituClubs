import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiLock, FiHash, FiMail } from 'react-icons/fi';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState(location.state?.email || '');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !resetCode.trim() || !newPassword.trim()) {
      return toast.error('Барлық жолақтарды толтырыңыз');
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { 
        email: email.trim(), 
        code: resetCode.trim(), 
        newPassword 
      });
      toast.success('Құпия сөз сәтті өзгертілді!');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Қате шықты, кодты тексеріңіз');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div className="page-container flex-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '80vh' }}>
      <div className="auth-card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', background: 'var(--card-bg)', borderRadius: '15px', border: '1px solid var(--border-color)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Жаңа құпия сөз</h2>
        <p style={{ textAlign: 'center', opacity: 0.7, marginBottom: '2rem', fontSize: '0.9rem' }}>
          Поштаңызға келген кодты және жаңа құпия сөзді енгізіңіз.
        </p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {!location.state?.email && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 'bold' }}>Email</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <FiMail style={{ position: 'absolute', left: '10px', color: 'var(--accent-color)' }} size={18} />
                <input 
                  type="email" 
                  placeholder="Email адресіңіз" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  disabled={isLoading}
                  style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none' }}
                />
              </div>
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontWeight: 'bold' }}>Қалпына келтіру коды</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiHash style={{ position: 'absolute', left: '10px', color: 'var(--accent-color)' }} size={18} />
              <input 
                type="text" 
                placeholder="123456" 
                value={resetCode} 
                onChange={(e) => setResetCode(e.target.value)} 
                disabled={isLoading}
                style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none', letterSpacing: '2px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontWeight: 'bold' }}>Жаңа құпия сөз</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiLock style={{ position: 'absolute', left: '10px', color: 'var(--accent-color)' }} size={18} />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                disabled={isLoading}
                style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none' }}
              />
            </div>
          </div>
          
          <button type="submit" className="primary-btn" disabled={isLoading} style={{ marginTop: '1rem', padding: '0.8rem' }}>
            {isLoading ? 'Сақталуда...' : 'Сақтау және кіру'}
          </button>
        </form>
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link to="/login" style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 'bold' }}>
            Логинге қайту
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ResetPassword;