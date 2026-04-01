import React, { useState, useContext, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import ConfirmModal from '../components/ConfirmModal';
import { FiSave, FiTrash2, FiCamera, FiLock, FiUser } from 'react-icons/fi';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const [profileData, setProfileData] = useState({ name: '', email: '', bio: '', avatarUrl: '' });
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        avatarUrl: user.avatarUrl || ''
      });
      setPreviewUrl(user.avatarUrl || '');
    }
  }, [user]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      let uploadedUrl = profileData.avatarUrl;
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await api.post('/upload', formData);
        uploadedUrl = uploadRes.data.url;
      }

      await api.put('/users/profile', { ...profileData, avatarUrl: uploadedUrl });
      toast.success('Профиль жаңартылды!');
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Қате шықты');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Жаңа құпия сөздер сәйкес келмейді!');
      return;
    }
    try {
      await api.put('/users/change-password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Құпия сөз сәтті өзгертілді!');
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Қате шықты. Ескі құпия сөзді тексеріңіз.');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete('/users/profile');
      toast.success('Аккаунт өшірілді');
      logout();
    } catch (error) {
      toast.error('Қате шықты');
    }
  };

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="mb-2">Жеке профиль</h2>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        <div className="form-card" style={{ flex: '1 1 400px', margin: 0 }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Негізгі ақпарат</h3>
          <form onSubmit={handleProfileUpdate} className="flex-col">
            
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                <div 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--accent-color)' }}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <FiUser size={50} color="gray" />
                  )}
                </div>
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current.click()}
                  style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}
                >
                  <FiCamera size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                />
              </div>
            </div>

            <label>Аты-жөні</label>
            <input type="text" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} required style={{ marginBottom: '1rem' }} />
            
            <label>Email (Пошта)</label>
            <input type="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} required style={{ marginBottom: '1rem' }} />
            
            <label>Мен туралы (Био)</label>
            <textarea 
              value={profileData.bio} 
              onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })} 
              placeholder="Өзіңіз туралы қысқаша ақпарат..."
              rows="4"
              style={{ padding: '0.9rem 1.2rem', borderRadius: '10px', border: '1.5px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none', resize: 'vertical' }} 
            />
            
            <button type="submit" className="primary-btn flex-center" style={{ marginTop: '1.5rem', width: '100%', gap: '8px' }}>
              <FiSave size={18} /> Сақтау
            </button>
          </form>
        </div>

        <div style={{ flex: '1 1 350px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="form-card" style={{ margin: 0 }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiLock /> Құпия сөзді өзгерту
            </h3>
            <form onSubmit={handlePasswordChange} className="flex-col">
              <label>Ескі құпия сөз</label>
              <input type="password" value={passwordData.oldPassword} onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })} required style={{ marginBottom: '1rem' }} />
              
              <label>Жаңа құпия сөз</label>
              <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} required style={{ marginBottom: '1rem' }} />
              
              <label>Жаңа құпия сөзді қайталаңыз</label>
              <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required />
              
              <button type="submit" className="secondary-btn flex-center" style={{ marginTop: '1.5rem', width: '100%', gap: '8px' }}>
                Құпия сөзді жаңарту
              </button>
            </form>
          </div>

          <div className="form-card" style={{ margin: 0, border: '1px solid var(--danger-color)', background: 'rgba(239, 68, 68, 0.05)' }}>
            <h3 style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>Қауіпті аймақ</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '1.5rem' }}>
              Аккаунтты өшірсеңіз, барлық деректеріңіз, өтініштеріңіз және хабарламаларыңыз толықтай жойылады. Бұл әрекетті қайтара алмайсыз.
            </p>
            <button type="button" onClick={() => setModalOpen(true)} className="danger-btn flex-center" style={{ width: '100%', gap: '8px' }}>
              <FiTrash2 size={18} /> Аккаунтты өшіру
            </button>
          </div>

        </div>

      </div>

      <ConfirmModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onConfirm={handleDelete} 
        title="Аккаунтты өшіру" 
        message="Аккаунтыңызды толығымен өшіргіңіз келе ме? Бұл әрекетті қайтара алмайсыз." 
      />
    </motion.div>
  );
};

export default Profile;