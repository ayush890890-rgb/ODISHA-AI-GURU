const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

// Demo users reference (shared with authController)
const DEMO_FALLBACK_USERS = {
  'demo_student_001': { _id: 'demo_student_001', name: 'Arjun Patel', email: 'student@demo.com', role: 'student', class: '10th', board: 'Odisha Board', school: 'DAV Public School', district: 'Bhubaneswar', studyStreak: 12, totalQuizzes: 24, attendance: 84, badges: [{ name: 'New Learner', icon: '🎓' }, { name: '7-Day Streak', icon: '🔥' }, { name: 'Quiz Master', icon: '🏆' }], subjects: [{ name: 'Mathematics', score: 72 }, { name: 'Science', score: 58 }, { name: 'English', score: 81 }, { name: 'Social Science', score: 65 }, { name: 'Computer Science', score: 88 }, { name: 'Odia', score: 49 }], learningLevel: 'intermediate' },
  'demo_teacher_001': { _id: 'demo_teacher_001', name: 'Priya Sharma', email: 'teacher@demo.com', role: 'teacher', school: 'DAV Public School', subjects: ['Mathematics','Science'], classes: ['9th','10th'] },
  'admin001': { _id: 'admin001', name: 'Admin', email: 'admin@odishaai.guru', role: 'admin' },
};

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

    // Try DB lookup
    try {
      let user = await Student.findById(decoded.id).select('-password');
      if (!user) user = await Teacher.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        req.userRole = decoded.role;
        return next();
      }
    } catch (dbErr) { /* DB unavailable */ }

    // Demo/fallback: use decoded id to find demo user
    const demoUser = DEMO_FALLBACK_USERS[decoded.id];
    if (demoUser) {
      req.user = demoUser;
      req.userRole = decoded.role;
      return next();
    }

    // If id starts with demo_, create a generic demo user
    if (decoded.id && decoded.id.startsWith('demo_')) {
      req.user = { _id: decoded.id, name: 'Demo Student', email: 'demo@example.com', role: decoded.role || 'student', class: '10th', board: 'Odisha Board', studyStreak: 5, totalQuizzes: 10, attendance: 80, badges: [], subjects: [{ name: 'Mathematics', score: 65 }, { name: 'Science', score: 70 }, { name: 'English', score: 75 }], learningLevel: 'intermediate' };
      req.userRole = decoded.role;
      return next();
    }

    return res.status(401).json({ success: false, message: 'User not found' });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) return res.status(403).json({ success: false, message: 'Access denied' });
  next();
};

module.exports = { protect, authorize };
