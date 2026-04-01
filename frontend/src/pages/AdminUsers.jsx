import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import ConfirmModal from '../components/ConfirmModal';
import { FiSettings, FiShield, FiTrash2, FiX } from 'react-icons/fi';

const AdminUsers = () => {
  const [allUsers, setAllUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedClubId, setSelectedClubId] = useState('');
  const [displayedUsers, setDisplayedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [managingUser, setManagingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAssignClubId, setModalAssignClubId] = useState('');

  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedClubId === 'ALL') {
      setDisplayedUsers(allUsers);
    } else if (selectedClubId !== '') {
      fetchClubMembers(selectedClubId);
    } else {
      setDisplayedUsers([]);
    }
  }, [selectedClubId, allUsers]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, clubsRes] = await Promise.all([
        api.get('/users'),
        api.get('/clubs')
      ]);
      setAllUsers(usersRes.data);
      setClubs(clubsRes.data);
    } catch (error) {
      toast.error('Мәліметтерді алу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClubMembers = async (clubId) => {
    try {
      const res = await api.get(`/applications/club/${clubId}`);
      const acceptedApps = res.data.filter(app => app.status === 'ACCEPTED');
      const memberIds = acceptedApps.map(app => app.userId);
      
      const club = clubs.find(c => c.id === parseInt(clubId));
      if (club && club.leaderId) {
        memberIds.push(club.leaderId);
      }

      const filtered = allUsers.filter(u => memberIds.includes(u.id));
      setDisplayedUsers(filtered);
    } catch (error) {
      toast.error('Клуб мүшелерін алу қатесі');
    }
  };

  const getRoleText = (role) => {
    switch (role) {
      case 'ADMIN': return 'Админ';
      case 'LEADER': return 'Лидер';
      case 'USER': return 'Пайдаланушы';
      default: return role;
    }
  };

  const openManageModal = (user) => {
    setManagingUser(user);
    setModalAssignClubId(selectedClubId !== 'ALL' ? selectedClubId : '');
    setIsModalOpen(true);
  };

  const closeManageModal = () => {
    setIsModalOpen(false);
    setManagingUser(null);
    setModalAssignClubId('');
  };

  const handleAssignLeader = async (clubIdToAssign) => {
    if (!clubIdToAssign) {
      toast.error('Клубты таңдаңыз');
      return;
    }
    try {
      await api.post('/clubs/assign-leader', { userId: managingUser.id, clubId: clubIdToAssign });
      toast.success('Пайдаланушы Лидер етіп тағайындалды');
      closeManageModal();
      fetchData();
    } catch (error) {
      toast.error('Тағайындау кезінде қате шықты');
    }
  };

  const confirmDeleteUser = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Пайдаланушыны өшіру',
      message: `${managingUser.name} жүйеден толық өшіріледі. Жалғастырамыз ба?`,
      onConfirm: async () => {
        try {
          await api.delete(`/users/${managingUser.id}`);
          toast.success('Пайдаланушы өшірілді');
          closeManageModal();
          fetchData();
        } catch (error) {
          toast.error('Өшіру кезінде қате шықты');
        }
      }
    });
  };

  if (isLoading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '200px' }}></div></div>;
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="mb-2">Пайдаланушыларды басқару </h2>
      
      <div className="form-card mb-2" style={{ padding: '1.5rem' }}>
        <label style={{ margin: 0, marginBottom: '0.8rem', display: 'block' }}>Клубты таңдаңыз:</label>
        <select 
          value={selectedClubId} 
          onChange={(e) => setSelectedClubId(e.target.value)} 
          style={{ width: '100%', padding: '0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none', fontSize: '1rem' }}
        >
          <option value="" disabled>Тізімнен таңдаңыз...</option>
          <option value="ALL">Барлық пайдаланушылар (Жалпы тізім)</option>
          {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {selectedClubId === '' ? (
        <div className="item-card flex-center" style={{ minHeight: '200px', opacity: 0.7 }}>
          <p>Басқаруды бастау үшін жоғарыдан клубты таңдаңыз.</p>
        </div>
      ) : (
        <div className="grid-list">
          {displayedUsers.length === 0 ? (
            <p style={{ opacity: 0.7, gridColumn: '1 / -1' }}>Бұл тізімде пайдаланушылар жоқ.</p>
          ) : (
            displayedUsers.map(user => (
              <motion.div key={user.id} whileHover={{ y: -3 }} className="item-card flex-between" style={{ flexDirection: 'row' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>{user.name}</h3>
                  <p style={{ opacity: 0.7, fontSize: '0.9rem', marginBottom: '8px' }}>{user.email}</p>
                  <span className={`status-badge`} style={{ background: 'var(--accent-color)', color: 'white' }}>{getRoleText(user.role)}</span>
                </div>
                {user.role !== 'ADMIN' && (
                  <button onClick={() => openManageModal(user)} className="icon-btn primary" style={{ background: 'black', padding: '0.8rem', color: 'var(--text-color)' }}>
                    <FiSettings size={20} />
                  </button>
                )}
              </motion.div>
            ))
          )}
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && managingUser && (
          <div className="modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 20 }} 
              className="modal-content"
            >
              <div className="flex-between mb-2">
                <h3 style={{ margin: 0, color: 'var(--accent-color)' }}>Пайдаланушыны басқару</h3>
                <button onClick={closeManageModal} style={{ background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer' }}><FiX size={24} /></button>
              </div>
              
              <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>{managingUser.name}</p>
                <p style={{ margin: '0 0 5px 0', opacity: 0.8, fontSize: '0.9rem' }}>{managingUser.email}</p>
                <p style={{ margin: 0, color: 'var(--accent-color)', fontWeight: 'bold' }}>Ағымдағы рөлі: {getRoleText(managingUser.role)}</p>
              </div>

              {selectedClubId !== 'ALL' && selectedClubId !== '' ? (
                <button onClick={() => handleAssignLeader(selectedClubId)} className="primary-btn flex-center" style={{ width: '100%', marginBottom: '1rem', gap: '8px' }}>
                  <FiShield size={18} /> Осы клубтың Лидері ету
                </button>
              ) : (
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.9rem' }}>Лидер етіп тағайындау:</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select 
                      value={modalAssignClubId} 
                      onChange={(e) => setModalAssignClubId(e.target.value)} 
                      style={{ flex: 1, padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', outline: 'none' }}
                    >
                      <option value="">Клубты таңдаңыз...</option>
                      {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <button onClick={() => handleAssignLeader(modalAssignClubId)} className="primary-btn flex-center" style={{ width: 'auto', padding: '0 1rem' }}>
                      <FiShield size={18} />
                    </button>
                  </div>
                </div>
              )}

              <button onClick={confirmDeleteUser} className="danger-btn flex-center" style={{ width: '100%', gap: '8px', background: 'transparent', color: 'var(--danger-color)', border: '1px solid var(--danger-color)' }}>
                <FiTrash2 size={18} /> Жүйеден толық өшіру
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={confirmModal.isOpen} 
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })} 
        onConfirm={confirmModal.onConfirm} 
        title={confirmModal.title} 
        message={confirmModal.message} 
      />
    </motion.div>
  );
};

export default AdminUsers;