const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// Demo users for no-DB mode
const DEMO_USERS = {
  'student@demo.com': {
    _id: 'demo_student_001', name: 'Arjun Patel', email: 'student@demo.com', password: 'Demo@123', role: 'student',
    class: '10th', board: 'Odisha Board', school: 'DAV Public School', district: 'Bhubaneswar',
    studyStreak: 12, totalQuizzes: 24, attendance: 84,
    badges: [{ name: 'New Learner', icon: '🎓' }, { name: '7-Day Streak', icon: '🔥' }, { name: 'Quiz Master', icon: '🏆' }],
    subjects: [
      { name: 'Mathematics', score: 72 }, { name: 'Science', score: 58 },
      { name: 'English', score: 81 }, { name: 'Social Science', score: 65 },
      { name: 'Computer Science', score: 88 }, { name: 'Odia', score: 49 },
    ],
    learningLevel: 'intermediate',
  },
  'teacher@demo.com': {
    _id: 'demo_teacher_001', name: 'Priya Sharma', email: 'teacher@demo.com', password: 'Demo@123',
    role: 'teacher', school: 'DAV Public School', subjects: ['Mathematics', 'Science'], classes: ['9th', '10th'],
  },
};

// @desc  Register student — @route POST /api/auth/register
const registerStudent = async (req, res) => {
  try {
    const { name, email, password, class: cls, board, school, district } = req.body;
    try {
      const exists = await Student.findOne({ email });
      if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
      const defaultSubjects = ['Mathematics','Science','English','Social Science','Hindi','Odia'].map(s => ({
        name: s, score: Math.floor(Math.random() * 30 + 50), lastUpdated: new Date(),
      }));
      const student = await Student.create({
        name, email, password, class: cls, board,
        school: school || 'Demo School', district: district || 'Bhubaneswar',
        subjects: defaultSubjects, badges: [{ name: 'New Learner', icon: '🎓', earnedAt: new Date() }],
      });
      const token = generateToken(student._id, 'student');
      return res.status(201).json({ success: true, token, user: student.toSafeObject(), role: 'student' });
    } catch (dbErr) {
      const demoUser = {
        _id: `demo_${Date.now()}`, name, email, role: 'student', class: cls, board,
        school: school || 'Demo School', district: district || 'Bhubaneswar',
        studyStreak: 0, totalQuizzes: 0, attendance: 85,
        badges: [{ name: 'New Learner', icon: '🎓' }],
        subjects: ['Mathematics','Science','English','Social Science','Hindi','Odia'].map(s => ({ name: s, score: Math.floor(Math.random() * 30 + 50) })),
        learningLevel: 'intermediate',
      };
      DEMO_USERS[email] = { ...demoUser, password };
      const token = generateToken(demoUser._id, 'student');
      return res.status(201).json({ success: true, token, user: demoUser, role: 'student' });
    }
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

// @desc  Login — @route POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    let userRole = role || 'student';

    if (userRole === 'admin') {
      if (email === 'admin@odishaai.guru' && password === 'Admin@2026') {
        return res.json({ success: true, token: generateToken('admin001', 'admin'), role: 'admin', user: { _id: 'admin001', name: 'Admin', email, role: 'admin' } });
      }
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    // Try DB
    try {
      const Model = userRole === 'teacher' ? Teacher : Student;
      const user = await Model.findOne({ email });
      if (user) {
        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password' });
        const token = generateToken(user._id, userRole);
        const userData = { ...user.toObject(), password: undefined };
        delete userData.password;
        return res.json({ success: true, token, user: userData, role: userRole });
      }
    } catch (dbErr) { /* DB unavailable, fall through to demo mode */ }

    // Demo mode bypass
    const demo = DEMO_USERS[email];
    if (demo && demo.password === password) {
      const { password: _, ...safe } = demo;
      return res.json({ success: true, token: generateToken(demo._id, demo.role || userRole), user: safe, role: demo.role || userRole, demoMode: true });
    }

    return res.status(401).json({ success: false, message: 'Invalid email or password. Use demo: student@demo.com / Demo@123' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

// @desc  Register teacher — @route POST /api/auth/register-teacher
const registerTeacher = async (req, res) => {
  try {
    const { name, email, password, school, subjects, classes } = req.body;
    try {
      const exists = await Teacher.findOne({ email });
      if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
      const teacher = await Teacher.create({ name, email, password, school, subjects, classes });
      const token = generateToken(teacher._id, 'teacher');
      const userData = teacher.toObject(); delete userData.password;
      return res.status(201).json({ success: true, token, user: userData, role: 'teacher' });
    } catch (dbErr) {
      const t = { _id: `demo_t_${Date.now()}`, name, email, role: 'teacher', school, subjects, classes };
      DEMO_USERS[email] = { ...t, password };
      return res.status(201).json({ success: true, token: generateToken(t._id, 'teacher'), user: t, role: 'teacher' });
    }
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

// @desc  Get current user — @route GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user, role: req.userRole });
};

module.exports = { registerStudent, login, registerTeacher, getMe };
