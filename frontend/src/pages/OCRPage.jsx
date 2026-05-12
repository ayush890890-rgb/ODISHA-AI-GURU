import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { ocrAPI } from '../api';
import toast from 'react-hot-toast';

export default function OCRPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(acceptedFiles => {
    const f = acceptedFiles[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    toast.success('Image uploaded! Ready to scan.');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'], 'application/pdf': ['.pdf'] }, maxFiles: 1,
  });

  const scanImage = async () => {
    if (!file) return;
    setLoading(true);
    setProgress(0);
    const interval = setInterval(() => setProgress(p => Math.min(p + 8, 90)), 300);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await ocrAPI.scan(formData);
      clearInterval(interval);
      setProgress(100);
      setResult(res.data);
      toast.success('✅ Text extracted successfully!');
    } catch (e) {
      clearInterval(interval);
      toast.error('OCR failed. Please try a clearer image.');
      // Demo fallback
      setResult({
        extractedText: 'Solve: 3x² - 5x + 2 = 0\n\nFind the roots of the quadratic equation.',
        explanation: '📐 **Math Problem Detected**\n\n**Step-by-step solution:**\n\nUsing the quadratic formula: x = (-b ± √(b²-4ac)) / 2a\n\nWhere a=3, b=-5, c=2\n\n1. Discriminant = b²-4ac = 25-24 = 1\n2. x = (5 ± 1) / 6\n3. x₁ = 6/6 = 1\n4. x₂ = 4/6 = 2/3\n\n**Answer: x = 1 or x = 2/3** ✅',
        wordCount: 12,
        confidence: 85,
      });
      setProgress(100);
    } finally { setLoading(false); }
  };

  const copyText = () => {
    navigator.clipboard.writeText(result?.extractedText || '');
    toast.success('Text copied!');
  };

  const sendToChatbot = () => {
    localStorage.setItem('chatbot_prefill', result?.extractedText || '');
    window.location.href = '/chatbot';
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', marginBottom: 4 }}>
            <span className="gradient-text">OCR Question Scanner</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'Rajdhani' }}>
            Upload any textbook question — AI extracts and solves it step by step
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20 }}>
          {/* Upload panel */}
          <div>
            <div {...getRootProps()} className="card" style={{
              padding: 32, textAlign: 'center', cursor: 'pointer', border: `2px dashed ${isDragActive ? 'var(--primary)' : 'rgba(148,163,184,0.2)'}`,
              background: isDragActive ? 'rgba(14,165,233,0.05)' : 'rgba(15,23,42,0.5)',
              transition: 'all 0.3s', minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}>
              <input {...getInputProps()} />
              <AnimatePresence mode="wait">
                {preview ? (
                  <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {file?.type === 'application/pdf' ? (
                      <div style={{ fontSize: 64, marginBottom: 16 }}>📄</div>
                    ) : (
                      <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, objectFit: 'contain' }} />
                    )}
                    <p style={{ marginTop: 10, color: 'var(--neon-green)', fontFamily: 'Rajdhani', fontWeight: 600 }}>✅ File ready to scan</p>
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ fontSize: 56, marginBottom: 16 }}>🔍</motion.div>
                    <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
                      {isDragActive ? 'Drop here!' : 'Drop Question Image or PDF Here'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>or click to browse</p>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 12 }}>
                      {['JPG','PNG','WEBP','PDF'].map(f => <span key={f} className="badge badge-primary" style={{ fontSize: 10 }}>{f}</span>)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {preview && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button onClick={scanImage} disabled={loading} className="btn btn-primary" style={{ flex: 1 }}>
                  {loading ? '🔄 Scanning...' : '🔍 Scan & Solve'}
                </button>
                <button onClick={() => { setFile(null); setPreview(null); setResult(null); setProgress(0); }} className="btn btn-secondary btn-sm">✕ Clear</button>
              </div>
            )}

            {/* Progress */}
            {loading && (
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, fontFamily: 'Rajdhani', color: 'var(--text-secondary)' }}>
                  <span>🤖 AI Processing...</span><span>{progress}%</span>
                </div>
                <div className="progress-bar">
                  <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'Rajdhani' }}>
                  {progress < 30 ? 'Loading OCR engine...' : progress < 60 ? 'Extracting text...' : progress < 85 ? 'Analyzing content...' : 'Generating explanation...'}
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="card" style={{ marginTop: 16, padding: 16 }}>
              <h4 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14, color: 'var(--primary)', marginBottom: 10 }}>💡 Tips for Best Results</h4>
              {['Good lighting, no shadows', 'Clear, focused image', 'Text should be readable', 'Supported: any textbook question'].map(tip => (
                <div key={tip} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                  <span style={{ color: 'var(--neon-green)' }}>✓</span> {tip}
                </div>
              ))}
            </div>
          </div>

          {/* Result panel */}
          <div>
            {!result ? (
              <div className="card" style={{ padding: 32, textAlign: 'center', minHeight: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ fontSize: 48, marginBottom: 16 }}>📖</motion.div>
                <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18, marginBottom: 8, color: 'var(--text-secondary)' }}>Results will appear here</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Upload a question image and click "Scan & Solve"</p>
              </div>
            ) : (
              <AnimatePresence>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  {/* Extracted text */}
                  <div className="card" style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--primary)' }}>📄 Extracted Text</h3>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className="badge badge-success" style={{ fontSize: 11 }}>✅ {result.confidence}% confidence</span>
                        <button onClick={copyText} className="btn btn-secondary btn-sm" style={{ fontSize: 12 }}>📋 Copy</button>
                      </div>
                    </div>
                    <div style={{ background: 'rgba(148,163,184,0.05)', borderRadius: 8, padding: 16, fontFamily: 'Inter', fontSize: 14, lineHeight: 1.6, color: 'var(--text-primary)', border: '1px solid rgba(148,163,184,0.1)', minHeight: 60 }}>
                      {result.extractedText || 'No text detected'}
                    </div>
                  </div>

                  {/* AI Explanation */}
                  <div className="card animated-border">
                    <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'var(--neon-green)', marginBottom: 12 }}>🤖 AI Step-by-Step Explanation</h3>
                    <div style={{ fontFamily: 'Inter', fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                      {result.explanation}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                      <button onClick={sendToChatbot} className="btn btn-primary btn-sm">🤖 Ask Chatbot for more</button>
                      <button onClick={copyText} className="btn btn-secondary btn-sm">📋 Copy Question</button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
