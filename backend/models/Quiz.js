const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  board: { type: String, default: 'CBSE' },
  className: { type: String, default: 'Class 10' },
  subject: { type: String, required: true },
  chapter: { type: String, default: 'General' },
  topic: { type: String, default: '' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  totalQuestions: { type: Number, default: 10 },
  correctAnswers: { type: Number, default: 0 },
  wrongAnswers: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  questions: [{
    questionText: String,
    options: [String],
    correctAnswer: String,
    studentAnswer: String,
    isCorrect: Boolean,
    timeTaken: Number,
    difficulty: String,
  }],
  aiRecommendation: { type: String, default: '' },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
