import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 'name', question: "Welcome to Odisha AI Guru! I'm your Study Buddy. To get started, what is your full name?", field: 'name' },
  { id: 'school', question: "Great! Which school do you study in?", field: 'school' },
  { id: 'district', question: "And which district is your school located in?", field: 'district' },
  { id: 'block', question: "Thank you! What is the name of your Block?", field: 'block' },
  { id: 'weakAreas', question: "Almost done! Which subjects or topics do you find most difficult?", field: 'weakAreas' },
  { id: 'finish', question: "Perfect! I'm now generating your personalized AI Study Timetable and Analysis PDF. Give me a moment...", field: null }
];

export default function VoiceAssistant() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState({});
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const chatEndRef = useRef(null);

  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition 
    ? new (window.SpeechRecognition || window.webkitSpeechRecognition)() 
    : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
  }

  useEffect(() => {
    if (isOpen && chatHistory.length === 0) {
      speak(STEPS[0].question);
      setChatHistory([{ type: 'bot', text: STEPS[0].question }]);
    }
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!recognition) return toast.error("Speech recognition not supported in this browser.");
    setIsListening(true);
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      handleUserResponse(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
  };

  const handleUserResponse = async (text) => {
    const newHistory = [...chatHistory, { type: 'user', text }];
    setChatHistory(newHistory);

    const field = STEPS[currentStep].field;
    const updatedResponses = { ...responses, [field]: text };
    setResponses(updatedResponses);

    if (currentStep < STEPS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      
      const botText = STEPS[nextStep].question;
      setTimeout(() => {
        setChatHistory(prev => [...prev, { type: 'bot', text: botText }]);
        speak(botText);
        
        if (nextStep === STEPS.length - 1) {
          generateTimetable(updatedResponses);
        }
      }, 1000);
    }
  };

  const generateTimetable = async (data) => {
    setIsGenerating(true);
    try {
      const prompt = `Generate a personalized 7-day study timetable and academic analysis for a student with the following details:
        Name: ${data.name}
        School: ${data.school}
        District: ${data.district}
        Block: ${data.block}
        Weak Areas: ${data.weakAreas}
        Current Class: ${user?.class || '10th'}
        Board: ${user?.board || 'Odisha Board'}
        
        Return the response in a structured text format suitable for a professional report.`;

      const apiKey = localStorage.getItem('token'); // Use existing token for AI generation
      const res = await fetch('http://localhost:5000/api/chatbot/message', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({ message: prompt })
      });
      const json = await res.json();
      
      if (json.success) {
        const analysisText = json.response;
        downloadPDF(data, analysisText);
        setChatHistory(prev => [...prev, { type: 'bot', text: "Your Personalized AI Timetable and Analysis PDF has been downloaded successfully! 🚀" }]);
        speak("Your Personalized AI Timetable and Analysis PDF has been downloaded successfully!");
      }
    } catch (err) {
      toast.error("Failed to generate AI analysis.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = (data, analysisText) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(14, 165, 233);
    doc.text('Odisha AI Guru - Academic Analysis', 20, 20);
    
    doc.setFontSize(14);
    doc.setTextColor(33, 41, 55);
    doc.text(`Student Name: ${data.name}`, 20, 35);
    doc.text(`School: ${data.school}`, 20, 42);
    doc.text(`District: ${data.district} | Block: ${data.block}`, 20, 49);
    doc.text(`Class: ${user?.class || '10th'} | Board: ${user?.board || 'Odisha Board'}`, 20, 56);
    doc.text(`Weak Areas: ${data.weakAreas}`, 20, 63);
    
    doc.line(20, 68, 190, 68);
    
    doc.setFontSize(12);
    doc.text('AI GENERATED ANALYSIS & TIMETABLE:', 20, 78);
    
    const splitText = doc.splitTextToSize(analysisText, 170);
    doc.text(splitText, 20, 88);
    
    doc.save(`Odisha_AI_Guru_Timetable_${data.name.replace(/ /g, '_')}.pdf`);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'var(--gradient-primary)',
          border: 'none',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-neon)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 30,
          color: 'white'
        }}
      >
        {isOpen ? '✖' : '🤖'}
      </motion.button>

      {/* Chat Interface Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="glass-dark animated-border"
            style={{
              position: 'fixed',
              bottom: 100,
              right: 24,
              width: 380,
              height: 500,
              zIndex: 999,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-card)',
              padding: 0
            }}
          >
            {/* Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glow)', background: 'rgba(14,165,233,0.1)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
              <div>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16 }}>Odisha AI Buddy</div>
                <div style={{ fontSize: 11, color: 'var(--neon-green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, background: 'var(--neon-green)', borderRadius: '50%', display: 'inline-block' }}></span>
                  Online & Active
                </div>
              </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {chatHistory.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: msg.type === 'bot' ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{
                    alignSelf: msg.type === 'bot' ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    padding: '10px 14px',
                    borderRadius: msg.type === 'bot' ? '2px 14px 14px 14px' : '14px 14px 2px 14px',
                    background: msg.type === 'bot' ? 'rgba(30,41,59,0.9)' : 'var(--gradient-primary)',
                    color: 'white',
                    fontSize: 14,
                    fontFamily: 'Inter',
                    lineHeight: 1.5,
                    border: msg.type === 'bot' ? '1px solid var(--border-glow)' : 'none'
                  }}
                >
                  {msg.text}
                </motion.div>
              ))}
              {isGenerating && (
                <div style={{ alignSelf: 'flex-start', padding: 10, background: 'rgba(30,41,59,0.5)', borderRadius: 8 }}>
                  <span className="animate-spin" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></span>
                  <span style={{ fontSize: 12, marginLeft: 8, color: 'var(--text-secondary)' }}>AI is analyzing your profile...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Footer / Controls */}
            <div style={{ padding: 20, borderTop: '1px solid var(--border-glow)', display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                disabled={isGenerating || isSpeaking}
                onClick={startListening}
                style={{
                  width: '100%',
                  height: 48,
                  borderRadius: 12,
                  background: isListening ? 'var(--gradient-danger)' : 'var(--gradient-primary)',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  fontFamily: 'Rajdhani',
                  fontWeight: 700,
                  fontSize: 15,
                  boxShadow: isListening ? '0 0 15px rgba(244,63,94,0.4)' : 'none'
                }}
              >
                {isListening ? (
                  <>
                    <span style={{ display: 'inline-block', width: 8, height: 8, background: 'white', borderRadius: '50%', animation: 'pulse-glow 1s infinite' }}></span>
                    Listening...
                  </>
                ) : (
                  <>
                    🎤 Tap to Speak
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
