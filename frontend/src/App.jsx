import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import QuizPage from './pages/QuizPage';
import ChatbotPage from './pages/ChatbotPage';
import OCRPage from './pages/OCRPage';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminPanel from './pages/AdminPanel';
import RecommendationsPage from './pages/RecommendationsPage';
import TimetablePage from './pages/TimetablePage';
import AnimatedBackground from './components/AnimatedBackground';
import VoiceAssistant from './components/VoiceAssistant';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, border: '3px solid rgba(14,165,233,0.2)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>Loading Odisha AI Guru...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user, role } = useAuth();
  return (
    <>
      <VoiceAssistant />
      <Routes>
        <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user ? <Navigate to={role === 'teacher' ? '/teacher' : role === 'admin' ? '/admin' : '/dashboard'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Student routes */}
      <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/quiz" element={<ProtectedRoute allowedRoles={['student']}><QuizPage /></ProtectedRoute>} />
      <Route path="/chatbot" element={<ProtectedRoute><ChatbotPage /></ProtectedRoute>} />
      <Route path="/ocr" element={<ProtectedRoute><OCRPage /></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute allowedRoles={['student']}><RecommendationsPage /></ProtectedRoute>} />
      <Route path="/timetable" element={<ProtectedRoute allowedRoles={['student']}><TimetablePage /></ProtectedRoute>} />
      <Route path="/performance" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />

      {/* Teacher routes */}
      <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/teacher/students" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/teacher/quiz-analytics" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminPanel /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminPanel /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminPanel /></ProtectedRoute>} />

      {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AnimatedBackground />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: 'rgba(15,23,42,0.95)', color: '#f1f5f9', border: '1px solid rgba(14,165,233,0.3)', backdropFilter: 'blur(16px)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 14 },
              success: { iconTheme: { primary: '#10b981', secondary: '#f1f5f9' } },
              error: { iconTheme: { primary: '#f43f5e', secondary: '#f1f5f9' } },
            }}
          />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <AppRoutes />
          </div>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
