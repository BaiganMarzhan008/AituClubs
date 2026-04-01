import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiMail, FiArrowLeft } from 'react-icons/fi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      return toast.error('Email адресіңізді енгізіңіз');
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      
      if (res.data.isProduction) {
        toast.error('Бұлтты серверде хат жіберу шектелген. Кодты бэкенд логтарынан (Render) қараңыз.', { duration: 5000 });
      } else {
        toast.success(res.data.message || 'Қалпына келтіру коды поштаңызға жіберілді!');
      }
      
      navigate('/reset-password', { state: { email } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Қате шықты, қайта көріңіз');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div className="page-container flex-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '80vh' }}>
      <div className="auth-card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', background: 'var(--card-bg)', borderRadius: '15px', border: '1px solid var(--border-color)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Құпия сөзді ұмыттыңыз ба?</h2>
        <p style={{ textAlign: 'center', opacity: 0.7, marginBottom: '2rem', fontSize: '0.9rem' }}>
          Электрондық поштаңызды жазыңыз, біз сізге қалпына келтіру кодын жібереміз.
        </p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontWeight: 'bold' }}>Email</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiMail style={{ position: 'absolute', left: '10px', color: 'var(--accent-color)' }} size={18} />
              <input 
                type="email" 
                placeholder="student@aitu.edu.kz" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                disabled={isLoading}
                style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none' }}
              />
            </div>
          </div>
          
          <button type="submit" className="primary-btn" disabled={isLoading} style={{ marginTop: '1rem', padding: '0.8rem' }}>
            {isLoading ? 'Жіберілуде...' : 'Код жіберу'}
          </button>
        </form>
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 'bold' }}>
            <FiArrowLeft /> Артқа қайту
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ForgotPassword;