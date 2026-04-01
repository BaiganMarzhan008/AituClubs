import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiClock, FiCheckCircle, FiXCircle, FiTrash2, FiBriefcase } from 'react-icons/fi';

const UserApplications = () => {
  const [apps, setApps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/applications/my-applications');
      setApps(res.data);
    } catch (error) {
      toast.error('Қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Өтініш қайтарылды');
      fetchApplications();
    } catch (error) {
      toast.error('Қате шықты');
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'PENDING': return { text: 'Күтуде', icon: <FiClock size={16} />, class: 'pending' };
      case 'ACCEPTED': return { text: 'Қабылданды', icon: <FiCheckCircle size={16} />, class: 'accepted' };
      case 'REJECTED': return { text: 'Қабылданбады', icon: <FiXCircle size={16} />, class: 'rejected' };
      default: return { text: status, icon: null, class: '' };
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <h2>Менің өтініштерім</h2>
        <div className="grid-list mt-2">
          {[1, 2, 3].map(n => <div key={n} className="skeleton" style={{ height: '120px' }}></div>)}
        </div>
      </div>
    );
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2>Менің өтініштерім</h2>
      {apps.length === 0 ? (
        <p style={{ marginTop: '1rem', opacity: 0.7 }}>Сіз әлі ешқандай клубқа өтініш тастаған жоқсыз.</p>
      ) : (
        <div className="grid-list mt-2">
          {apps.map(app => {
            const statusInfo = getStatusInfo(app.status);
            return (
              <motion.div key={app.id} initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="item-card">
                <div className="flex-center" style={{ gap: '8px', fontWeight: 'bold', justifyContent: 'flex-start' }}>
                  <FiBriefcase size={20} color="var(--accent-color)" />
                  <h3 style={{ margin: 0 }}>{app.Club?.name}</h3>
                </div>
                
                <div className="flex-between mt-2" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                  <div className={`status-badge ${statusInfo.class}`}>
                    {statusInfo.icon} {statusInfo.text}
                  </div>

                  {app.status === 'PENDING' && (
                    <button onClick={() => handleCancel(app.id)} className="icon-btn danger">
                      <FiTrash2 size={20} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default UserApplications;