import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, ThemeContext } from './context/ThemeContext';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Clubs from './pages/Clubs';
import Profile from './pages/Profile';
import UserApplications from './pages/UserApplications';
import ManageClub from './pages/ManageClub';
import AdminUsers from './pages/AdminUsers';
import ClubView from './pages/ClubView';
import { FiX } from 'react-icons/fi';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/AdminDashboard';
import Announcements from './pages/Announcements';
import Chat from './pages/Chat';
import './App.css';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = React.useContext(AuthContext);
  
  if (loading) return <div className="loader"></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/clubs" replace />;
  
  return children;
};

const PWAInstallBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    });
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => {
        setDeferredPrompt(null);
        setIsVisible(false);
      });
    }
  };

  if (!isVisible) return null;

  return (
    <div className="pwa-install-banner">
      <span>Aitu Clubs қосымшасын телефонға орнату?</span>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={handleInstallClick}>Орнату</button>
        <button onClick={() => setIsVisible(false)} style={{ background: 'transparent', color: 'white', padding: '0.5rem' }}>
          <FiX size={20} />
        </button>
      </div>
    </div>
  );
};

const AppContent = () => {
  const { isDark } = React.useContext(ThemeContext);

  return (
    <div className={`app-wrapper ${isDark ? 'dark-mode' : 'light-mode'}`}>
      <Toaster 
        position="top-center" 
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--card-bg)',
            color: 'var(--text-color)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
          },
          success: { iconTheme: { primary: 'var(--success-color)', secondary: 'white' } },
          error: { iconTheme: { primary: 'var(--danger-color)', secondary: 'white' } },
        }} 
      />
      <Router>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/clubs" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            <Route path="/clubs" element={<ProtectedRoute><Clubs /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/applications" element={<ProtectedRoute><UserApplications /></ProtectedRoute>} />
            <Route path="/club/:id" element={<ProtectedRoute><ClubView /></ProtectedRoute>} />
            <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            
            <Route path="/manage" element={<ProtectedRoute roles={['ADMIN', 'LEADER']}><ManageClub /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <PWAInstallBanner />
      </Router>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;