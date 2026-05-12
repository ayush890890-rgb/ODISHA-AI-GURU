import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const studentNav = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/quiz', icon: '📝', label: 'AI Quiz' },
  { path: '/chatbot', icon: '🤖', label: 'AI Chatbot' },
  { path: '/ocr', icon: '🔍', label: 'OCR Scanner' },
  { path: '/timetable', icon: '📅', label: 'Timetable' },
  { path: '/performance', icon: '📊', label: 'Performance' },
  { path: '/recommendations', icon: '💡', label: 'AI Recommendations' },
];
const teacherNav = [
  { path: '/teacher', icon: '📊', label: 'Class Overview' },
  { path: '/teacher/students', icon: '👥', label: 'Students' },
  { path: '/teacher/quiz-analytics', icon: '📈', label: 'Quiz Analytics' },
  { path: '/teacher/attendance', icon: '📋', label: 'Attendance' },
];
const adminNav = [
  { path: '/admin', icon: '⚙️', label: 'Admin Overview' },
  { path: '/admin/users', icon: '👥', label: 'Users' },
  { path: '/admin/analytics', icon: '📊', label: 'Analytics' },
];

export default function DashboardLayout({ children }) {
  const { user, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = role === 'teacher' ? teacherNav : role === 'admin' ? adminNav : studentNav;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'transparent' }}>
      {/* Ambient background */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 20% 50%, rgba(14,165,233,0.04) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.04) 0%, transparent 60%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Navbar */}
      <nav className="navbar" style={{ zIndex: 100 }}>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontSize: 20, marginRight: 12, display: 'none' }} id="menu-toggle">☰</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, boxShadow: 'var(--shadow-neon)' }}>🎓</div>
          <span style={{ fontFamily: 'Orbitron', fontWeight: 700, fontSize: 14 }} className="gradient-text">Odisha AI Guru</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
          {/* Theme toggle */}
          <button onClick={toggleTheme} className="theme-toggle" title={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 20, padding: '4px 12px', fontSize: 12 }}>
            <span className="status-dot status-online"></span>
            <span style={{ color: 'var(--neon-green)', fontFamily: 'Rajdhani', fontWeight: 600 }}>AI ACTIVE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
              {role === 'teacher' ? '👩‍🏫' : role === 'admin' ? '⚙️' : '👨‍🎓'}
            </div>
            <div>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14 }}>{user?.name?.split(' ')[0] || 'User'}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{role}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ fontSize: 12 }}>Logout</button>
        </div>
      </nav>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} style={{ zIndex: 90 }}>
        {/* User info */}
        <div style={{ marginBottom: 24, padding: '12px 8px', borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
              {role === 'teacher' ? '👩‍🏫' : role === 'admin' ? '⚙️' : '👨‍🎓'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'User'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {role === 'student' ? `${user?.class || '10th'} • ${user?.board || 'Odisha Board'}` : role}
              </div>
            </div>
          </div>
          {role === 'student' && (
            <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-success" style={{ fontSize: 11 }}>🔥 {user?.studyStreak || 7} day streak</span>
              <span className="badge badge-primary" style={{ fontSize: 11 }}>⭐ {user?.badges?.length || 3} badges</span>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Quick actions */}
        {role === 'student' && (
          <div style={{ position: 'absolute', bottom: 24, left: 12, right: 12 }}>
            <Link to="/quiz" className="btn btn-primary" style={{ width: '100%', fontSize: 13, padding: '10px' }}>
              🚀 Quick Quiz
            </Link>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="main-content" style={{ position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          {children}
        </motion.div>

        {/* Dashboard Footer */}
        <footer style={{ marginTop: 40, padding: '16px 0', borderTop: '1px solid var(--border-glow)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'Rajdhani', fontSize: 15, color: 'var(--text-primary)', fontWeight: 600 }}>
            Designed and Built by <span style={{ color: 'var(--primary)', fontWeight: 800 }}>OAV_Rangers</span> • Mentored by <span style={{ color: 'var(--secondary)', fontWeight: 800 }}>Ayush Mohanty</span>
          </p>
        </footer>
      </main>

      <style>{`
        @media (max-width: 768px) {
          #menu-toggle { display: block !important; }
        }
      `}</style>
    </div>
  );
}
