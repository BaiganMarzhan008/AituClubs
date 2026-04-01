import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <motion.div 
      className="not-found-container"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <h1>404</h1>
      <h2 style={{ marginBottom: '1rem' }}>Бет табылмады</h2>
      <p style={{ opacity: 0.7, marginBottom: '2rem' }}>Сіз іздеген парақша өшірілген немесе сілтеме қате көрсетілген.</p>
      <Link to="/" className="primary-btn" style={{ width: 'auto' }}>
        Басты бетке қайту
      </Link>
    </motion.div>
  );
};

export default NotFound;