import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== confirmPassword) {
      toast.error('Құпия сөздер сәйкес келмейді!');
      return;
    }
    try {
      await api.post('/auth/register', formData);
      toast.success('Тіркелу сәтті аяқталды! Енді жүйеге кіріңіз.');
      navigate('/login');
    } catch (error) {
      toast.error('Тіркелу кезінде қате шықты немесе мұндай email бар');
    }
  };

  return (
    <div className="auth-container">
      <motion.form 
        onSubmit={handleSubmit} 
        className="auth-form"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2>Жаңа аккаунт ашу</h2>
        <input type="text" placeholder="Толық аты-жөніңіз" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
        <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
        
        <div style={{ position: 'relative' }}>
          <input 
            type={showPassword ? "text" : "password"} 
            placeholder="Құпия сөз" 
            value={formData.password} 
            onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
            required 
            style={{ paddingRight: '2.5rem' }}
          />
          <button 
            type="button" 
            onClick={() => setShowPassword(!showPassword)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-color)', opacity: 0.6, cursor: 'pointer', display: 'flex' }}
          >
            {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <input 
            type={showConfirmPassword ? "text" : "password"} 
            placeholder="Құпия сөзді қайталаңыз" 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
            required 
            style={{ paddingRight: '2.5rem' }}
          />
          <button 
            type="button" 
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-color)', opacity: 0.6, cursor: 'pointer', display: 'flex' }}
          >
            {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
        </div>

        <button type="submit" className="primary-btn">Тіркелу</button>
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
          Аккаунтыңыз бар ма? <Link to="/login" style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Кіру</Link>
        </p>
      </motion.form>
    </div>
  );
};

export default Register;