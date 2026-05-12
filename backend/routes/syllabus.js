const express = require('express');
const router = express.Router();
const { getChaptersForSubject } = require('../ai/syllabusGeneratorService');

// @route GET /api/syllabus/chapters
router.get('/chapters', async (req, res) => {
  try {
    const { board = 'CBSE', className = 'Class 10', subject = 'Mathematics' } = req.query;
    
    const chapters = await getChaptersForSubject(board, className, subject);
    
    res.json({ success: true, chapters });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
