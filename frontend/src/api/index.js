import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 30000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  registerTeacher: (data) => API.post('/auth/register-teacher', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

export const studentAPI = {
  getDashboard: () => API.get('/student/dashboard'),
  getProfile: () => API.get('/student/profile'),
  updateProfile: (data) => API.put('/student/profile', data),
  getRecommendations: () => API.get('/student/recommendations'),
  getTimetable: () => API.get('/student/timetable'),
  getPerformance: () => API.get('/student/performance'),
};

export const quizAPI = {
  startQuiz: (data) => API.post('/quiz/start', data),
  submitAnswer: (data) => API.post('/quiz/answer', data),
  getHint: (data) => API.post('/quiz/hint', data),
  getHistory: () => API.get('/quiz/history'),
  getAnalytics: () => API.get('/quiz/analytics'),
  getChapters: (params) => API.get('/syllabus/chapters', { params }),
};

export const chatbotAPI = {
  sendMessage: (data) => API.post('/chatbot/message', data),
  getHistory: () => API.get('/chatbot/history'),
};

export const ocrAPI = {
  scan: (formData) => API.post('/ocr/scan', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const teacherAPI = {
  getClassOverview: () => API.get('/teacher/class-overview'),
  getWeakStudents: () => API.get('/teacher/weak-students'),
  getQuizAnalytics: () => API.get('/teacher/quiz-analytics'),
  getAttendanceReport: () => API.get('/teacher/attendance-report'),
};

export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  getUsers: () => API.get('/admin/users'),
};

export default API;
