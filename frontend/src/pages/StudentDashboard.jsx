import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

// Always-available demo data (shown when backend is down)
const DEMO = {
  stats: { avgScore: 68, totalQuizzes: 24, studyStreak: 12, attendance: 84 },
  subjects: [
    { name: 'Mathematics', score: 72 }, { name: 'Science', score: 58 },
    { name: 'English', score: 81 }, { name: 'Social Science', score: 65 },
    { name: 'Computer Science', score: 88 }, { name: 'Odia', score: 49 },
  ],
  mood: { icon: '😊', message: 'Good effort! Keep improving! 💪' },
  prediction: { predictedScore: 74, trend: 'improving', confidence: 'high', currentAvg: 68 },
  performanceTrend: [
    { month: 'Jan', score: 55 }, { month: 'Feb', score: 58 }, { month: 'Mar', score: 62 },
    { month: 'Apr', score: 65 }, { month: 'May', score: 68 }, { month: 'Jun', score: 74 },
  ],
  recommendations: [
    { subject: 'Odia', priority: 'HIGH', message: '⚠️ Needs immediate attention.', suggestedTopics: ['ଅକ୍ଷର', 'ଶବ୍ଦ', 'ବ୍ୟାକରଣ'], score: 49 },
    { subject: 'Science', priority: 'MEDIUM', message: '📚 Keep practicing!', suggestedTopics: ['Chemical Reactions', 'Electricity'], score: 58 },
    { subject: 'Mathematics', priority: 'MEDIUM', message: '📚 Focus on concept clarity.', suggestedTopics: ['Quadratic Equations', 'Statistics'], score: 72 },
  ],
  timetable: [
    { time: '7:00 AM', subject: 'Odia', type: 'primary' },
    { time: '4:00 PM', subject: 'Science', type: 'secondary' },
    { time: '7:00 PM', subject: 'Revision & Quiz', type: 'revision' },
  ],
  recentQuizzes: [
    { subject: 'Mathematics', score: 72, accuracy: 75, difficulty: 'medium' },
    { subject: 'Science', score: 55, accuracy: 60, difficulty: 'easy' },
    { subject: 'English', score: 85, accuracy: 88, difficulty: 'hard' },
  ],
};

const BADGES = [
  { name: 'New Learner', icon: '🎓', earned: true }, { name: '7-Day Streak', icon: '🔥', earned: true },
  { name: 'Quiz Master', icon: '🏆', earned: true }, { name: 'Science Star', icon: '⚗️', earned: false },
  { name: 'Math Wizard', icon: '📐', earned: false }, { name: 'Odisha Pride', icon: '🗺️', earned: true },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(DEMO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/student/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) setData({ ...DEMO, ...json.data });
        }
      } catch (_) { /* use demo data */ }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return (
    <DashboardLayout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, border: '3px solid var(--border-glow)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>Loading AI Dashboard...</p>
        </div>
      </div>
    </DashboardLayout>
  );

  const stats = data.stats || DEMO.stats;
  const subjects = data.subjects || data.student?.subjects || DEMO.subjects;
  const mood = data.mood || DEMO.mood;
  const prediction = data.prediction || DEMO.prediction;
  const trend = data.performanceTrend || DEMO.performanceTrend;
  const recs = data.recommendations || DEMO.recommendations;
  const timetable = data.timetable || DEMO.timetable;
  const recentQuizzes = data.recentQuizzes || DEMO.recentQuizzes;

  const radarData = subjects.slice(0, 6).map(s => ({ subject: s.name.slice(0, 5), score: s.score || 0, fullMark: 100 }));

  const statCards = [
    { label: 'Avg Score', value: `${stats.avgScore || 68}%`, icon: '📊', color: 'var(--primary)', trend: '+5%' },
    { label: 'Quizzes Taken', value: stats.totalQuizzes || 24, icon: '📝', color: 'var(--secondary)', trend: 'This month' },
    { label: 'Study Streak', value: `${stats.studyStreak || 12} days`, icon: '🔥', color: '#f97316', trend: 'Keep going!' },
    { label: 'Attendance', value: `${stats.attendance || 84}%`, icon: '📅', color: 'var(--neon-green)', trend: (stats.attendance || 84) > 80 ? '✅ Good' : 'Needs attention' },
  ];

  const scoreColor = (s) => s < 50 ? '#f43f5e' : s < 70 ? '#eab308' : '#10b981';

  return (
    <DashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.1rem,3vw,1.8rem)', marginBottom: 4 }}>
            Welcome, <span className="gradient-text">{(user?.name || 'Student').split(' ')[0]}</span>! 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • Class {user?.class || '10th'} • {user?.board || 'Odisha Board'}
          </p>
        </div>
        <div className="card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>{mood.icon || '😊'}</span>
          <div>
            <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11, color: 'var(--neon-green)', letterSpacing: 1 }}>AI MOOD</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{mood.message}</div>
          </div>
        </div>
      </div>

      {/* AI Prediction banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="animated-border"
        style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.08),rgba(139,92,246,0.08))', borderRadius: 'var(--radius)', padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 28 }}>🤖</span>
          <div>
            <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11, color: 'var(--primary)', letterSpacing: 1 }}>AI PERFORMANCE PREDICTION</div>
            <div style={{ fontFamily: 'Orbitron', fontSize: 18, fontWeight: 700 }}>
              Predicted Exam Score: <span className="gradient-text">{prediction.predictedScore}%</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className={`badge ${prediction.trend === 'improving' ? 'badge-success' : 'badge-warning'}`}>
            {prediction.trend === 'improving' ? '📈 Improving' : '📊 Stable'}
          </span>
          <span className="badge badge-primary">✅ {prediction.confidence} confidence</span>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="dashboard-grid" style={{ marginBottom: 20 }}>
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: 50, height: 50, background: s.color, opacity: 0.06, borderRadius: '0 0 0 50px' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1, marginBottom: 4 }}>{s.label.toUpperCase()}</div>
                <div style={{ fontFamily: 'Orbitron', fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'Rajdhani' }}>{s.trend}</div>
              </div>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--primary)' }}>📈 Performance Trend</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} /><stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#0a0f1e', border: '1px solid var(--border-glow)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Area type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={2} fill="url(#areaGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--secondary)' }}>🎯 Subject Radar</h3>
          <ResponsiveContainer width="100%" height={160}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(148,163,184,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject heatmap + Recommendations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 14, color: 'var(--neon-green)' }}>📊 Subject Scores</h3>
          {subjects.map(s => (
            <div key={s.name} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 40px', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontFamily: 'Rajdhani', fontSize: 13, color: 'var(--text-secondary)' }}>{s.name}</span>
              <div className="progress-bar">
                <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${s.score || 0}%` }} transition={{ duration: 1 }}
                  style={{ background: `linear-gradient(90deg, ${scoreColor(s.score || 0)}, ${scoreColor(s.score || 0)}cc)` }} />
              </div>
              <span style={{ fontFamily: 'Orbitron', fontSize: 11, fontWeight: 700, color: scoreColor(s.score || 0) }}>{s.score}%</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 12, color: '#f97316' }}>💡 AI Study Plan</h3>
          {recs.slice(0, 3).map((rec, i) => (
            <div key={i} style={{ marginBottom: 10, padding: '10px 12px', background: 'rgba(148,163,184,0.04)', borderRadius: 8, borderLeft: `3px solid ${rec.priority === 'HIGH' ? '#f43f5e' : rec.priority === 'MEDIUM' ? '#eab308' : '#10b981'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14 }}>{rec.subject}</span>
                <span className={`badge ${rec.priority === 'HIGH' ? 'badge-danger' : rec.priority === 'MEDIUM' ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: 10 }}>{rec.priority}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rec.message}</div>
              <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 4 }}>
                {rec.suggestedTopics?.slice(0, 2).map(t => <span key={t} className="badge badge-primary" style={{ fontSize: 9 }}>{t}</span>)}
              </div>
            </div>
          ))}
          <Link to="/recommendations" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 8 }}>Full AI Plan →</Link>
        </div>
      </div>

      {/* Today's timetable + Recent quizzes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--accent)' }}>⏰ Today's Timetable</h3>
          {(Array.isArray(timetable) ? timetable : timetable?.Monday || Object.values(timetable || {})[0] || []).map((slot, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', background: 'rgba(148,163,184,0.04)', borderRadius: 7, marginBottom: 6 }}>
              <div style={{ fontFamily: 'Orbitron', fontSize: 10, color: 'var(--primary)', minWidth: 55 }}>{slot.time}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14 }}>{slot.subject}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{slot.type === 'revision' ? '🔄 Revision' : slot.type === 'test' ? '📝 Test' : '📖 Study'}</div>
              </div>
              <span className={`badge ${slot.type === 'revision' ? 'badge-warning' : slot.type === 'primary' ? 'badge-primary' : 'badge-success'}`} style={{ fontSize: 9 }}>{slot.type}</span>
            </div>
          ))}
          <Link to="/timetable" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 8 }}>Full Timetable →</Link>
        </div>
        <div className="card">
          <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--secondary)' }}>📝 Recent Quizzes</h3>
          {recentQuizzes.map((q, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'rgba(148,163,184,0.04)', borderRadius: 7, marginBottom: 6 }}>
              <div style={{ width: 34, height: 34, background: `${scoreColor(q.score)}20`, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Orbitron', fontSize: 11, fontWeight: 700, color: scoreColor(q.score), flexShrink: 0 }}>{q.score}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 13 }}>{q.subject}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Accuracy: {q.accuracy}% • {q.difficulty}</div>
              </div>
            </div>
          ))}
          <Link to="/quiz" className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 8 }}>🚀 Start New Quiz</Link>
        </div>
      </div>

      {/* Badges */}
      <div className="card">
        <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, marginBottom: 14, color: '#eab308' }}>🏆 Achievement Badges</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(90px,1fr))', gap: 10 }}>
          {BADGES.map(b => (
            <motion.div key={b.name} whileHover={b.earned ? { scale: 1.08 } : {}}
              style={{ textAlign: 'center', padding: '10px 6px', borderRadius: 8, background: b.earned ? 'rgba(234,179,8,0.08)' : 'rgba(148,163,184,0.04)', border: `1px solid ${b.earned ? 'rgba(234,179,8,0.25)' : 'rgba(148,163,184,0.08)'}`, opacity: b.earned ? 1 : 0.35 }}>
              <div style={{ fontSize: 24, marginBottom: 3, filter: b.earned ? '' : 'grayscale(1)' }}>{b.icon}</div>
              <div style={{ fontFamily: 'Rajdhani', fontSize: 10, fontWeight: 600, color: b.earned ? '#eab308' : 'var(--text-muted)' }}>{b.name}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
