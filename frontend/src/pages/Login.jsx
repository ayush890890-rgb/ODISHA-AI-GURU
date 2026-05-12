import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';
import toast from 'react-hot-toast';

const DISTRICTS = ['Bhubaneswar','Cuttack','Puri','Rourkela','Berhampur','Sambalpur','Koraput','Baripada','Balasore','Bhadrak','Jeypore','Kendrapara','Dhenkanal','Angul','Keonjhar'];

export default function Login() {
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ email: '', password: '', district: 'Bhubaneswar' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Login failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('role', data.role || role);
      toast.success(`Welcome back, ${data.user?.name?.split(' ')[0] || 'User'}! 🎉`);
      setTimeout(() => {
        if (data.role === 'teacher' || role === 'teacher') window.location.href = '/teacher';
        else if (data.role === 'admin' || role === 'admin') window.location.href = '/admin';
        else window.location.href = '/dashboard';
      }, 600);
    } catch (err) {
      toast.error(err.message || 'Login failed. Check credentials.');
    } finally { setLoading(false); }
  };

  const fillDemo = (r) => {
    if (r === 'admin') setForm({ email: 'admin@odishaai.guru', password: 'Admin@2026' });
    else if (r === 'teacher') setForm({ email: 'teacher@demo.com', password: 'Demo@123' });
    else setForm({ email: 'student@demo.com', password: 'Demo@123' });
    setRole(r);
    toast('Demo credentials filled! 👆');
  };

  const roles = [
    { id: 'student', label: 'Student', icon: '👨‍🎓', desc: 'Learn & grow' },
    { id: 'teacher', label: 'Teacher', icon: '👩‍🏫', desc: 'Monitor class' },
    { id: 'admin', label: 'Admin', icon: '⚙️', desc: 'Manage system' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', position: 'relative', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }}
        style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: 64, height: 64, background: 'var(--gradient-primary)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, margin: '0 auto 12px', boxShadow: 'var(--shadow-neon)' }}>🎓</motion.div>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: 22, fontWeight: 700 }} className="gradient-text">Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Sign in to continue learning</p>
        </div>

        <div className="card animated-border" style={{ padding: 32 }}>
          {/* Role tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 24, background: 'rgba(148,163,184,0.05)', borderRadius: 10, padding: 4 }}>
            {roles.map(r => (
              <button key={r.id} onClick={() => setRole(r.id)} style={{
                padding: '10px 4px', border: 'none', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
                background: role === r.id ? 'var(--gradient-primary)' : 'transparent',
                color: role === r.id ? 'white' : 'var(--text-secondary)',
                fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 12, transition: 'all 0.3s',
              }}>
                <div style={{ fontSize: 18 }}>{r.icon}</div>
                <div>{r.label}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>EMAIL ADDRESS</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange} required placeholder="Your password" className="input-field" style={{ paddingRight: 48 }} />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18 }}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              
              {role === 'student' && (
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>DISTRICT</label>
                  <select name="district" value={form.district} onChange={handleChange} className="input-field">
                    {DISTRICTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 14, fontSize: 16 }}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <span className="animate-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}></span>
                    Signing In...
                  </span>
                ) : `🚀 Sign In as ${roles.find(r => r.id === role)?.label}`}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', margin: '8px 0' }}>
                <hr style={{ flex: 1, borderColor: 'rgba(148,163,184,0.1)' }} />
                <span style={{ padding: '0 10px', color: 'var(--text-muted)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>OR</span>
                <hr style={{ flex: 1, borderColor: 'rgba(148,163,184,0.1)' }} />
              </div>

              <button 
                type="button" 
                onClick={() => toast.success('Mock Google OAuth Successful! (Demo Mode)')}
                className="btn" 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  fontSize: 15, 
                  background: 'var(--bg-dark2)', 
                  border: '1px solid var(--border-glow)',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </button>
            </div>
          </form>

          {/* Demo buttons */}
          <div style={{ marginTop: 20, borderTop: '1px solid rgba(148,163,184,0.1)', paddingTop: 20 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, textAlign: 'center', fontFamily: 'Rajdhani' }}>QUICK DEMO ACCESS</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {['student','teacher','admin'].map(r => (
                <button key={r} onClick={() => fillDemo(r)} className="btn btn-secondary btn-sm" style={{ fontSize: 12, textTransform: 'capitalize', padding: '8px 4px' }}>
                  {r === 'student' ? '👨‍🎓' : r === 'teacher' ? '👩‍🏫' : '⚙️'} {r}
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
            New here?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Create Account</Link>
          </p>
        </div>

        <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 13, textDecoration: 'none' }}>← Back to Home</Link>
      </motion.div>
    </div>
  );
}
