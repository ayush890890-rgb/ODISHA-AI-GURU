import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';
import toast from 'react-hot-toast';

const CLASSES = ['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];
const BOARDS = ['CBSE','ICSE','Odisha Board','CHSE'];
const DISTRICTS = ['Bhubaneswar','Cuttack','Puri','Rourkela','Berhampur','Sambalpur','Koraput','Baripada','Balasore','Bhadrak','Jeypore','Kendrapara','Dhenkanal','Angul','Keonjhar'];

export default function Register() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'student';
  const [role, setRole] = useState(defaultRole);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', class: '10th', board: 'Odisha Board', school: '', district: 'Bhubaneswar', subjects: [] });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const endpoint = role === 'teacher' ? 'http://localhost:5000/api/auth/register-teacher' : 'http://localhost:5000/api/auth/register';
      const payload = role === 'teacher' 
        ? { name: form.name, email: form.email, password: form.password, school: form.school || 'Demo School', subjects: ['Mathematics'], classes: ['10th'] }
        : form;
        
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Registration failed');
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('role', data.role || role);
      
      toast.success('🎉 Account created! Welcome to Odisha AI Guru!');
      setTimeout(() => {
        window.location.href = role === 'teacher' ? '/teacher' : '/dashboard';
      }, 800);
    } catch (err) {
      toast.error(err.message || 'Registration failed. Check if backend is running.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', position: 'relative', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }}
        style={{ width: '100%', maxWidth: 480, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 60, height: 60, background: 'var(--gradient-primary)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px', boxShadow: 'var(--shadow-neon)' }}>🎓</div>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: 22, fontWeight: 700 }} className="gradient-text">Odisha AI Guru</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Create your learning account</p>
        </div>

        <div className="card animated-border" style={{ padding: 32 }}>
          {/* Role selector */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, background: 'rgba(148,163,184,0.05)', borderRadius: 10, padding: 4 }}>
            {['student','teacher'].map(r => (
              <button key={r} onClick={() => setRole(r)} style={{
                flex: 1, padding: '10px', border: 'none', borderRadius: 8, cursor: 'pointer',
                background: role === r ? 'var(--gradient-primary)' : 'transparent',
                color: role === r ? 'white' : 'var(--text-secondary)',
                fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14, transition: 'all 0.3s',
              }}>
                {r === 'student' ? '👨‍🎓 Student' : '👩‍🏫 Teacher'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>FULL NAME</label>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="Enter your full name" className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>EMAIL ADDRESS</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>PASSWORD</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} required placeholder="Min 6 characters" className="input-field" />
              </div>

              {role === 'student' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>CLASS</label>
                      <select name="class" value={form.class} onChange={handleChange} className="input-field">
                        {CLASSES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>BOARD</label>
                      <select name="board" value={form.board} onChange={handleChange} className="input-field">
                        {BOARDS.map(b => <option key={b}>{b}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>DISTRICT</label>
                    <select name="district" value={form.district} onChange={handleChange} className="input-field">
                      {DISTRICTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: 6, color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>SCHOOL NAME (Optional)</label>
                    <input name="school" value={form.school} onChange={handleChange} placeholder="Your school name" className="input-field" />
                  </div>
                </>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: 8, padding: '14px', fontSize: 16 }}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <span className="animate-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}></span>
                    Creating Account...
                  </span>
                ) : '🚀 Create Account'}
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

          <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>

        {/* Demo hint */}
        <div style={{ textAlign: 'center', marginTop: 16, padding: '12px 16px', background: 'rgba(14,165,233,0.05)', borderRadius: 8, border: '1px solid rgba(14,165,233,0.15)', fontSize: 13, color: 'var(--text-secondary)' }}>
          🔑 Admin login: <strong style={{ color: 'var(--primary)' }}>admin@odishaai.guru</strong> / <strong style={{ color: 'var(--primary)' }}>Admin@2026</strong>
        </div>
      </motion.div>
    </div>
  );
}
