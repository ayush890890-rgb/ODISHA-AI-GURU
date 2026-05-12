import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import { teacherAPI } from '../api';

const COLORS = ['#0ea5e9','#8b5cf6','#06b6d4','#10b981','#f43f5e','#f97316','#eab308'];

const DEMO_STUDENTS = [
  { name: 'Arjun Patel', class: '10th', board: 'CBSE', avgScore: 38, attendance: 72, totalQuizzes: 12, weakSubjects: ['Mathematics','Science'], status: 'critical' },
  { name: 'Priya Mohapatra', class: '9th', board: 'Odisha Board', avgScore: 82, attendance: 94, totalQuizzes: 28, weakSubjects: [], status: 'good' },
  { name: 'Rahul Das', class: '10th', board: 'ICSE', avgScore: 55, attendance: 78, totalQuizzes: 15, weakSubjects: ['Odia'], status: 'needs_attention' },
  { name: 'Sunita Jena', class: '8th', board: 'Odisha Board', avgScore: 35, attendance: 65, totalQuizzes: 8, weakSubjects: ['Mathematics','English','Science'], status: 'critical' },
  { name: 'Amit Kumar', class: '11th', board: 'CHSE', avgScore: 75, attendance: 88, totalQuizzes: 22, weakSubjects: ['Hindi'], status: 'good' },
  { name: 'Kavita Behera', class: '9th', board: 'Odisha Board', avgScore: 48, attendance: 71, totalQuizzes: 10, weakSubjects: ['Mathematics','Social Science'], status: 'needs_attention' },
  { name: 'Ravi Nayak', class: '10th', board: 'CBSE', avgScore: 91, attendance: 97, totalQuizzes: 35, weakSubjects: [], status: 'good' },
  { name: 'Sita Mishra', class: '8th', board: 'Odisha Board', avgScore: 42, attendance: 68, totalQuizzes: 9, weakSubjects: ['Science','Odia'], status: 'critical' },
];

const QUIZ_ANALYTICS = [
  { subject: 'Mathematics', attempts: 48, avgScore: 62, avgAccuracy: 65 },
  { subject: 'Science', attempts: 42, avgScore: 58, avgAccuracy: 61 },
  { subject: 'English', attempts: 35, avgScore: 71, avgAccuracy: 74 },
  { subject: 'Social Science', attempts: 28, avgScore: 68, avgAccuracy: 70 },
  { subject: 'Computer Science', attempts: 22, avgScore: 78, avgAccuracy: 80 },
];

export default function TeacherDashboard() {
  const [data, setData] = useState({ students: DEMO_STUDENTS, classStats: { totalStudents: 8, avgClassScore: 58, criticalStudents: 3, goodStudents: 3, avgAttendance: 79 } });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    teacherAPI.getClassOverview().then(res => { setData(res.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const students = data.students || DEMO_STUDENTS;
  const classStats = data.classStats || {};

  const statusColor = (s) => s === 'critical' ? 'var(--neon-pink)' : s === 'needs_attention' ? 'var(--neon-yellow)' : 'var(--neon-green)';
  const statusBadge = (s) => s === 'critical' ? 'badge-danger' : s === 'needs_attention' ? 'badge-warning' : 'badge-success';

  const tabs = ['overview','students','analytics','attendance'];

  return (
    <DashboardLayout>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', marginBottom: 4 }}>
          <span className="gradient-text">Teacher Dashboard</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'Rajdhani' }}>Monitor your class performance and student progress</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(148,163,184,0.05)', borderRadius: 10, padding: 4, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            flex: '1 1 80px', padding: '10px', border: 'none', borderRadius: 8, cursor: 'pointer',
            background: activeTab === t ? 'var(--gradient-primary)' : 'transparent',
            color: activeTab === t ? 'white' : 'var(--text-secondary)',
            fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14, transition: 'all 0.3s', textTransform: 'capitalize',
          }}>{t}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Stat cards */}
          <div className="dashboard-grid" style={{ marginBottom: 24 }}>
            {[
              { label: 'Total Students', value: classStats.totalStudents || students.length, icon: '👥', color: 'var(--primary)' },
              { label: 'Avg Class Score', value: `${classStats.avgClassScore || 58}%`, icon: '📊', color: 'var(--secondary)' },
              { label: 'Critical Students', value: classStats.criticalStudents || 3, icon: '⚠️', color: 'var(--neon-pink)' },
              { label: 'Avg Attendance', value: `${classStats.avgAttendance || 79}%`, icon: '📅', color: 'var(--neon-green)' },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
                    <div style={{ fontFamily: 'Orbitron', fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                  <div style={{ fontSize: 28 }}>{s.icon}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* AI Alerts */}
          <div className="card" style={{ marginBottom: 24, border: '1px solid rgba(244,63,94,0.2)' }}>
            <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--neon-pink)', marginBottom: 16 }}>⚠️ AI Student Alerts</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {students.filter(s => s.status === 'critical').map(s => (
                <div key={s.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px', background: 'rgba(244,63,94,0.05)', borderRadius: 8, border: '1px solid rgba(244,63,94,0.15)', flexWrap: 'wrap' }}>
                  <div style={{ width: 36, height: 36, background: 'rgba(244,63,94,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>⚠️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15 }}>{s.name} — {s.class}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Score: {s.avgScore}% • Attendance: {s.attendance}% • Weak: {s.weakSubjects?.join(', ')}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" style={{ fontSize: 12 }}>Send Alert</button>
                </div>
              ))}
            </div>
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--primary)', marginBottom: 16 }}>📊 Subject Performance</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={QUIZ_ANALYTICS}>
                  <XAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#475569', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: '#0a0f1e', border: '1px solid var(--border-glow)', borderRadius: 8 }} />
                  <Bar dataKey="avgScore" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
                  <defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#8b5cf6" /></linearGradient></defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--secondary)', marginBottom: 16 }}>🎯 Student Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={[{ name: 'Good', value: classStats.goodStudents || 3 }, { name: 'Attention', value: 2 }, { name: 'Critical', value: classStats.criticalStudents || 3 }]} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {['#10b981','#eab308','#f43f5e'].map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0a0f1e', border: '1px solid var(--border-glow)', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeTab === 'students' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glow)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16 }}>All Students ({students.length})</h3>
            <button className="btn btn-primary btn-sm">📊 Export Report</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead><tr><th>Student</th><th>Class/Board</th><th>Score</th><th>Attendance</th><th>Quizzes</th><th>Weak Areas</th><th>Status</th></tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.name}>
                    <td style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 15 }}>{s.name}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.class} • {s.board}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className="progress-fill" style={{ width: `${s.avgScore}%`, background: `linear-gradient(90deg, ${statusColor(s.status)}, ${statusColor(s.status)}80)` }} />
                        </div>
                        <span style={{ fontFamily: 'Orbitron', fontSize: 12, color: statusColor(s.status) }}>{s.avgScore}%</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'Orbitron', fontSize: 12, color: s.attendance > 85 ? 'var(--neon-green)' : s.attendance > 70 ? 'var(--neon-yellow)' : 'var(--neon-pink)' }}>{s.attendance}%</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{s.totalQuizzes}</td>
                    <td>{s.weakSubjects?.slice(0, 2).map(w => <span key={w} className="badge badge-danger" style={{ fontSize: 10, marginRight: 3 }}>{w}</span>)}</td>
                    <td><span className={`badge ${statusBadge(s.status)}`} style={{ textTransform: 'capitalize' }}>{s.status?.replace('_', ' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card">
            <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--primary)', marginBottom: 16 }}>📈 Quiz Analytics by Subject</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead><tr><th>Subject</th><th>Attempts</th><th>Avg Score</th><th>Avg Accuracy</th><th>Performance</th></tr></thead>
                <tbody>
                  {QUIZ_ANALYTICS.map(q => (
                    <tr key={q.subject}>
                      <td style={{ fontFamily: 'Rajdhani', fontWeight: 600 }}>{q.subject}</td>
                      <td>{q.attempts}</td>
                      <td style={{ fontFamily: 'Orbitron', fontSize: 13, color: q.avgScore >= 70 ? 'var(--neon-green)' : 'var(--neon-yellow)' }}>{q.avgScore}%</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{q.avgAccuracy}%</td>
                      <td style={{ width: 150 }}>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${q.avgScore}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--neon-green)', marginBottom: 16 }}>📋 Attendance vs Performance Correlation</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, fontFamily: 'Rajdhani' }}>Students with higher attendance generally score better — AI insight.</p>
          {students.map(s => (
            <div key={s.name} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 1fr 80px', alignItems: 'center', gap: 12, marginBottom: 12, padding: '10px 0', borderBottom: '1px solid rgba(148,163,184,0.06)' }}>
              <span style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, fontFamily: 'Rajdhani' }}>Attendance {s.attendance}%</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${s.attendance}%`, background: 'linear-gradient(90deg, var(--accent), var(--neon-green))' }} /></div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, fontFamily: 'Rajdhani' }}>Score {s.avgScore}%</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${s.avgScore}%` }} /></div>
              </div>
              <span className={`badge ${s.attendance > 85 && s.avgScore > 70 ? 'badge-success' : s.attendance < 70 ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: 10 }}>
                {s.attendance > 85 ? 'Strong' : s.attendance > 70 ? 'Moderate' : 'Weak'}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
