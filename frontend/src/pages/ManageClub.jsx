import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { 
  FiEdit2, FiTrash2, FiCheck, FiX, FiUsers, 
  FiUserMinus, FiPlus, FiImage, FiUpload, FiSend,
  FiSettings
} from 'react-icons/fi';
import { HiOutlineSpeakerphone } from 'react-icons/hi';

const ManageClub = () => {
  const { user } = useContext(AuthContext);
  const fileInputRef = useRef(null);
  
  const [clubs, setClubs] = useState([]);
  const [clubForm, setClubForm] = useState({ name: '', description: '', photoUrl: '' });
  const [editingId, setEditingId] = useState(null);
  
  const [selectedClub, setSelectedClub] = useState(null);
  const [activeTab, setActiveTab] = useState('apps'); 
  const [apps, setApps] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [isAnnSubmitting, setIsAnnSubmitting] = useState(false);

  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('Файл таңдалмады');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: '', message: '', onConfirm: () => {} });

  useEffect(() => {
    fetchClubs();
  }, []);

  const confirmAction = (title, message, action) => {
    setModalConfig({ title, message, onConfirm: action });
    setModalOpen(true);
  };

  const fetchClubs = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/clubs');
      setClubs(res.data || []);
    } catch (error) {
      toast.error('Клубтарды жүктеу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  const openManageModal = async (clubId) => {
    setSelectedClub(clubId);
    setActiveTab('apps');
    fetchApps(clubId);
    fetchAnnouncements(clubId);
  };

  const fetchApps = async (clubId) => {
    try {
      const res = await api.get(`/applications/club/${clubId}`);
      setApps(res.data || []);
    } catch (error) {
      toast.error('Өтініштерді алу мүмкін болмады');
    }
  };

  const fetchAnnouncements = async (clubId) => {
    try {
      const res = await api.get(`/events/club/${clubId}`);
      setAnnouncements(res.data || []);
    } catch (error) {
      console.error('Хабарландырулар табылмады немесе әлі жоқ');
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      return toast.error('Барлық жолақтарды толтырыңыз');
    }
    setIsAnnSubmitting(true);
    try {
      await api.post('/events', {
        clubId: selectedClub,
        title: annTitle,
        description: annContent,
        date: new Date().toISOString()
      });
      toast.success('Хабарландыру сәтті жарияланды!');
      setAnnTitle('');
      setAnnContent('');
      fetchAnnouncements(selectedClub);
    } catch (error) {
      toast.error('Хабарландыру жарияланбады');
    } finally {
      setIsAnnSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = (id) => {
    confirmAction('Растау', 'Бұл хабарландыруды өшіргіңіз келе ме?', async () => {
      try {
        await api.delete(`/events/${id}`);
        toast.success('Өшірілді');
        fetchAnnouncements(selectedClub);
      } catch (error) {
        toast.error('Өшіру кезінде қате шықты');
      }
    });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
    } else {
      setFile(null);
      setFileName('Файл таңдалмады');
    }
  };

  const handleFileUpload = async () => {
    if (!file) return clubForm.photoUrl;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/upload', formData);
      return res.data.url;
    } catch (error) {
      toast.error('Сурет жүктелмеді');
      return '';
    }
  };

  const handleSaveClub = async (e) => {
    e.preventDefault();
    const uploadedPhotoUrl = await handleFileUpload();
    const finalData = { ...clubForm, photoUrl: uploadedPhotoUrl };

    try {
      if (editingId) {
        await api.put(`/clubs/${editingId}`, finalData);
        toast.success('Клуб жаңартылды');
      } else {
        await api.post('/clubs', finalData);
        toast.success('Жаңа клуб құрылды');
      }
      closeForm();
      fetchClubs();
    } catch (error) {
      toast.error('Сақтау кезінде қате шықты');
    }
  };

  const openCreateForm = () => {
    setEditingId(null);
    setClubForm({ name: '', description: '', photoUrl: '' });
    setFile(null);
    setFileName('Файл таңдалмады');
    setIsFormOpen(true);
  };

  const openEditForm = (club) => {
    setEditingId(club.id);
    setClubForm({ name: club.name, description: club.description, photoUrl: club.photoUrl });
    setFile(null);
    setFileName('Файл таңдалмады');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setClubForm({ name: '', description: '', photoUrl: '' });
    setFile(null);
    setFileName('Файл таңдалмады');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleProcessApp = async (applicationId, status) => {
    try {
      await api.put('/applications/process', { applicationId, status });
      toast.success('Статус жаңартылды');
      fetchApps(selectedClub); 
    } catch (error) {
      toast.error('Қате шықты');
    }
  };

  const handleKickMember = (userId) => {
    confirmAction('Растау', 'Бұл адамды клубтан шығарасыз ба?', async () => {
      try {
        await api.post('/applications/kick', { clubId: selectedClub, userId });
        toast.success('Пайдаланушы шығарылды');
        fetchApps(selectedClub); 
      } catch (error) {
        toast.error('Қате шықты');
      }
    });
  };

  const handleDeleteClub = (id) => {
    confirmAction('Клубты өшіру', 'Клубты толық өшіруге сенімдісіз бе? Бұл әрекетті қайтара алмайсыз.', async () => {
      try {
        await api.delete(`/clubs/${id}`);
        toast.success('Өшірілді');
        if (selectedClub === id) setSelectedClub(null);
        fetchClubs();
      } catch (error) {
        toast.error('Қате шықты');
      }
    });
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return 'Күтуде';
      case 'ACCEPTED': return 'Қабылданды';
      case 'REJECTED': return 'Қабылданбады';
      default: return status;
    }
  };

  const getImageUrl = (url) => {
    return url;
  };

  if (isLoading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '300px' }}></div></div>;
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="mb-2">Басқару панелі</h2>

      <div className="grid-list mb-2">
        {clubs.map(club => (
          (user?.role === 'ADMIN' || club.leaderId === user?.id) && (
            <motion.div key={club.id} whileHover={{ y: -3 }} className="item-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-color)' }}>
              <div style={{ height: '150px', background: 'var(--border-color)', position: 'relative' }}>
                {getImageUrl(club.photoUrl) ? (
                  <img src={getImageUrl(club.photoUrl)} alt="club" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="flex-center" style={{ width: '100%', height: '100%', color: 'gray' }}><FiImage size={40} /></div>
                )}
                {user?.role === 'ADMIN' && (
                  <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEditForm(club)} className="icon-btn primary" style={{ padding: '0.6rem' }}><FiEdit2 size={16} /></button>
                    <button onClick={() => handleDeleteClub(club.id)} className="icon-btn danger" style={{ background: 'var(--card-bg)', padding: '0.6rem' }}><FiTrash2 size={16} /></button>
                  </div>
                )}
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>{club.name}</h3>
                <p style={{ opacity: 0.8, fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{club.description.length > 80 ? club.description.substring(0, 80) + '...' : club.description}</p>
                <button onClick={() => openManageModal(club.id)} className="secondary-btn flex-center" style={{ width: '100%', gap: '8px' }}>
                  <FiSettings size={18} /> Басқару (Өтініш / Хабарландыру)
                </button>
              </div>
            </motion.div>
          )
        ))}

        {user?.role === 'ADMIN' && (
          <motion.div 
            whileHover={{ y: -3 }} 
            onClick={openCreateForm} 
            className="item-card flex-center" 
            style={{ border: '2px dashed var(--accent-color)', cursor: 'pointer', background: 'transparent', minHeight: '280px', flexDirection: 'column', gap: '1rem' }}
          >
            <div style={{ background: 'var(--accent-color)', borderRadius: '50%', padding: '1rem', color: 'white', display: 'flex' }}>
              <FiPlus size={32} />
            </div>
            <h3 style={{ color: 'var(--accent-color)' }}>Жаңа клуб қосу</h3>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <div className="modal-overlay">
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="modal-content" style={{ maxWidth: '500px' }}>
              <div className="flex-between mb-2">
                <h3 style={{ margin: 0, color: 'var(--accent-color)' }}>{editingId ? 'Клубты өңдеу' : 'Клуб құру'}</h3>
                <button onClick={closeForm} style={{ background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer' }}><FiX size={24} /></button>
              </div>
              <form onSubmit={handleSaveClub} className="flex-col">
                <label style={{ marginBottom: '5px', fontWeight: 'bold' }}>Атауы</label>
                <input type="text" placeholder="Клубтың атауы" value={clubForm.name} onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none', marginBottom: '1rem' }} />
                
                <label style={{ marginBottom: '5px', fontWeight: 'bold' }}>Сипаттамасы</label>
                <textarea placeholder="Толық ақпарат" rows="4" value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none', resize: 'vertical', marginBottom: '1rem' }} />
                
                <label style={{ marginBottom: '5px', fontWeight: 'bold' }}>Суреті</label>
                
                {editingId && clubForm.photoUrl && (
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.85rem', opacity: 0.7, marginBottom: '0.5rem' }}>Қазіргі логотип:</p>
                    <img src={getImageUrl(clubForm.photoUrl)} alt="Current club" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                  </div>
                )}

                <div className="custom-file-input">
                  <input 
                    type="file" 
                    id="clubPhoto" 
                    ref={fileInputRef}
                    onChange={handleFileChange} 
                    accept="image/*"
                    style={{ display: 'none' }} 
                  />
                  <label htmlFor="clubPhoto" className="secondary-btn flex-center" style={{ gap: '8px', cursor: 'pointer', borderStyle: 'dashed', padding: '0.6rem 1rem' }}>
                    <FiUpload /> Суретті таңдау
                  </label>
                  <span className="file-name">{fileName}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button type="button" onClick={closeForm} className="secondary-btn" style={{ flex: 1 }}>Болдырмау</button>
                  <button type="submit" className="primary-btn" style={{ flex: 1 }}>Сақтау</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedClub && (
          <div className="modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 20 }} 
              className="modal-content" 
              style={{ maxWidth: '700px', width: '90%', maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '1.5rem' }}
            >
              <div className="flex-between mb-2" style={{ position: 'sticky', top: '0', background: 'var(--card-bg)', zIndex: 10, paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{ margin: 0 }}>Клубты басқару</h3>
                <button onClick={() => setSelectedClub(null)} style={{ background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer', opacity: 0.7 }}><FiX size={24} /></button>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <button 
                  onClick={() => setActiveTab('apps')} 
                  className={activeTab === 'apps' ? 'primary-btn' : 'secondary-btn'} 
                  style={{ flex: 1, display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}
                >
                  <FiUsers /> Өтініштер ({apps.length})
                </button>
                <button 
                  onClick={() => setActiveTab('announcements')} 
                  className={activeTab === 'announcements' ? 'primary-btn' : 'secondary-btn'} 
                  style={{ flex: 1, display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}
                >
                  <HiOutlineSpeakerphone size={20} /> Хабарландырулар
                </button>
              </div>

              {activeTab === 'apps' && (
                <div className="grid-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {apps.length === 0 ? <p style={{ opacity: 0.7, textAlign: 'center', marginTop: '1rem' }}>Бұл клубта әзірге ешкім жоқ.</p> : apps.map(app => (
                    <div key={app.id} className="item-card flex-between" style={{ flexDirection: 'row', padding: '1rem 1.5rem', border: '1px solid var(--border-color)' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{app.User?.name}</div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.7, marginBottom: '8px' }}>{app.User?.email}</div>
                        <span className={`status-badge ${app.status.toLowerCase()}`}>{getStatusText(app.status)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {app.status === 'PENDING' && (
                          <>
                            <button onClick={() => handleProcessApp(app.id, 'ACCEPTED')} className="icon-btn success" style={{ background: 'var(--bg-color)', padding: '0.8rem' }}><FiCheck size={20} /></button>
                            <button onClick={() => handleProcessApp(app.id, 'REJECTED')} className="icon-btn danger" style={{ background: 'var(--bg-color)', padding: '0.8rem' }}><FiX size={20} /></button>
                          </>
                        )}
                        {app.status === 'ACCEPTED' && (
                           <button onClick={() => handleKickMember(app.userId)} className="icon-btn danger" style={{ background: 'var(--bg-color)', padding: '0.8rem' }} title="Шығарып жіберу">
                             <FiUserMinus size={20} />
                           </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'announcements' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ padding: '1.5rem', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <h4 style={{ margin: '0 0 1rem 0' }}>Жаңасын жариялау</h4>
                    <form onSubmit={handlePostAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <input 
                        type="text" 
                        value={annTitle} 
                        onChange={(e) => setAnnTitle(e.target.value)} 
                        placeholder="Тақырыбы (Мысалы: Жиналыс)" 
                        style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-color)', outline: 'none' }}
                      />
                      <textarea 
                        value={annContent} 
                        onChange={(e) => setAnnContent(e.target.value)} 
                        placeholder="Толық ақпаратты жазыңыз..." 
                        rows="3"
                        style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-color)', outline: 'none', resize: 'vertical' }}
                      ></textarea>
                      <button type="submit" className="primary-btn" disabled={isAnnSubmitting} style={{ alignSelf: 'flex-end', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {isAnnSubmitting ? 'Жүктелуде...' : <><FiSend /> Жариялау</>}
                      </button>
                    </form>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {announcements.length === 0 ? (
                      <p style={{ opacity: 0.7, textAlign: 'center' }}>Хабарландырулар әлі жарияланбаған.</p>
                    ) : (
                      announcements.map(ann => (
                        <div key={ann.id} style={{ position: 'relative', padding: '1rem 1.5rem', background: 'var(--bg-color)', borderRadius: '12px', borderLeft: '4px solid var(--accent-color)' }}>
                          <button 
                            onClick={() => handleDeleteAnnouncement(ann.id)} 
                            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', color: 'var(--danger-color)', border: 'none', cursor: 'pointer' }}
                          >
                            <FiTrash2 size={18} />
                          </button>
                          <h4 style={{ margin: '0 0 0.5rem 0', paddingRight: '2rem' }}>{ann.title}</h4>
                          <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>{ann.description}</p>
                          <small style={{ color: 'var(--accent-color)' }}>{new Date(ann.date).toLocaleDateString('kk-KZ')}</small>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onConfirm={modalConfig.onConfirm} 
        title={modalConfig.title} 
        message={modalConfig.message} 
      />
    </motion.div>
  );
};

export default ManageClub;