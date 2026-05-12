const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateRecommendations, generateRevisionCalendar } = require('../ai/recommendationEngine');

router.get('/', protect, async (req, res) => {
  try {
    const { recommendations, weakSubjects, strongSubjects } = generateRecommendations(req.user);
    const calendar = generateRevisionCalendar(req.user);
    res.json({ success: true, data: { recommendations, weakSubjects, strongSubjects, calendar } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
