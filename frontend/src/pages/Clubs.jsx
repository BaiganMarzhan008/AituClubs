import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiSearch, FiUsers, FiCheckCircle, FiClock } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [myApps, setMyApps] = useState({});
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const clubsRes = await api.get(`/clubs?search=${search}`);
      setClubs(clubsRes.data);

      if (user && user.role !== 'ADMIN') {
        try {
          const appsRes = await api.get('/applications/user');
          const appsMap = {};
          appsRes.data.forEach(app => {
            appsMap[app.clubId] = app.status;
          });
          setMyApps(appsMap);
        } catch (error) {}
      }
    } catch (error) {
      toast.error('Мәліметтерді жүктеу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async (clubId) => {
    try {
      await api.post('/applications/apply', { clubId });
      toast.success('Өтініш сәтті жіберілді!');
      setMyApps(prev => ({ ...prev, [clubId]: 'PENDING' }));
    } catch (error) {
      toast.error('Сіз бұл клубқа өтініш жіберіп қойғансыз');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div className="page-container" initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}>
      <div className="flex-between mb-2" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '2rem' }}>Клубтар</h2>
        <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
          <FiSearch style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} size={20} />
          <input type="text" placeholder="Іздеу..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '0.9rem 1rem 0.9rem 2.5rem', borderRadius: '25px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-color)', outline: 'none' }} />
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid-list">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="item-card" style={{ padding: 0 }}>
              <div className="skeleton skeleton-img"></div>
              <div className="skeleton skeleton-title"></div>
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
              <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', padding: '1.5rem' }}>
                <div className="skeleton skeleton-btn" style={{ margin: 0, height: '2.2rem', width: '80px' }}></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <motion.div className="grid-list" variants={containerVariants}>
          {clubs.map((club) => (
            <motion.div key={club.id} variants={itemVariants} className="item-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: '160px', background: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {club.photoUrl ? <img src={club.photoUrl} alt={club.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <FiUsers size={40} color="gray" />}
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{club.name}</h3>
                <p style={{ opacity: 0.8, fontSize: '0.95rem', marginBottom: '1.5rem', flex: 1 }}>{club.description}</p>
                <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: 'auto' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', opacity: 0.7 }}>Басшы: {club.leader ? club.leader.name : 'Тағайындалмаған'}</span>
                  
                  {user?.role !== 'ADMIN' && club.leaderId !== user?.id && (
                    myApps[club.id] === 'ACCEPTED' ? (
                      <button onClick={() => navigate(`/club/${club.id}`)} className="secondary-btn" style={{ width: 'auto', padding: '0.5rem 1rem', borderColor: 'var(--success-color)', color: 'var(--success-color)', display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <FiCheckCircle /> Кіру
                      </button>
                    ) : myApps[club.id] === 'PENDING' ? (
                      <button disabled className="secondary-btn" style={{ width: 'auto', padding: '0.5rem 1rem', opacity: 0.6, cursor: 'not-allowed', display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <FiClock /> Күтуде
                      </button>
                    ) : (
                      <button onClick={() => handleApply(club.id)} className="primary-btn" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
                        Қосылу
                      </button>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
};

export default Clubs;