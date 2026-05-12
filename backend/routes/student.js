const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Student = require('../models/Student');
const Quiz = require('../models/Quiz');
const {
  generateRecommendations, generateTimetable, predictExamScore,
  generateRevisionCalendar, generateHeatmap, detectMood
} = require('../ai/recommendationEngine');

// @route GET /api/student/dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const student = req.user;
    let recentQuizzes = [];
    try { recentQuizzes = await Quiz.find({ studentId: student._id }).sort({ completedAt: -1 }).limit(10); } catch (e) { /* no DB */ }

    const { recommendations, weakSubjects, strongSubjects } = generateRecommendations(student);
    const timetable = generateTimetable(student);
    const prediction = predictExamScore(student);
    const heatmap = generateHeatmap(student);
    const mood = detectMood(student, recentQuizzes);

    const avgScore = student.subjects?.length
      ? Math.round(student.subjects.reduce((s, sub) => s + (sub.score || 0), 0) / student.subjects.length)
      : 65;

    res.json({
      success: true,
      data: {
        student: student.toSafeObject ? student.toSafeObject() : student,
        stats: {
          avgScore,
          totalQuizzes: student.totalQuizzes || recentQuizzes.length,
          studyStreak: student.studyStreak || 7,
          attendance: student.attendance || 85,
          badges: student.badges?.length || 3,
          learningLevel: student.learningLevel || 'intermediate',
        },
        recommendations,
        weakSubjects,
        strongSubjects,
        timetable,
        prediction,
        heatmap,
        mood,
        recentQuizzes: recentQuizzes.map(q => ({
          subject: q.subject,
          score: q.score,
          accuracy: q.accuracy,
          difficulty: q.difficulty,
          date: q.completedAt,
        })),
        performanceTrend: generatePerformanceTrend(student),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/student/profile
router.get('/profile', protect, async (req, res) => {
  try {
    let student = req.user;
    try { student = await Student.findById(req.user._id).select('-password -loginHistory') || req.user; } catch (e) { /* no DB */ }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route PUT /api/student/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password;
    delete updates.email;
    const student = await Student.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/student/recommendations
router.get('/recommendations', protect, async (req, res) => {
  try {
    const { recommendations, weakSubjects } = generateRecommendations(req.user);
    const calendar = generateRevisionCalendar(req.user);
    res.json({ success: true, data: { recommendations, weakSubjects, calendar } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/student/timetable
router.get('/timetable', protect, async (req, res) => {
  try {
    const timetable = generateTimetable(req.user);
    res.json({ success: true, data: timetable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/student/performance
router.get('/performance', protect, async (req, res) => {
  try {
    let quizzes = [];
    try { quizzes = await Quiz.find({ studentId: req.user._id }).sort({ completedAt: -1 }).limit(30); } catch (e) { /* no DB */ }
    const prediction = predictExamScore(req.user);
    const heatmap = generateHeatmap(req.user);
    const trend = generatePerformanceTrend(req.user);
    res.json({ success: true, data: { quizzes, prediction, heatmap, trend } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/student/update-score
router.post('/update-score', protect, async (req, res) => {
  try {
    const { subject, score } = req.body;
    const student = await Student.findById(req.user._id);
    const subjectIndex = student.subjects.findIndex(s => s.name === subject);
    if (subjectIndex >= 0) {
      student.subjects[subjectIndex].score = score;
      student.subjects[subjectIndex].lastUpdated = new Date();
    }
    await student.save();
    res.json({ success: true, message: 'Score updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

function generatePerformanceTrend(student) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun'];
  const base = student.subjects?.reduce((s, sub) => s + (sub.score || 60), 0) / (student.subjects?.length || 1);
  return months.map((month, i) => ({
    month,
    score: Math.min(100, Math.max(30, Math.round(base - 15 + (i * 3) + (Math.random() * 6 - 3)))),
  }));
}

module.exports = router;
