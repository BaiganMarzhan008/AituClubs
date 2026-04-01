import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { FiCalendar, FiMapPin, FiBriefcase } from 'react-icons/fi';

const Announcements = () => {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const appsRes = await api.get('/applications/my-applications');
      const myClubIds = appsRes.data
        .filter(app => app.status === 'ACCEPTED')
        .map(app => app.clubId);

      if (myClubIds.length === 0) {
        setEvents([]);
        setIsLoading(false);
        return;
      }

      const eventsPromises = myClubIds.map(id => api.get(`/events/club/${id}`));
      const eventsResponses = await Promise.all(eventsPromises);
      
      let allEvents = [];
      eventsResponses.forEach(res => {
        allEvents = [...allEvents, ...res.data];
      });

      allEvents.sort((a, b) => new Date(b.date) - new Date(a.date));
      setEvents(allEvents);
    } catch (error) {
      toast.error('Хабарландыруларды жүктеу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '300px' }}></div></div>;
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="mb-2">Хабарландырулар және Іс-шаралар</h2>
      
      {events.length === 0 ? (
        <p style={{ opacity: 0.7 }}>Әзірге ешқандай жаңа хабарландыру жоқ.</p>
      ) : (
        <div className="grid-list">
          {events.map(event => (
            <motion.div key={event.id} whileHover={{ y: -3 }} className="event-card">
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{event.title}</h3>
              <p style={{ opacity: 0.8, marginBottom: '1rem' }}>{event.description}</p>
              
              <div className="flex-center mt-1" style={{ justifyContent: 'flex-start', gap: '1.5rem', opacity: 0.8, fontSize: '0.9rem', flexWrap: 'wrap' }}>
                <span className="flex-center" style={{ gap: '5px' }}><FiCalendar /> {new Date(event.date).toLocaleString()}</span>
                <span className="flex-center" style={{ gap: '5px' }}><FiMapPin /> {event.location || 'Онлайн'}</span>
                {event.Club && <span className="flex-center" style={{ gap: '5px', color: 'var(--accent-color)', fontWeight: 'bold' }}><FiBriefcase /> {event.Club.name}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Announcements;