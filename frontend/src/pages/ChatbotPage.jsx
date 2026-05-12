import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';

// Built-in local AI — works without backend
const LOCAL_AI = {
  greet: ['hello','hi','hey','namaste','helo'],
  math: ['math','equation','algebra','calculus','quadratic','formula','solve','trigonometry','geometry','fraction','decimal','percentage','area','volume','perimeter'],
  science: ['science','physics','chemistry','biology','photosynthesis','newton','atom','cell','dna','element','reaction','force','energy','gravity','mitosis'],
  english: ['english','grammar','essay','metaphor','poem','poetry','comprehension','tense','verb','noun','adjective','literature','writing'],
  social: ['history','geography','civics','economics','dandi','gandhi','revolution','democracy','parliament','constitution','river','mountain','continent'],
  computer: ['computer','python','java','algorithm','loop','array','program','code','html','css','database','internet','software','hardware','ai'],
  odia: ['odia','odisha','oriya','ଓଡ଼ିଆ'],
};

const ANSWERS = {
  greet: `🙏 Namaste! I'm **Odisha AI Guru** — your personal AI study companion!\n\nI can help you with:\n📐 Mathematics • 🔬 Science • 📚 English\n🗺️ Social Science • 💻 Computer Science • 🌏 Odia\n\nAsk me any academic question! 🚀`,
  quadratic: `📐 **Quadratic Formula**\n\nFor ax² + bx + c = 0:\n\n**x = (−b ± √(b²−4ac)) / 2a**\n\n**Example:** Solve x² − 5x + 6 = 0\n• a=1, b=−5, c=6\n• x = (5 ± √(25−24)) / 2\n• x = (5 ± 1) / 2\n• **x = 3 or x = 2** ✅\n\n**Discriminant (b²−4ac):**\n• > 0 → two real roots\n• = 0 → one root\n• < 0 → no real roots`,
  photosynthesis: `🌱 **Photosynthesis**\n\n**Equation:**\n6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂\n\n**What happens:**\n1. Leaves absorb sunlight via chlorophyll\n2. CO₂ enters through stomata\n3. Water is absorbed by roots\n4. Glucose (food) + Oxygen are produced\n\n**Where:** Chloroplasts (grana + stroma)\n**Types:** Light reactions & Calvin Cycle`,
  newton: `⚡ **Newton's Laws of Motion**\n\n**1st Law (Inertia):**\nAn object stays at rest or in motion unless a force acts on it.\n\n**2nd Law (F = ma):**\nForce = Mass × Acceleration\n\n**3rd Law (Action-Reaction):**\nEvery action has an equal and opposite reaction.\n\n**Example:** Rocket propulsion uses the 3rd law! 🚀`,
  dna: `🧬 **DNA (Deoxyribonucleic Acid)**\n\n**Structure:** Double helix — two strands wound together\n**Building blocks:** Nucleotides (Sugar + Phosphate + Base)\n**Bases:** Adenine(A), Thymine(T), Guanine(G), Cytosine(C)\n**Pairing:** A-T and G-C\n\n**Functions:**\n• Stores genetic information\n• Controls protein synthesis\n• Passes traits to offspring\n\n**Location:** Nucleus of cells`,
  python_loop: `💻 **Loops in Python**\n\n**For Loop:**\n\`\`\`python\nfor i in range(5):\n    print(i)  # prints 0,1,2,3,4\n\`\`\`\n\n**While Loop:**\n\`\`\`python\ni = 0\nwhile i < 5:\n    print(i)\n    i += 1\n\`\`\`\n\n**Loop through list:**\n\`\`\`python\nfruits = ['apple','mango','banana']\nfor fruit in fruits:\n    print(fruit)\n\`\`\``,
  dandi: `🇮🇳 **The Dandi March (Salt March)**\n\n**Date:** March 12 – April 6, 1930\n**Leader:** Mahatma Gandhi\n**Distance:** 241 miles (388 km)\n\n**Why:** British imposed heavy tax on salt. Gandhi broke this law by making salt at Dandi beach.\n\n**Impact:**\n• Sparked Civil Disobedience Movement\n• Inspired freedom fighters across Odisha and the nation\n• Showed power of non-violent protest\n• Led to Gandhi-Irwin Pact (1931)`,
  grammar_metaphor: `📚 **Metaphor (Figure of Speech)**\n\n**Definition:** A direct comparison between two unlike things WITHOUT using "like" or "as"\n\n**Examples:**\n• "Life is a journey"\n• "Time is money"\n• "The world is a stage"\n• "He has a heart of stone"\n\n**Simile vs Metaphor:**\n• Simile: "She is LIKE a star" (uses like/as)\n• Metaphor: "She IS a star" (direct)\n\n**Tips for exam:** Look for "is/are/was/were" connecting two different things`,
  cell: `🔬 **The Cell — Basic Unit of Life**\n\n**Types:**\n• **Prokaryotic** — no nucleus (bacteria)\n• **Eukaryotic** — has nucleus (plants, animals)\n\n**Key Organelles:**\n• **Nucleus** — control center (DNA)\n• **Mitochondria** — powerhouse (ATP energy)\n• **Ribosome** — protein synthesis\n• **Cell Membrane** — controls entry/exit\n• **Chloroplast** — photosynthesis (plants only)\n• **Cell Wall** — rigid support (plants only)`,
  math_general: `📐 **Mathematics Help**\n\nI can help you with:\n• **Algebra:** Equations, Polynomials, Quadratics\n• **Geometry:** Area, Perimeter, Volume, Angles\n• **Trigonometry:** sin, cos, tan, Pythagoras\n• **Statistics:** Mean, Median, Mode, Probability\n• **Calculus:** Derivatives, Integrals (Class 12)\n\n**Try asking:**\n• "Explain the quadratic formula"\n• "How to find area of a circle?"\n• "What is Pythagoras theorem?"`,
  default: `🤖 **I'm here to help with your studies!**\n\nI can explain topics in:\n📐 **Math** — Algebra, Geometry, Calculus\n🔬 **Science** — Physics, Chemistry, Biology\n📚 **English** — Grammar, Literature, Writing\n🗺️ **Social Science** — History, Geography, Civics\n💻 **Computer Science** — Python, Algorithms\n🌏 **Odia/Hindi** — Language & Literature\n\n**Try asking:**\n• "Explain photosynthesis"\n• "Solve quadratic formula"\n• "What is Newton's law?"\n• "Explain loops in Python"`,
};

function getLocalResponse(message, history = []) {
  const msg = message.toLowerCase();
  
  const lastAiMsg = history.length > 0 ? [...history].reverse().find(m => m.role === 'assistant')?.content : null;
  const preventRepeat = (newResponse, altResponse) => newResponse === lastAiMsg ? altResponse : newResponse;

  if (LOCAL_AI.greet.some(w => msg.includes(w)) && msg.length < 20) return preventRepeat(ANSWERS.greet, "How can I help you with your studies today? 📚");
  if (msg.includes('quadratic') || msg.includes('quadratic formula')) return preventRepeat(ANSWERS.quadratic, "Would you like me to explain the discriminant part of the quadratic formula in more detail?");
  if (msg.includes('photosynthesis')) return preventRepeat(ANSWERS.photosynthesis, "What part of photosynthesis would you like to know more about? The light reactions or the dark reactions?");
  if (msg.includes('newton') || (msg.includes('law') && msg.includes('motion'))) return preventRepeat(ANSWERS.newton, "Which of Newton's laws would you like an example for?");
  if (msg.includes('dna') || msg.includes('deoxyribonucleic')) return preventRepeat(ANSWERS.dna, "Did you know human DNA is 99.9% identical? Ask me more about genetic traits!");
  if ((msg.includes('loop') || msg.includes('for loop') || msg.includes('while')) && (msg.includes('python') || msg.includes('code') || msg.includes('program'))) return preventRepeat(ANSWERS.python_loop, "Loops are powerful! Would you like an example of a nested loop?");
  if (msg.includes('dandi') || msg.includes('salt march')) return preventRepeat(ANSWERS.dandi, "The Dandi March was a turning point. Ask me about the Civil Disobedience Movement!");
  if (msg.includes('metaphor') || (msg.includes('figure') && msg.includes('speech'))) return preventRepeat(ANSWERS.grammar_metaphor, "Can you try writing a metaphor now? I'll check it for you!");
  if (msg.includes('cell') && (msg.includes('bio') || msg.includes('organelle') || msg.includes('nucleus'))) return preventRepeat(ANSWERS.cell, "Which cell organelle is the most interesting to you? I can explain its specific function.");
  if (msg.includes('photosynthesis') || msg.includes('plant food')) return preventRepeat(ANSWERS.photosynthesis, "Plants are amazing factories! Ask me about chloroplasts.");
  if (LOCAL_AI.math.some(w => msg.includes(w))) return preventRepeat(ANSWERS.math_general, "Math is all about practice. Want me to generate a simple math problem for you?");
  if (LOCAL_AI.science.some(w => msg.includes(w))) return preventRepeat(`🔬 Great science question! For "${message}":\n\nThis topic is covered in your science curriculum. Key points to remember:\n• Understand the basic definition first\n• Learn the formula or process step-by-step\n• Practice with examples\n\nAsk me more specifically, e.g.:\n• "Explain photosynthesis"\n• "What is Newton's law?"\n• "What is an atom?"`, "I can explain Physics, Chemistry, or Biology concepts. What's on your mind?");
  if (LOCAL_AI.computer.some(w => msg.includes(w))) return preventRepeat(`💻 Great computer science question!\n\nFor "${message}":\n\nKey concepts to understand:\n• Break the problem into smaller parts\n• Understand the logic/algorithm first\n• Write pseudocode before actual code\n\nAsk more specifically:\n• "Explain loops in Python"\n• "What is an algorithm?"\n• "How does the internet work?"`, "Coding takes logical thinking! Should we break down an algorithm?");
  if (LOCAL_AI.social.some(w => msg.includes(w))) return preventRepeat(`🗺️ Good social science question!\n\nFor "${message}":\n\nStudy approach:\n• Remember dates, names, and events\n• Understand cause and effect\n• Use maps for geography topics\n• Connect to current events\n\nTry asking: "What was the Dandi March?" or "Explain democracy"`, "History and Geography are fascinating. Want to know a fun historical fact about Odisha?");
  
  return preventRepeat(ANSWERS.default, "I'm ready for your next question! Ask me about any subject. 🚀");
}

const SUBJECT_BUTTONS = [
  { label: '📐 Quadratic', prompt: 'Explain the quadratic formula with examples' },
  { label: '🌱 Photosynthesis', prompt: 'What is photosynthesis?' },
  { label: '⚡ Newton Laws', prompt: "Explain Newton's laws of motion" },
  { label: '🧬 DNA', prompt: 'What is DNA and how does it work?' },
  { label: '💻 Python Loops', prompt: 'Explain loops in Python with examples' },
  { label: '🇮🇳 Dandi March', prompt: 'What was the Dandi March?' },
  { label: '📚 Metaphor', prompt: 'Explain metaphor with examples' },
  { label: '🔬 Cell Biology', prompt: 'Explain the cell and its organelles' },
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: '🙏 Namaste! I\'m Odisha AI Guru — your AI study companion!\n\nI can help you with:\n📐 Mathematics • 🔬 Science • 📚 English\n🗺️ Social Science • 💻 Computer Science • 🌏 Odia & Hindi\n\nAsk me any academic question, or upload an image! 🚀',
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition 
    ? new (window.SpeechRecognition || window.webkitSpeechRecognition)() 
    : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = preferredLanguage === 'Odia' ? 'or-IN' : 'en-IN';
    recognition.interimResults = false;
  }

  const startListening = () => {
    if (!recognition) return toast.error("Speech recognition not supported in this browser.");
    setIsListening(true);
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      sendMessage(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return toast.error('Image must be less than 5MB');
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg && !selectedImage) return;
    
    const currentImage = selectedImage;
    setInput('');
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    setMessages(m => [...m, { role: 'user', content: msg, image: currentImage }]);
    setLoading(true);

    let response = null;
    
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000); // 30s timeout
      const res = await fetch('http://localhost:5000/api/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ 
          message: msg, 
          imageBase64: currentImage, 
          sessionId: `s_${Date.now()}`,
          preferredLanguage 
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        response = data.response;
      }
    } catch (_) { /* use local AI */ }

    if (!response) response = getLocalResponse(msg, messages);

    // Simulate typing delay for natural feel
    await new Promise(r => setTimeout(r, 600));
    setMessages(m => [...m, { role: 'assistant', content: response }]);
    setLoading(false);
  };

  const clearChat = () => setMessages([{ role: 'assistant', content: '🔄 Chat cleared! Ask me anything academic! 📚' }]);

  const isUser = (role) => role === 'user';

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 860, margin: '0 auto', height: 'calc(100vh - 112px)', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 3, repeat: Infinity }}
              style={{ width: 42, height: 42, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: 'var(--shadow-neon)' }}>🤖</motion.div>
            <div>
              <h1 style={{ fontFamily: 'Orbitron', fontSize: 17, fontWeight: 700 }}><span className="gradient-text">AI Study Buddy</span></h1>
              <div style={{ fontSize: 12, color: 'var(--neon-green)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span className="status-dot status-online" />  Powered by Gemini API 🚀
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', background: 'rgba(148,163,184,0.08)', borderRadius: 10, padding: 3, border: '1px solid var(--border-glow)' }}>
              {['English', 'Odia'].map(lang => (
                <button 
                  key={lang}
                  onClick={() => setPreferredLanguage(lang)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    border: 'none',
                    fontSize: 11,
                    fontFamily: 'Rajdhani',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: preferredLanguage === lang ? 'var(--gradient-primary)' : 'transparent',
                    color: preferredLanguage === lang ? 'white' : 'var(--text-secondary)',
                    transition: '0.3s'
                  }}
                >
                  {lang}
                </button>
              ))}
            </div>
            <button onClick={clearChat} className="btn btn-secondary btn-sm">🗑️ Clear Chat</button>
          </div>
        </div>

        {/* Subject quick buttons */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6, marginBottom: 10, scrollbarWidth: 'none' }}>
          {SUBJECT_BUTTONS.map(b => (
            <button key={b.label} onClick={() => sendMessage(b.prompt)} disabled={loading}
              style={{ padding: '6px 11px', borderRadius: 20, border: '1px solid rgba(14,165,233,0.3)', background: 'rgba(14,165,233,0.08)', color: 'var(--primary)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
              {b.label}
            </button>
          ))}
        </div>

        {/* Messages area */}
        <div className="glass" style={{ flex: 1, overflowY: 'auto', padding: '16px', marginBottom: 12, minHeight: 0 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', justifyContent: isUser(msg.role) ? 'flex-end' : 'flex-start', marginBottom: 14 }}>
              {!isUser(msg.role) && (
                <div style={{ width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🤖</div>
              )}
              <div style={{
                maxWidth: '78%', padding: '10px 14px',
                borderRadius: isUser(msg.role) ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                background: isUser(msg.role) ? 'var(--gradient-primary)' : 'var(--card-bg)',
                border: isUser(msg.role) ? 'none' : '1px solid var(--border-glow)',
                color: isUser(msg.role) ? '#ffffff' : 'var(--text-primary)',
                fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap',
              }}>
                {msg.image && (
                  <div style={{ marginBottom: 8, borderRadius: 8, overflow: 'hidden' }}>
                    <img src={msg.image} alt="Uploaded" style={{ maxWidth: '100%', maxHeight: 200, objectFit: 'cover' }} />
                  </div>
                )}
                {msg.content}
              </div>
              {isUser(msg.role) && (
                <div style={{ width: 30, height: 30, background: 'rgba(139,92,246,0.3)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>👤</div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div>
              <div style={{ padding: '10px 16px', background: 'var(--card-bg)', border: '1px solid var(--border-glow)', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: 5 }}>
                {[0, 1, 2].map(i => (
                  <motion.div key={i} animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, delay: i * 0.15, repeat: Infinity }}
                    style={{ width: 7, height: 7, background: 'var(--primary)', borderRadius: '50%' }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-glow)', borderRadius: 16, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {selectedImage && (
            <div style={{ position: 'relative', width: 60, height: 60, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-glow)' }}>
              <img src={selectedImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button onClick={removeImage} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} style={{ display: 'none' }} />
            <button onClick={() => fileInputRef.current?.click()} className="btn" style={{ padding: '10px', background: 'rgba(148,163,184,0.1)', color: 'var(--text-primary)', borderRadius: '50%', width: 40, height: 40, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              📷
            </button>
            <button 
              onClick={startListening} 
              className="btn" 
              style={{ 
                padding: '10px', 
                background: isListening ? 'var(--gradient-danger)' : 'rgba(148,163,184,0.1)', 
                color: isListening ? 'white' : 'var(--text-primary)', 
                borderRadius: '50%', 
                width: 40, 
                height: 40, 
                flexShrink: 0, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                boxShadow: isListening ? '0 0 10px rgba(244,63,94,0.4)' : 'none'
              }}>
              {isListening ? '🛑' : '🎤'}
            </button>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask an academic question or upload an image..."
              className="input-field"
              style={{ flex: 1, background: 'rgba(148,163,184,0.06)', border: '1px solid rgba(148,163,184,0.15)' }}
              autoFocus
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || (!input.trim() && !selectedImage)}
              className="btn btn-primary btn-sm"
              style={{ flexShrink: 0, padding: '10px 18px', opacity: loading || (!input.trim() && !selectedImage) ? 0.5 : 1 }}>
              {loading ? '⏳' : '🚀 Send'}
            </button>
          </div>
        </div>
        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 6, fontFamily: 'Rajdhani' }}>
          🤖 AI works offline • Educational topics only • CBSE • ICSE • Odisha Board
        </p>
      </div>
    </DashboardLayout>
  );
}
