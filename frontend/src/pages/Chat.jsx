import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { FiSend, FiCpu, FiMessageCircle } from 'react-icons/fi';

const Chat = () => {
  const { user } = useContext(AuthContext);
  const [myClubs, setMyClubs] = useState([]);
  const [selectedClub, setSelectedClub] = useState(null);
  const [activeTab, setActiveTab] = useState('group'); 
  const [messages, setMessages] = useState([]);
  const [aiMessages, setAiMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMyClubs();
  }, []);

  useEffect(() => {
    if (selectedClub && activeTab === 'group') {
      fetchMessages();
      const interval = setInterval(fetchMessagesSilent, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedClub, activeTab]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiMessages]);

  const fetchMyClubs = async () => {
    try {
      const appsRes = await api.get('/applications/my-applications');
      const acceptedClubIds = appsRes.data.filter(a => a.status === 'ACCEPTED').map(a => a.clubId);
      
      const clubsRes = await api.get('/clubs');
      const filteredClubs = clubsRes.data.filter(c => acceptedClubIds.includes(c.id) || c.leaderId === user.id);
      
      setMyClubs(filteredClubs);
      if (filteredClubs.length > 0) {
        setSelectedClub(filteredClubs[0]);
      }
    } catch (error) {
      toast.error('Клубтарды жүктеу қатесі');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedClub) return;
    try {
      const res = await api.get(`/messages/club/${selectedClub.id}`);
      setMessages(res.data);
    } catch (error) {}
  };

  const fetchMessagesSilent = async () => {
    if (!selectedClub) return;
    try {
      const res = await api.get(`/messages/club/${selectedClub.id}`);
      setMessages(res.data);
    } catch (error) {}
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedClub) return;

    if (activeTab === 'group') {
      try {
        await api.post('/messages', { clubId: selectedClub.id, content: newMessage });
        setNewMessage('');
        fetchMessagesSilent();
      } catch (error) {
        toast.error('Хабарлама жіберілмеді');
      }
    } else {
      const messageText = newMessage;
      const userMsg = { id: Date.now(), content: messageText, isOwn: true };
      setAiMessages(prev => [...prev, userMsg]);
      setNewMessage('');
      
      try {
        const res = await api.post('/ai/ask', { clubId: selectedClub.id, content: messageText });
        const aiMsg = { id: Date.now() + 1, content: res.data.answer, isOwn: false, isAi: true };
        setAiMessages(prev => [...prev, aiMsg]);
      } catch (error) {
        toast.error('Жасанды интеллектпен байланыс үзілді');
        const errorMsg = { id: Date.now() + 1, content: "Кешіріңіз, қате шықты. Қайта көріңіз.", isOwn: false, isAi: true };
        setAiMessages(prev => [...prev, errorMsg]);
      }
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return <div className="page-container"><div className="skeleton" style={{ height: '400px' }}></div></div>;
  }

  return (
    <motion.div className="page-container chat-page-wrapper" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      
      <div className="chat-sidebar-card">
        <h3 className="sidebar-title">Менің клубтарым</h3>
        <div className="chat-clubs-list">
          {myClubs.length === 0 ? (
            <p style={{ opacity: 0.7, fontSize: '0.9rem', padding: '1rem' }}>Сіз ешбір клубқа қосылмағансыз.</p>
          ) : (
            myClubs.map(club => (
              <div 
                key={club.id} 
                onClick={() => { setSelectedClub(club); setAiMessages([]); }} 
                className={`chat-club-item ${selectedClub?.id === club.id ? 'active' : ''}`}
              >
                {club.name}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="chat-main-card">
        {selectedClub ? (
          <>
            <div className="chat-tabs">
              <div onClick={() => setActiveTab('group')} className={`chat-tab ${activeTab === 'group' ? 'active' : ''}`}>
                <FiMessageCircle /> <span>Жалпы чат</span>
              </div>
              <div onClick={() => setActiveTab('ai')} className={`chat-tab ${activeTab === 'ai' ? 'active' : ''}`}>
                <FiCpu /> <span>AI көмекші</span>
              </div>
            </div>

            <div className="chat-messages-container">
              {(activeTab === 'group' ? messages : aiMessages).map(msg => {
                const isOwn = msg.isOwn || msg.senderId === user.id;
                return (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={msg.id} className={`chat-msg-wrapper ${isOwn ? 'own' : ''}`}>
                    {!isOwn && (
                      <div className="chat-avatar" style={{ background: msg.isAi ? '#6366f1' : 'var(--accent-color)' }}>
                        {msg.isAi ? <FiCpu /> : (msg.sender?.name?.charAt(0).toUpperCase() || 'U')}
                      </div>
                    )}
                    <div className={`msg-bubble ${isOwn ? 'own' : 'other'}`} style={!isOwn && msg.isAi ? { border: '1px solid #6366f1' } : {}}>
                      {!isOwn && <div className="msg-sender" style={msg.isAi ? { color: '#6366f1' } : {}}>{msg.isAi ? 'AI Көмекші' : msg.sender?.name}</div>}
                      <div>{msg.content}</div>
                      {msg.createdAt && <div className="msg-time">{formatTime(msg.createdAt)}</div>}
                    </div>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="chat-input-area">
              <input 
                type="text" 
                placeholder={activeTab === 'group' ? "Хабарлама жазу..." : "Клуб туралы сұрақ қою..."} 
                value={newMessage} 
                onChange={(e) => setNewMessage(e.target.value)} 
              />
              <button type="submit" className="icon-btn primary">
                <FiSend size={25} />
              </button>
            </form>
          </>
        ) : (
          <div className="chat-empty-state">
            <FiMessageCircle size={50} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p>Чатты бастау үшін клубты таңдаңыз</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Chat;