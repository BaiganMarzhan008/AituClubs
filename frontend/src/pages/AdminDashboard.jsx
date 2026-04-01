import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiUsers, FiGrid, FiShield, FiActivity } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalClubs: 0,
    rolesData: [],
    activityData: []
  });
  const [isLoading, setIsLoading] = useState(true);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, clubsRes] = await Promise.all([
        api.get('/users'),
        api.get('/clubs')
      ]);

      const users = usersRes.data;
      const clubs = clubsRes.data;

      let adminCount = 0;
      let leaderCount = 0;
      let userCount = 0;

      users.forEach(u => {
        if (u.role === 'ADMIN') adminCount++;
        else if (u.role === 'LEADER') leaderCount++;
        else userCount++;
      });

      setStats({
        totalUsers: users.length,
        totalClubs: clubs.length,
        rolesData: [
          { name: 'Пайдаланушылар', value: userCount },
          { name: 'Лидерлер', value: leaderCount },
          { name: 'Админдер', value: adminCount }
        ],
        activityData: [
          { name: 'Жалпы статистика', Пайдаланушылар: users.length, Клубтар: clubs.length }
        ]
      });
    } catch (error) {
      toast.error('Статистиканы алу кезінде қате шықты');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="grid-list mb-2">
          {[1, 2, 3].map(n => <div key={n} className="skeleton" style={{ height: '120px' }}></div>)}
        </div>
        <div className="skeleton" style={{ height: '400px' }}></div>
      </div>
    );
  }

  return (
    <motion.div className="page-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="mb-2 flex-center" style={{ justifyContent: 'flex-start', gap: '10px' }}>
        <FiActivity /> Басқару панелі
      </h2>

      <div className="grid-list mb-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
        <motion.div whileHover={{ y: -5 }} className="item-card flex-between" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <div>
            <p style={{ opacity: 0.7, marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>БАРЛЫҚ ПАЙДАЛАНУШЫЛАР</p>
            <h3 style={{ fontSize: '2rem', color: 'var(--text-color)', margin: 0 }}>{stats.totalUsers}</h3>
          </div>
          <div style={{ background: 'rgba(37, 99, 235, 0.1)', padding: '1rem', borderRadius: '50%', color: '#2563eb' }}>
            <FiUsers size={30} />
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="item-card flex-between" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <div>
            <p style={{ opacity: 0.7, marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>БАРЛЫҚ КЛУБТАР</p>
            <h3 style={{ fontSize: '2rem', color: 'var(--text-color)', margin: 0 }}>{stats.totalClubs}</h3>
          </div>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '50%', color: '#10b981' }}>
            <FiGrid size={30} />
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="item-card flex-between" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <div>
            <p style={{ opacity: 0.7, marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>КӨШБАСШЫЛАР (ЛИДЕР)</p>
            <h3 style={{ fontSize: '2rem', color: 'var(--text-color)', margin: 0 }}>
              {stats.rolesData.find(r => r.name === 'Лидерлер')?.value || 0}
            </h3>
          </div>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '1rem', borderRadius: '50%', color: '#f59e0b' }}>
            <FiShield size={30} />
          </div>
        </motion.div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div className="item-card" style={{ flex: '1 1 400px', height: '400px' }}>
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Жүйедегі рөлдердің үлесі</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={stats.rolesData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                {stats.rolesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '10px', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)' }} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="item-card" style={{ flex: '1 1 400px', height: '400px' }}>
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Жалпы көрсеткіштер</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.activityData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-color)" />
              <YAxis stroke="var(--text-color)" allowDecimals={false} />
              <Tooltip cursor={{ fill: 'var(--bg-color)' }} contentStyle={{ borderRadius: '10px', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)' }} />
              <Legend />
              <Bar dataKey="Пайдаланушылар" fill="#2563eb" radius={[5, 5, 0, 0]} barSize={50} />
              <Bar dataKey="Клубтар" fill="#10b981" radius={[5, 5, 0, 0]} barSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;