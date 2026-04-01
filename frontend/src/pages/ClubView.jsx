import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { FiSend, FiCalendar, FiMapPin, FiTrash2, FiEdit2, FiX, FiCheck } from 'react-icons/fi';

const ClubView = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('chat');
  const [club, setClub] = useState(null);
  const [messages, setMessages] = useState([]);
  const [events, setEvents] = useState([]);
  
  const [newMessage, setNewMessage] = useState('');
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editMessageContent, setEditMessageContent] = useState('');

  const [eventForm, setEventForm] = useState({ title: '', description: '', date: '', location: '' });
  const [editingEventId, setEditingEventId] = useState(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchInitialData();
    const interval = setInterval(fetchMessagesSilent, 3000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const clubRes = await api.get(`/clubs/${id}`);
      setClub(clubRes.data);
      await Promise.all([fetchMessagesSilent(), fetchEvents()]);
    } catch (error) {
      toast.error('Мәліметтерді алу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessagesSilent = async () => {
    try {
      const res = await api.get(`/messages/club/${id}`);
      setMessages(res.data);
    } catch (error) {}
  };

  const fetchEvents = async () => {
    try {
      const res = await api.get(`/events/club/${id}`);
      setEvents(res.data);
    } catch (error) {}
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await api.post('/messages', { clubId: id, content: newMessage });
      setNewMessage('');
      fetchMessagesSilent();
    } catch (error) {
      toast.error('Хабарлама жіберу мүмкін емес');
    }
  };

  const handleUpdateMessage = async (msgId) => {
    if (!editMessageContent.trim()) return;
    try {
      await api.put(`/messages/${msgId}`, { content: editMessageContent });
      setEditingMessageId(null);
      setEditMessageContent('');
      fetchMessagesSilent();
    } catch (error) {
      toast.error('Өзгерту мүмкін емес');
    }
  };

  const confirmDeleteMessage = (id) => {
    setItemToDelete({ type: 'message', id });
    setModalOpen(true);
  };

  const confirmDeleteEvent = (id) => {
    setItemToDelete({ type: 'event', id });
    setModalOpen(true);
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'message') {
        await api.delete(`/messages/${itemToDelete.id}`);
        fetchMessagesSilent();
      } else if (itemToDelete.type === 'event') {
        await api.delete(`/events/${itemToDelete.id}`);
        fetchEvents();
        toast.success('Іс-шара өшірілді');
      }
    } catch (error) {
      toast.error('Өшіру кезінде қате шықты');
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      if (editingEventId) {
        await api.put(`/events/${editingEventId}`, eventForm);
        toast.success('Іс-шара жаңартылды');
      } else {
        await api.post('/events', { ...eventForm, clubId: id });
        toast.success('Іс-шара сәтті жарияланды');
      }
      setEventForm({ title: '', description: '', date: '', location: '' });
      setEditingEventId(null);
      fetchEvents();
    } catch (error) {
      toast.error('Қате шықты');
    }
  };

  const startEditEvent = (event) => {
    const formattedDate = new Date(event.date);
    formattedDate.setMinutes(formattedDate.getMinutes() - formattedDate.getTimezoneOffset());
    setEventForm({
      title: event.title,
      description: event.description,
      date: formattedDate.toISOString().slice(0, 16),
      location: event.location
    });
    setEditingEventId(event.id);
    setActiveTab('events');
  };

  const formatTime = (dateString) => {
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString([], options);
  };

  if (isLoading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '400px', width: '100%' }}></div></div>;
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {club && (
        <div className="item-card mb-2" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', flexDirection: 'row' }}>
          {club.photoUrl ? (
            <img src={club.photoUrl} alt={club.name} style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'var(--border-color)' }}></div>
          )}
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: 'var(--accent-color)' }}>{club.name}</h2>
            <p style={{ opacity: 0.8 }}>{club.description}</p>
          </div>
        </div>
      )}

      <div className="tabs">
        <div className={`tab ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>Чат</div>
        <div className={`tab ${activeTab === 'events' ? 'active' : ''}`} onClick={() => setActiveTab('events')}>Іс-шаралар</div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'chat' && (
          <motion.div key="chat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="chat-container">
            <div className="chat-messages">
              {messages.map(msg => {
                const isOwn = msg.senderId === user.id;
                return (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} key={msg.id} className={`chat-msg-wrapper ${isOwn ? 'own' : ''}`}>
                    {!isOwn && (
                      <div className="chat-avatar">
                        {msg.sender?.name ? msg.sender.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    <div className={`msg-bubble ${isOwn ? 'own' : 'other'}`} style={{ position: 'relative' }}>
                      {!isOwn && <div className="msg-sender">{msg.sender?.name}</div>}
                      
                      {editingMessageId === msg.id ? (
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input type="text" value={editMessageContent} onChange={e => setEditMessageContent(e.target.value)} style={{ padding: '0.4rem', borderRadius: '4px', border: 'none', outline: 'none', color: 'black' }} />
                          <button onClick={() => handleUpdateMessage(msg.id)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><FiCheck size={18} /></button>
                          <button onClick={() => setEditingMessageId(null)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><FiX size={18} /></button>
                        </div>
                      ) : (
                        <div style={{ paddingRight: (isOwn || user.role === 'ADMIN') ? '40px' : '0' }}>{msg.content}</div>
                      )}

                      {!editingMessageId && (isOwn || user.role === 'ADMIN') && (
                        <div style={{ position: 'absolute', right: '5px', top: '5px', display: 'flex', gap: '5px' }}>
                          {isOwn && (
                            <button onClick={() => { setEditingMessageId(msg.id); setEditMessageContent(msg.content); }} style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.6, cursor: 'pointer' }}><FiEdit2 size={14} /></button>
                          )}
                          <button onClick={() => confirmDeleteMessage(msg.id)} style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.6, cursor: 'pointer' }}><FiTrash2 size={14} /></button>
                        </div>
                      )}
                      <div className="msg-time">{formatTime(msg.createdAt)}</div>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="chat-input">
              <input type="text" placeholder="Хабарлама жазу..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
              <button type="submit" className="icon-btn primary" style={{ background: 'var(--accent-color)', color: 'white', borderRadius: '50%', padding: '0.8rem' }}><FiSend size={20} /></button>
            </form>
          </motion.div>
        )}

        {activeTab === 'events' && (
          <motion.div key="events" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {(user.role === 'ADMIN' || user.role === 'LEADER') && (
              <form onSubmit={handleSaveEvent} className="form-card mb-2">
                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-color)' }}>{editingEventId ? 'Іс-шараны өңдеу' : 'Жаңа іс-шара қосу'}</h3>
                <input type="text" placeholder="Атауы" required value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} />
                <textarea placeholder="Сипаттама" value={eventForm.description} onChange={e => setEventForm({...eventForm, description: e.target.value})} />
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <input type="datetime-local" required value={eventForm.date} onChange={e => setEventForm({...eventForm, date: e.target.value})} style={{ flex: 1 }} />
                  <input type="text" placeholder="Өтетін орны" value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} style={{ flex: 1 }} />
                </div>
                <button type="submit" className="primary-btn mt-1">{editingEventId ? 'Өзгерістерді сақтау' : 'Жариялау'}</button>
                {editingEventId && (
                  <button type="button" onClick={() => { setEditingEventId(null); setEventForm({ title: '', description: '', date: '', location: '' }); }} className="secondary-btn mt-1" style={{ width: '100%' }}>Болдырмау</button>
                )}
              </form>
            )}

            <div className="grid-list">
              {events.length === 0 ? <p>Іс-шаралар әзірге жоқ.</p> : events.map(event => (
                <div key={event.id} className="event-card">
                  <div className="flex-between">
                    <h3 style={{ margin: '0 0 10px 0' }}>{event.title}</h3>
                    {(user.role === 'ADMIN' || user.role === 'LEADER') && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => startEditEvent(event)} className="icon-btn primary"><FiEdit2 size={16} /></button>
                        <button onClick={() => confirmDeleteEvent(event.id)} className="icon-btn danger" style={{ background: 'var(--bg-color)' }}><FiTrash2 size={16} /></button>
                      </div>
                    )}
                  </div>
                  <p style={{ opacity: 0.8 }}>{event.description}</p>
                  <div className="flex-center mt-1" style={{ justifyContent: 'flex-start', gap: '1.5rem', opacity: 0.8, fontSize: '0.9rem' }}>
                    <span className="flex-center" style={{ gap: '5px' }}><FiCalendar /> {new Date(event.date).toLocaleString()}</span>
                    <span className="flex-center" style={{ gap: '5px' }}><FiMapPin /> {event.location || 'Онлайн'}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onConfirm={executeDelete} 
        title="Растау" 
        message="Бұл әрекетті қайтара алмайсыз. Өшіруді жалғастырамыз ба?" 
      />
    </motion.div>
  );
};

export default ClubView;