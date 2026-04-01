import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Қош келдіңіз!');
      navigate('/clubs');
    } catch (error) {
      toast.error('Электрондық пошта немесе құпия сөз қате');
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
        <h2>Жүйеге кіру</h2>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        
        <div style={{ position: 'relative' }}>
          <input 
            type={showPassword ? "text" : "password"} 
            placeholder="Құпия сөз" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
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

        <button type="submit" className="primary-btn">Кіру</button>
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
          <Link to="/forgot-password" style={{ color: 'var(--text-color)', opacity: 0.8, display: 'block', marginBottom: '10px' }}>Құпия сөзді ұмыттыңыз ба?</Link>
          Аккаунтыңыз жоқ па? <Link to="/register" style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Тіркелу</Link>
        </p>
      </motion.form>
    </div>
  );
};

export default Login;