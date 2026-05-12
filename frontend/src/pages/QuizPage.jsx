import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { quizAPI } from '../api';
import toast from 'react-hot-toast';

// Data structures for cascading dropdowns
const BOARDS = ['CBSE', 'ICSE', 'Odisha Board (CHSE)', 'Odisha Board (HSC)'];
const CLASSES = Array.from({length: 12}, (_, i) => `Class ${i + 1}`);
const SUBJECTS = {
  'Primary': ['Mathematics', 'EVS', 'English', 'Hindi', 'Odia'],
  'Middle': ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi', 'Odia', 'Computer Science'],
  'Secondary': ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'History', 'Geography', 'Computer Science', 'Odia']
};
// Chapters are now fetched dynamically and cached to prevent Gemini 429 Rate Limits
const chapterCache = {};


function getSubjectCategory(cls) {
  const c = parseInt(cls.replace('Class ', ''));
  if (c <= 5) return 'Primary';
  if (c <= 8) return 'Middle';
  return 'Secondary';
}

function TimerRing({ timeLeft, maxTime }) {
  const pct = timeLeft / maxTime;
  const r = 36, c = 2 * Math.PI * r;
  const dash = pct * c;
  const color = pct > 0.5 ? '#10b981' : pct > 0.25 ? '#eab308' : '#f43f5e';
  return (
    <div style={{ position: 'relative', width: 90, height: 90 }}>
      <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="6" />
        <circle cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${dash} ${c}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s linear, stroke 0.5s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Orbitron', fontSize: 18, fontWeight: 700, color }}>{timeLeft}s</div>
    </div>
  );
}

export default function QuizPage() {
  const [phase, setPhase] = useState('setup'); // setup, quiz, result
  
  // Setup State
  const [board, setBoard] = useState('CBSE');
  const [cls, setCls] = useState('Class 10');
  const [subject, setSubject] = useState('Mathematics');
  const [chapter, setChapter] = useState('');
  const [chapters, setChapters] = useState([]);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [level, setLevel] = useState(2); // 1 = Easy (50), 2 = Moderate (100), 3 = Advanced AI (200)
  
  // Quiz State
  const [sessionId, setSessionId] = useState(null);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [stats, setStats] = useState({ correct: 0, wrong: 0, accuracySoFar: 0 });
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [maxTime, setMaxTime] = useState(30);
  const [loading, setLoading] = useState(false);
  
  // Hints
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  const timerRef = useRef(null);

  // Auto-update subjects based on class
  useEffect(() => {
    const cat = getSubjectCategory(cls);
    const availableSubjects = SUBJECTS[cat];
    if (!availableSubjects.includes(subject)) {
      setSubject(availableSubjects[0]);
    }
  }, [cls]);

  // Fetch chapters from Gemini when Board/Class/Subject changes
  useEffect(() => {
    const fetchChapters = async () => {
      const cacheKey = `${board}-${cls}-${subject}`;
      if (chapterCache[cacheKey]) {
        setChapters(chapterCache[cacheKey]);
        if (!chapterCache[cacheKey].includes(chapter)) {
          setChapter(chapterCache[cacheKey][0]);
        }
        return;
      }

      setLoadingChapters(true);
      try {
        const res = await quizAPI.getChapters({ board, className: cls, subject });
        if (res.data.success && res.data.chapters.length > 0) {
          chapterCache[cacheKey] = res.data.chapters;
          setChapters(res.data.chapters);
          if (!res.data.chapters.includes(chapter)) {
            setChapter(res.data.chapters[0]);
          }
        } else {
          setChapters(['General Concepts']);
          setChapter('General Concepts');
        }
      } catch (e) {
        console.error("Error fetching chapters:", e);
        setChapters(['General Concepts']);
        setChapter('General Concepts');
      } finally {
        setLoadingChapters(false);
      }
    };
    
    // Add a slight debounce to prevent rapid firing
    const timeoutId = setTimeout(() => fetchChapters(), 300);
    return () => clearTimeout(timeoutId);
  }, [board, cls, subject]);

  const startTimer = (limit) => {
    setTimeLeft(limit);
    setMaxTime(limit);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleAnswer('__TIMEOUT__');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const startQuiz = async () => {
    setLoading(true);
    
    // Determine totalQs based on level
    let totalQs = 50;
    if (level === 2) totalQs = 100;
    if (level === 3) totalQs = 200;

    try {
      const res = await quizAPI.startQuiz({ 
        board, 
        className: cls, 
        subject, 
        chapter, 
        level, 
        totalQuestions: totalQs 
      });
      
      if (res.data.success) {
        setSessionId(res.data.sessionId);
        setQuestion(res.data.question);
        setPhase('quiz');
        setSelected(null);
        setFeedback(null);
        setHint(null);
        setStats({ correct: 0, wrong: 0, accuracySoFar: 0 });
        startTimer(res.data.question.timeLimit || 30);
      }
    } catch (e) { 
      toast.error(e.response?.data?.message || 'Error generating AI Quiz. Try again.'); 
    } finally {
      setLoading(false);
    }
  };

  const fetchHint = async () => {
    if (hint || hintLoading) return;
    setHintLoading(true);
    try {
      const res = await quizAPI.getHint({ sessionId });
      setHint(res.data.hint);
    } catch (e) {
      toast.error('Failed to get hint');
    } finally {
      setHintLoading(false);
    }
  };

  const handleAnswer = async (answer) => {
    if (selected) return;
    if (!sessionId) return;
    
    clearInterval(timerRef.current);
    setSelected(answer);
    setLoading(true);

    try {
      const res = await quizAPI.submitAnswer({ sessionId, answer, timeTaken: maxTime - timeLeft });
      if (res.data.isComplete) {
        setResult(res.data.result);
        setPhase('result');
      } else {
        setFeedback({ 
          isCorrect: res.data.isCorrect, 
          explanation: res.data.explanation, 
          correctAnswer: res.data.correctAnswer 
        });
        setStats(res.data.stats || stats);
        
        setTimeout(() => {
          setQuestion(res.data.question);
          setSelected(null);
          setFeedback(null);
          setHint(null);
          startTimer(res.data.question.timeLimit || 30);
        }, 3000); // Give user 3 seconds to read the explanation
      }
    } catch (e) {
      toast.error('Error submitting answer');
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 800, margin: '0 auto', paddingBottom: 40 }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', marginBottom: 4 }}>
            <span className="gradient-text">AI Adaptive Quiz Engine</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontFamily: 'Rajdhani' }}>
            Powered by Gemini. Dynamic syllabus-based questions.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="card animated-border" style={{ padding: 36 }}>
                <h2 style={{ fontFamily: 'Rajdhani', fontSize: 22, fontWeight: 700, marginBottom: 24, color: 'var(--primary)' }}>Select Quiz Parameters</h2>
                <div style={{ display: 'grid', gap: 24 }}>
                  
                  {/* Board and Class */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13 }}>BOARD</label>
                      <select className="form-input" value={board} onChange={e => setBoard(e.target.value)}>
                        {BOARDS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13 }}>CLASS</label>
                      <select className="form-input" value={cls} onChange={e => setCls(e.target.value)}>
                        {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Subject and Chapter */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13 }}>SUBJECT</label>
                      <select className="form-input" value={subject} onChange={e => setSubject(e.target.value)}>
                        {SUBJECTS[getSubjectCategory(cls)]?.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13 }}>CHAPTER / TOPIC</label>
                      <select className="form-input" value={chapter} onChange={e => setChapter(e.target.value)} disabled={loadingChapters}>
                        {loadingChapters ? (
                          <option>Loading chapters via AI...</option>
                        ) : (
                          chapters.map(c => <option key={c} value={c}>{c}</option>)
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Difficulty Levels */}
                  <div>
                    <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13 }}>AI DIFFICULTY & LENGTH</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                      {[
                        { val: 1, title: 'LEVEL 1', desc: 'Easy • 50 Questions' },
                        { val: 2, title: 'LEVEL 2', desc: 'Moderate • 100 Questions' },
                        { val: 3, title: 'LEVEL 3', desc: 'Advanced AI • 200 Questions' }
                      ].map(l => (
                        <div key={l.val} onClick={() => setLevel(l.val)}
                          style={{
                            padding: '16px', borderRadius: 12, border: `2px solid ${level === l.val ? 'var(--primary)' : 'rgba(148,163,184,0.1)'}`,
                            background: level === l.val ? 'rgba(14,165,233,0.1)' : 'rgba(148,163,184,0.05)',
                            cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center'
                          }}>
                          <div style={{ fontFamily: 'Orbitron', fontWeight: 700, color: level === l.val ? 'var(--primary)' : 'var(--text-primary)', marginBottom: 4 }}>{l.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button onClick={startQuiz} disabled={loading} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }}>
                    {loading ? '🤖 Generating AI Quiz...' : '🚀 Start AI Quiz'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'quiz' && question && (
            <motion.div key="quiz" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              {/* Quiz header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
                <TimerRing timeLeft={timeLeft} maxTime={maxTime} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">Q {question.number}/{question.total}</span>
                    <span className={`badge ${question.difficulty === 'hard' ? 'badge-danger' : question.difficulty === 'medium' ? 'badge-warning' : 'badge-success'}`} style={{ textTransform: 'capitalize' }}>
                      {question.difficulty} difficulty
                    </span>
                    <span className="badge badge-purple">{question.topic}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(question.number / question.total) * 100}%` }} />
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Orbitron', fontSize: 18, color: 'var(--neon-green)' }}>{stats.correct}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Rajdhani' }}>Correct</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Orbitron', fontSize: 18, color: 'var(--neon-pink)' }}>{stats.wrong}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Rajdhani' }}>Wrong</div>
                </div>
              </div>

              {/* Question card */}
              <div className="card animated-border" style={{ padding: 32, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
                  <h2 style={{ fontFamily: 'Inter', fontSize: 'clamp(16px, 2.5vw, 20px)', lineHeight: 1.6, color: 'var(--text-primary)', flex: 1 }}>
                    {question.text}
                  </h2>
                  <button onClick={fetchHint} disabled={hintLoading || hint || selected} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13, height: 'auto', marginLeft: 16 }}>
                    {hintLoading ? '🤔 Thinking...' : '💡 AI Hint'}
                  </button>
                </div>
                
                {/* AI Hint Box */}
                <AnimatePresence>
                  {hint && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: 20 }}>
                      <div style={{ padding: '12px 16px', background: 'rgba(168, 85, 247, 0.1)', borderLeft: '4px solid #a855f7', borderRadius: '0 8px 8px 0', color: 'var(--text-secondary)', fontSize: 14 }}>
                        <strong style={{ color: '#a855f7' }}>AI Tutor Hint:</strong> {hint}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div style={{ display: 'grid', gap: 12 }}>
                  {question.options?.map((opt, i) => {
                    const isSelected = selected === opt;
                    const isCorrect = feedback && opt === feedback.correctAnswer;
                    const isWrong = feedback && isSelected && !feedback.isCorrect;
                    
                    let bgColor = 'rgba(148,163,184,0.04)';
                    let borderColor = 'rgba(148,163,184,0.15)';
                    let textColor = 'var(--text-primary)';
                    let iconBg = 'rgba(148,163,184,0.1)';
                    
                    if (isCorrect) {
                      bgColor = 'rgba(16,185,129,0.1)';
                      borderColor = 'var(--neon-green)';
                      textColor = 'var(--neon-green)';
                      iconBg = 'var(--neon-green)';
                    } else if (isWrong) {
                      bgColor = 'rgba(244,63,94,0.1)';
                      borderColor = 'var(--neon-pink)';
                      textColor = 'var(--neon-pink)';
                      iconBg = 'var(--neon-pink)';
                    } else if (isSelected) {
                      bgColor = 'rgba(14,165,233,0.1)';
                      borderColor = 'var(--primary)';
                      iconBg = 'var(--primary)';
                    }

                    return (
                      <motion.button key={opt} whileHover={!selected ? { x: 4 } : {}} whileTap={!selected ? { scale: 0.98 } : {}}
                        onClick={() => !selected && handleAnswer(opt)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderRadius: 12, border: `1px solid ${borderColor}`,
                          background: bgColor, cursor: selected ? 'default' : 'pointer', textAlign: 'left', width: '100%', color: textColor,
                          fontFamily: 'Inter', fontSize: 16, transition: 'all 0.3s',
                        }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0, color: (isCorrect || isWrong || isSelected) ? 'white' : 'var(--text-muted)' }}>
                          {isCorrect ? '✓' : isWrong ? '✗' : ['A','B','C','D'][i]}
                        </div>
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* AI Explanation Feedback */}
              <AnimatePresence>
                {feedback && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ padding: '20px', borderRadius: 12, background: feedback.isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)', border: `1px solid ${feedback.isCorrect ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}`, marginBottom: 16, fontFamily: 'Rajdhani', fontSize: 16, lineHeight: 1.6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontWeight: 700, color: feedback.isCorrect ? 'var(--neon-green)' : 'var(--neon-pink)' }}>
                       {feedback.isCorrect ? '✨ Brilliant!' : '💡 Learning Opportunity'}
                    </div>
                    {feedback.explanation}
                    {loading && !feedback.isComplete && (
                      <div style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                        <span className="spinner" style={{ width: 12, height: 12, display: 'inline-block', marginRight: 8 }}></span>
                        Loading next question...
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {phase === 'result' && result && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="card animated-border" style={{ padding: 40, textAlign: 'center' }}>
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} style={{ fontSize: 60, marginBottom: 20 }}>
                  {result.score >= 80 ? '🏆' : result.score >= 60 ? '👍' : '💪'}
                </motion.div>
                <h2 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', marginBottom: 8 }}>
                  <span className="gradient-text">Quiz Complete!</span>
                </h2>
                <div style={{ fontFamily: 'Orbitron', fontSize: 48, fontWeight: 900, color: result.score >= 70 ? 'var(--neon-green)' : result.score >= 50 ? 'var(--neon-yellow)' : 'var(--neon-pink)', marginBottom: 24 }}>
                  {result.score}%
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16, maxWidth: 500, margin: '0 auto 28px' }}>
                  {[
                    { label: 'Correct', value: result.correctAnswers, color: 'var(--neon-green)', icon: '✅' },
                    { label: 'Wrong', value: result.wrongAnswers, color: 'var(--neon-pink)', icon: '❌' },
                    { label: 'Accuracy', value: `${result.accuracy}%`, color: 'var(--primary)', icon: '🎯' },
                    { label: 'XP Earned', value: `+${result.xpEarned}`, color: 'var(--neon-yellow)', icon: '⚡' },
                  ].map(s => (
                    <div key={s.label} className="stat-card" style={{ textAlign: 'center', padding: 16 }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
                      <div style={{ fontFamily: 'Orbitron', fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'Rajdhani' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                
                {/* AI Recommendation */}
                <div style={{ background: 'rgba(14,165,233,0.05)', borderRadius: 12, padding: '24px', marginBottom: 32, border: '1px solid rgba(14,165,233,0.2)', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Orbitron', fontWeight: 700, fontSize: 16, color: 'var(--primary)', marginBottom: 12 }}>
                    🤖 AI PERFORMANCE ANALYSIS
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.6 }}>{result.aiRecommendation}</p>
                </div>
                
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button onClick={() => setPhase('setup')} className="btn btn-primary btn-lg" style={{ minWidth: 200 }}>
                    🔄 Play Again
                  </button>
                  <button onClick={() => window.location.href = '/student'} className="btn btn-secondary btn-lg" style={{ minWidth: 200 }}>
                    🏠 Back to Dashboard
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
