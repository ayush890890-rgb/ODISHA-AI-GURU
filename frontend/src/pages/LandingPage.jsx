import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnimatedBackground from '../components/AnimatedBackground';
import { useTheme } from '../context/ThemeContext';
import aiGuruModule from '../assets/ai-guru-module.png';

const stats = [
  { value: '1,247', label: 'Students Learning', icon: '👨‍🎓' },
  { value: '89', label: 'Expert Teachers', icon: '👩‍🏫' },
  { value: '8,432', label: 'Quizzes Completed', icon: '📝' },
  { value: '30', label: 'Districts Covered', icon: '🗺️' },
];

const features = [
  { icon: '🤖', title: 'AI Personalization', desc: 'Adaptive learning engine analyzes your performance and builds a custom study path.', color: '#0ea5e9', path: '/recommendations' },
  { icon: '📊', title: 'Smart Analytics', desc: 'Visual dashboards show your weak areas, strengths, and predicted exam scores.', color: '#8b5cf6', path: '/performance' },
  { icon: '🎯', title: 'Adaptive Quizzes', desc: 'Quiz difficulty changes in real-time based on your answers. Always the perfect challenge.', color: '#06b6d4', path: '/quiz' },
  { icon: '🔍', title: 'OCR Scanner', desc: 'Photograph any question from your textbook — AI solves and explains it step by step.', color: '#10b981', path: '/ocr' },
  { icon: '💬', title: 'AI Chatbot', desc: 'Your 24/7 study companion. Ask anything academic — get instant, clear explanations.', color: '#f43f5e', path: '/chatbot' },
  { icon: '📅', title: 'Smart Timetable', desc: 'AI generates personalized daily schedules based on your weak subjects and exam dates.', color: '#f97316', path: '/timetable' },
  { icon: '🎙️', title: 'Voice Learning', desc: 'Read answers aloud in English and Odia. Perfect for all learners.', color: '#eab308', path: '/chatbot' },
  { icon: '📱', title: 'Works Offline', desc: 'Designed for low-internet environments. Sync when connectivity returns.', color: '#8b5cf6', path: '/dashboard' },
];

const boards = ['CBSE', 'ICSE', 'Odisha Board', 'CHSE'];
const subjects = ['📐 Mathematics', '🔬 Science', '📚 English', '🌏 Social Science', '💻 Computer Science', '🌱 Odia', '📖 Hindi', '🕉️ Sanskrit'];

function CountUp({ target, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const num = parseInt(target.replace(/,/g, ''));
        const step = num / (duration / 16);
        let cur = 0;
        const timer = setInterval(() => {
          cur += step;
          if (cur >= num) { setCount(num); clearInterval(timer); }
          else setCount(Math.floor(cur));
        }, 16);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);
  return <span ref={ref}>{count.toLocaleString()}</span>;
}

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const messages = [
    { role: 'user', text: 'Explain the quadratic formula' },
    { role: 'ai', text: 'For ax²+bx+c=0, x = (-b ± √(b²-4ac)) / 2a. Let me solve an example for you...' },
    { role: 'user', text: 'What is photosynthesis?' },
    { role: 'ai', text: '🌱 6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂. Plants use sunlight to make food!' },
  ];
  const [msgIdx, setMsgIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setMsgIdx(i => (i + 1) % messages.length), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: 'transparent' }}>

      {/* Navbar */}
      <nav className="navbar" style={{ position: 'fixed', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginRight: 'auto' }}>
          <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎓</div>
          <span style={{ fontFamily: 'Orbitron', fontWeight: 700, fontSize: 16, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Odisha AI Guru</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={toggleTheme} className="theme-toggle" title={theme === 'dark' ? 'Day Mode' : 'Night Mode'}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1, padding: '120px 24px 60px' }}>
        <div style={{ textAlign: 'center', maxWidth: 900 }}>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.3)', borderRadius: 20, padding: '6px 16px', marginBottom: 24, fontSize: 13, color: 'var(--primary)' }}>
              <span style={{ width: 6, height: 6, background: 'var(--neon-green)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px var(--neon-green)', animation: 'pulse-glow 2s infinite' }}></span>
              🏆 Smart Odisha Hackathon 2026 Project
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
            style={{ fontFamily: 'Orbitron', fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: 20 }}>
            <span className="gradient-text">Odisha AI Guru</span>
            <br />
            <span style={{ color: 'var(--text-primary)', fontSize: '0.65em' }}>Odisha's Future AI Education System</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            style={{ fontSize: 'clamp(15px, 2vw, 18px)', color: 'var(--text-secondary)', lineHeight: 1.8, maxWidth: 680, margin: '0 auto 36px' }}>
            AI-powered personalized learning for every student in Odisha. Adaptive quizzes, smart timetables, OCR question scanning, and real-time weak-area analysis — built for CBSE, ICSE, Odisha Board & CHSE.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg animate-pulse-glow">🚀 Start Learning Free</Link>
            <Link to="/login" className="btn btn-secondary btn-lg">👨‍🏫 Teacher Login</Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            style={{ marginTop: 32, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {boards.map(b => (
              <span key={b} className="badge badge-purple" style={{ fontSize: 13, padding: '6px 14px' }}>{b}</span>
            ))}
            <span className="badge badge-success" style={{ fontSize: 13, padding: '6px 14px' }}>Class 1–12</span>
            <span className="badge badge-warning" style={{ fontSize: 13, padding: '6px 14px' }}>Competitive Exams</span>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 24px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="card animated-border" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{stat.icon}</div>
                <div style={{ fontFamily: 'Orbitron', fontSize: 28, fontWeight: 700 }} className="gradient-text">
                  <CountUp target={stat.value} />
                </div>
                <div style={{ color: 'var(--text-secondary)', marginTop: 6, fontFamily: 'Rajdhani', fontSize: 15 }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 24px' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 50 }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', marginBottom: 12 }}>
              <span className="gradient-text">AI-Powered Features</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Everything a student needs to excel, powered by artificial intelligence</p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                <Link to={f.path} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
                  <motion.div className="card" style={{ position: 'relative', overflow: 'hidden', height: '100%' }}
                    whileHover={{ y: -6, boxShadow: `0 0 30px ${f.color}40` }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${f.color}, transparent)` }} />
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{f.icon}</div>
                    <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18, color: f.color, marginBottom: 8 }}>{f.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Chatbot Preview */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 24px' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40, alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', marginBottom: 16 }}>
              <span className="gradient-text">AI Study Buddy</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 24 }}>
              Ask any academic question and get instant, detailed explanations with examples. Available 24/7 in English and Odia.
            </p>
            <ul style={{ listStyle: 'none', color: 'var(--text-secondary)' }}>
              {['Solve math problems step by step', 'Explain science concepts clearly', 'Help with exam preparation', 'Voice support in English & Odia'].map(item => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontFamily: 'Rajdhani', fontSize: 16 }}>
                  <span style={{ color: 'var(--neon-green)' }}>✓</span> {item}
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Try AI Chatbot →</Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <div className="card animated-border" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #0ea5e920, #8b5cf620)', padding: '16px 20px', borderBottom: '1px solid var(--border-glow)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
                <div>
                  <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15 }}>Odisha AI Guru</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--neon-green)' }}>
                    <span className="status-dot status-online"></span> Online
                  </div>
                </div>
              </div>
              <div style={{ padding: 20, minHeight: 200 }}>
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: msgIdx >= i ? 1 : 0, y: msgIdx >= i ? 0 : 10 }}
                    style={{ display: 'flex', gap: 8, marginBottom: 12, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    {msg.role === 'ai' && <div style={{ width: 28, height: 28, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>}
                    <div style={{
                      background: msg.role === 'user' ? 'var(--gradient-primary)' : 'rgba(148,163,184,0.1)',
                      padding: '8px 14px', borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                      maxWidth: '75%', fontSize: 13, lineHeight: 1.5, color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                    }}>{msg.text}</div>
                  </motion.div>
                ))}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <div style={{ flex: 1, background: 'rgba(148,163,184,0.1)', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: 'var(--text-muted)' }}>Ask any academic question...</div>
                  <button className="btn btn-primary btn-sm">Send</button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Odisha AI Guru Module Section */}
      <section style={{ position: 'relative', zIndex: 1, padding: '40px 24px', textAlign: 'center' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.4rem, 3vw, 2.2rem)', marginBottom: 24, fontWeight: 800 }}>
              <span className="gradient-text">Odisha AI Guru</span> powerful module to all solution
            </h2>
            <a 
              href="https://chatgpt.com/g/g-69fc9925c9408191a82f2508018f7eac-odisha-ai-guru" 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              <div className="card animated-border" style={{ padding: '10px', display: 'inline-block', transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
                <motion.img 
                  whileHover={{ scale: 1.02 }}
                  src={aiGuruModule} 
                  alt="Odisha AI Guru Module" 
                  style={{ 
                    width: '100%', 
                    maxWidth: '450px', 
                    borderRadius: '16px', 
                    display: 'block',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                  }} 
                />
              </div>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Subjects */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 24px' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.3rem, 3vw, 2rem)', marginBottom: 32 }}>
            All <span className="gradient-text">Subjects Covered</span>
          </motion.h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {subjects.map((s, i) => (
              <motion.div key={s} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}
                whileHover={{ scale: 1.05, y: -4 }}
                className="card" style={{ padding: '12px 20px', cursor: 'pointer', fontFamily: 'Rajdhani', fontSize: 15, fontWeight: 600 }}>
                {s}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', zIndex: 1, padding: '80px 24px', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="card animated-border" style={{ maxWidth: 700, margin: '0 auto', padding: '48px 32px' }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', marginBottom: 16 }}>
              Ready to <span className="gradient-text">Transform Learning?</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, lineHeight: 1.8 }}>
              Join 1,247+ students across 30 districts of Odisha using AI-powered personalized learning.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">🎓 Register as Student</Link>
              <Link to="/register?role=teacher" className="btn btn-secondary btn-lg">👩‍🏫 Join as Teacher</Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer with glassmorphism */}
      <footer className="site-footer">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontFamily: 'Orbitron', fontSize: 24, marginBottom: 8, fontWeight: 900 }} className="gradient-text">Odisha AI Guru</div>
            <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 500 }}>Built for Smart Odisha Hackathon 2026 | Empowering every student with AI 🚀</p>
          </div>

          <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'center', padding: '16px 0', borderTop: '1px solid rgba(14,165,233,0.15)', borderBottom: '1px solid rgba(14,165,233,0.15)' }}>
            {/* Left - Team Members */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 800, fontSize: 14, color: 'var(--primary)', letterSpacing: 1.5, marginBottom: 12, textTransform: 'uppercase' }}>Team Members</div>
              {['Aditya Kumar Dash', 'Jyotirmayee Behera', 'Soumyakanta Das'].map(name => (
                <div key={name} style={{ fontFamily: 'Rajdhani', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--neon-green)', fontSize: 12, boxShadow: '0 0 10px var(--neon-green)' }}>●</span> {name}
                </div>
              ))}
            </div>

            {/* Center */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Orbitron', fontSize: 16, fontWeight: 800, color: 'var(--primary)', marginBottom: 8 }}>Designed & Built by</div>
              <div style={{ fontFamily: 'Orbitron', fontSize: 32, fontWeight: 900, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 0 10px var(--primary))' }}>OAV_Rangers</div>
            </div>

            {/* Right - Mentor */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 800, fontSize: 14, color: 'var(--secondary)', letterSpacing: 1.5, marginBottom: 12, textTransform: 'uppercase' }}>Mentored By</div>
              <div style={{ fontFamily: 'Rajdhani', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>Ayush Mohanty</div>
              <div style={{ fontSize: 14, color: 'var(--primary)', fontFamily: 'Rajdhani', fontWeight: 700 }}>Project Mentor</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: '0.5px' }}>
              CBSE • ICSE • Odisha Board • CHSE | Class 1-12 | 30 Districts Covered
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
