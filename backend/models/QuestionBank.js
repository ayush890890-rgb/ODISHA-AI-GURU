const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
  board: { type: String, required: true }, // CBSE, ICSE, Odisha Board
  className: { type: String, required: true }, // Class 1, Class 10...
  subject: { type: String, required: true },
  chapter: { type: String, required: true },
  topic: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  questionText: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: String, required: true },
  explanation: { type: String, default: '' },
  questionType: { type: String, default: 'MCQ' }, // MCQ, True/False, etc.
  estimatedTime: { type: Number, default: 30 }, // in seconds
  createdAt: { type: Date, default: Date.now }
});

// Compound index to quickly find questions for a specific board/class/subject/chapter/difficulty
questionBankSchema.index({ board: 1, className: 1, subject: 1, chapter: 1, difficulty: 1 });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
