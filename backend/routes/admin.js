const express = require('express');
const router = express.Router();

// @route GET /api/admin/analytics
router.get('/analytics', async (req, res) => {
  res.json({
    success: true,
    data: {
      totalStudents: 1247, totalTeachers: 89, totalQuizzes: 8432,
      activeToday: 234, avgPlatformScore: 67, districts: 30,
      schools: 156, monthlyGrowth: 18,
      subjectDistribution: [
        { subject: 'Mathematics', students: 1247 }, { subject: 'Science', students: 1198 },
        { subject: 'English', students: 1156 }, { subject: 'Social Science', students: 987 },
        { subject: 'Computer Science', students: 743 }, { subject: 'Odia', students: 892 },
      ],
      districtStats: [
        { district: 'Bhubaneswar', students: 234 }, { district: 'Cuttack', students: 189 },
        { district: 'Rourkela', students: 145 }, { district: 'Berhampur', students: 127 },
        { district: 'Sambalpur', students: 98 }, { district: 'Puri', students: 87 },
      ],
    }
  });
});

// @route GET /api/admin/users
router.get('/users', async (req, res) => {
  res.json({ success: true, data: { students: 1247, teachers: 89, admins: 3 } });
});

module.exports = router;
