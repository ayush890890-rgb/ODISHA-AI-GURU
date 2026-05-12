import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import { adminAPI } from '../api';

const DEMO = {
  totalStudents: 1247, totalTeachers: 89, totalQuizzes: 8432, activeToday: 234,
  avgPlatformScore: 67, districts: 30, schools: 156, monthlyGrowth: 18,
  subjectDistribution: [
    { subject: 'Mathematics', students: 1247 }, { subject: 'Science', students: 1198 },
    { subject: 'English', students: 1156 }, { subject: 'Social Science', students: 987 },
    { subject: 'Computer Science', students: 743 }, { subject: 'Odia', students: 892 },
  ],
  districtStats: [
    { district: 'Bhubaneswar', students: 234 }, { district: 'Cuttack', students: 189 },
    { district: 'Rourkela', students: 145 }, { district: 'Berhampur', students: 127 },
    { district: 'Sambalpur', students: 98 }, { district: 'Puri', students: 87 },
  ],
};

export default function AdminPanel() {
  const [data, setData] = useState(DEMO);
  useEffect(() => { adminAPI.getAnalytics().then(r => setData(r.data.data)).catch(() => {}); }, []);

  const statCards = [
    { label: 'Total Students', value: data.totalStudents?.toLocaleString(), icon: '👨‍🎓', color: 'var(--primary)' },
    { label: 'Active Teachers', value: data.totalTeachers, icon: '👩‍🏫', color: 'var(--secondary)' },
    { label: 'Total Quizzes', value: data.totalQuizzes?.toLocaleString(), icon: '📝', color: 'var(--accent)' },
    { label: 'Active Today', value: data.activeToday, icon: '🟢', color: 'var(--neon-green)' },
    { label: 'Avg Platform Score', value: `${data.avgPlatformScore}%`, icon: '📊', color: 'var(--neon-yellow)' },
    { label: 'Districts Covered', value: data.districts, icon: '🗺️', color: 'var(--neon-orange)' },
    { label: 'Schools', value: data.schools, icon: '🏫', color: 'var(--neon-pink)' },
    { label: 'Monthly Growth', value: `+${data.monthlyGrowth}%`, icon: '📈', color: 'var(--neon-green)' },
  ];

  return (
    <DashboardLayout>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', marginBottom: 4 }}>
          <span className="gradient-text">Admin Control Panel</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'Rajdhani' }}>Platform analytics and management — Odisha AI Guru</p>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 24 }}>
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
                <div style={{ fontFamily: 'Orbitron', fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--primary)', marginBottom: 16 }}>📚 Subject Enrollment</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.subjectDistribution}>
              <XAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0a0f1e', border: '1px solid var(--border-glow)', borderRadius: 8 }} />
              <Bar dataKey="students" fill="url(#adminGrad)" radius={[4,4,0,0]} />
              <defs><linearGradient id="adminGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#8b5cf6" /></linearGradient></defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--secondary)', marginBottom: 16 }}>🗺️ District Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.districtStats} cx="50%" cy="50%" outerRadius={70} dataKey="students" nameKey="district">
                {data.districtStats?.map((_, i) => <Cell key={i} fill={['#0ea5e9','#8b5cf6','#06b6d4','#10b981','#f43f5e','#f97316'][i % 6]} />)}
              </Pie>
              <Tooltip formatter={(v, n, p) => [v, p.payload.district]} contentStyle={{ background: '#0a0f1e', border: '1px solid var(--border-glow)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--neon-green)', marginBottom: 16 }}>🗺️ District-wise Student Count</h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {data.districtStats?.map(d => (
            <div key={d.district} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 60px', alignItems: 'center', gap: 12 }}>
              <span style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14 }}>{d.district}</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(d.students / 234) * 100}%` }} />
              </div>
              <span style={{ fontFamily: 'Orbitron', fontSize: 12, color: 'var(--primary)' }}>{d.students}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
