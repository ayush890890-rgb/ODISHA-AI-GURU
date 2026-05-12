const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const Student = require('../models/Student');
const QuestionBank = require('../models/QuestionBank');
const { getLearningLevel } = require('../ai/recommendationEngine');
const { generateQuestionsFromAI, generateHint } = require('../ai/quizGeneratorService');

// In-memory quiz sessions
const activeSessions = new Map();

function getNextDifficulty(current, isCorrect) {
  const levels = ['easy', 'medium', 'hard'];
  const idx = levels.indexOf(current);
  if (isCorrect) return levels[Math.min(idx + 1, 2)];
  return levels[Math.max(idx - 1, 0)];
}

function generateAIRecommendation(subject, score, accuracy) {
  if (accuracy >= 80) return `🏆 Excellent performance in ${subject}! Try competitive exam questions next.`;
  if (accuracy >= 60) return `📚 Good progress in ${subject}. Focus on medium-difficulty problems for improvement.`;
  return `💡 Practice basic ${subject} concepts more. Recommended: 30-min daily revision + easy quiz practice.`;
}

// Helper to fetch questions from DB or generate via AI
async function getQuestionsFromPool(board, className, subject, chapter, difficulty, count, avoidIds = [], previousTexts = []) {
  let questions = [];
  const isDbConnected = mongoose.connection.readyState === 1;

  if (isDbConnected) {
    try {
      questions = await QuestionBank.aggregate([
        { $match: { board, className, subject, chapter, difficulty, _id: { $nin: avoidIds } } },
        { $sample: { size: count } }
      ]);
    } catch (dbErr) {
      console.warn("DB fetch failed, falling back to AI", dbErr.message);
    }
  }

  // If not enough questions, generate new ones via Gemini
  if (questions.length < count) {
    try {
      console.log(`Generating ${count - questions.length} questions for ${chapter} (${difficulty}) via Gemini...`);
      const generated = await generateQuestionsFromAI({
        board, className, subject, chapter, difficulty, totalQuestions: count - questions.length, previousTexts
      });
      // Filter out duplicates (though unlikely for AI to generate identical _ids since AI ones are newly created without _id initially, 
      // but quizGeneratorService returns the generated ones).
      questions = [...questions, ...generated];
    } catch (err) {
      console.error("AI Generation failed, falling back to any available questions", err);
      // Fallback: just fetch anything from this subject if AI fails and DB is connected
      if (isDbConnected) {
        try {
          const fallback = await QuestionBank.aggregate([
            { $match: { subject } },
            { $sample: { size: count - questions.length } }
          ]);
          questions = [...questions, ...fallback];
        } catch (fbErr) {}
      }
    }
  }
  return questions;
}

// @route POST /api/quiz/start
router.post('/start', protect, async (req, res) => {
  try {
    const { board = 'CBSE', className = 'Class 10', subject, chapter = 'General', level = 2, totalQuestions = 10 } = req.body;
    const student = req.user;

    // Determine initial difficulty
    let difficulty = 'medium';
    if (level === 1) difficulty = 'easy';
    else if (level === 3) difficulty = 'hard'; // Level 3 starts hard

    const sessionId = `${student._id}_${Date.now()}`;
    
    // Fetch initial question
    const qs = await getQuestionsFromPool(board, className, subject, chapter, difficulty, 1);
    
    if (!qs || qs.length === 0) {
      return res.status(500).json({ success: false, message: 'Failed to generate quiz questions.' });
    }

    const firstQ = qs[0];

    const session = {
      studentId: student._id,
      board,
      className,
      subject,
      chapter,
      level,
      totalQuestions: parseInt(totalQuestions),
      currentQuestion: 0,
      currentDifficulty: difficulty,
      currentQuestionData: firstQ,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      askedIds: [firstQ._id],
      questions: [],
      startTime: Date.now(),
    };
    activeSessions.set(sessionId, session);

    res.json({
      success: true,
      sessionId,
      question: {
        number: 1,
        total: totalQuestions,
        text: firstQ.questionText,
        options: firstQ.options,
        topic: firstQ.topic,
        difficulty,
        timeLimit: firstQ.estimatedTime || 30,
      }
    });
  } catch (error) {
    console.error("Quiz Start Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/quiz/answer
router.post('/answer', protect, async (req, res) => {
  try {
    const { sessionId, answer, timeTaken } = req.body;
    const session = activeSessions.get(sessionId);
    if (!session) return res.status(400).json({ success: false, message: 'Session not found' });

    const { board, className, subject, chapter, level, currentDifficulty, totalQuestions } = session;
    const currentQ = session.currentQuestionData;
    const isCorrect = answer === currentQ.correctAnswer;

    if (isCorrect) { 
      session.correctCount++; 
      session.score += currentDifficulty === 'hard' ? 10 : currentDifficulty === 'medium' ? 7 : 5; 
    }
    else {
      session.wrongCount++;
    }

    session.questions.push({
      questionText: currentQ.questionText,
      options: currentQ.options,
      correctAnswer: currentQ.correctAnswer,
      studentAnswer: answer,
      isCorrect,
      timeTaken: timeTaken || 20,
      difficulty: currentDifficulty,
      explanation: currentQ.explanation // Store AI explanation
    });

    session.currentQuestion++;
    const isLastQuestion = session.currentQuestion >= totalQuestions;

    if (isLastQuestion) {
      const accuracy = Math.round((session.correctCount / totalQuestions) * 100);
      const finalScore = Math.round((session.score / (totalQuestions * 10)) * 100);
      const recommendation = generateAIRecommendation(subject, finalScore, accuracy);

      // Save to DB
      try {
        await Quiz.create({
          studentId: session.studentId,
          board,
          className,
          subject,
          chapter,
          difficulty: currentDifficulty,
          totalQuestions,
          correctAnswers: session.correctCount,
          wrongAnswers: session.wrongCount,
          score: finalScore,
          accuracy,
          timeTaken: Math.round((Date.now() - session.startTime) / 1000),
          questions: session.questions,
          aiRecommendation: recommendation,
        });

        await Student.findByIdAndUpdate(session.studentId, {
          $inc: { totalQuizzes: 1 },
          lastActive: new Date(),
        });
      } catch (dbErr) { console.error("DB Save Error:", dbErr); }

      activeSessions.delete(sessionId);
      return res.json({
        success: true,
        isComplete: true,
        result: {
          totalQuestions,
          correctAnswers: session.correctCount,
          wrongAnswers: session.wrongCount,
          score: finalScore,
          accuracy,
          timeTaken: Math.round((Date.now() - session.startTime) / 1000),
          finalDifficulty: currentDifficulty,
          aiRecommendation: recommendation,
          questions: session.questions,
          xpEarned: Math.round(finalScore * 1.5),
        }
      });
    }

    // Next question logic (Adaptive Difficulty only if Level != 1)
    let nextDifficulty = currentDifficulty;
    if (level === 2 || level === 3) {
      nextDifficulty = getNextDifficulty(currentDifficulty, isCorrect);
    }
    
    session.currentDifficulty = nextDifficulty;
    
    // Fetch next question
    const previousTexts = session.questions.map(q => q.questionText);
    const nextQs = await getQuestionsFromPool(board, className, subject, chapter, nextDifficulty, 1, session.askedIds, previousTexts);
    const nextQ = nextQs[0];
    
    if (nextQ && nextQ._id) session.askedIds.push(nextQ._id);
    session.currentQuestionData = nextQ;

    res.json({
      success: true,
      isCorrect,
      correctAnswer: currentQ.correctAnswer,
      explanation: isCorrect ? `✅ Correct! ${currentQ.explanation || 'Great job!'}` : `❌ The correct answer is: ${currentQ.correctAnswer}. ${currentQ.explanation || ''}`,
      isComplete: false,
      question: {
        number: session.currentQuestion + 1,
        total: totalQuestions,
        text: nextQ.questionText,
        options: nextQ.options,
        topic: nextQ.topic,
        difficulty: nextDifficulty,
        timeLimit: nextQ.estimatedTime || 30,
      },
      stats: {
        correct: session.correctCount,
        wrong: session.wrongCount,
        currentScore: session.score,
        accuracySoFar: Math.round((session.correctCount / session.currentQuestion) * 100),
      }
    });
  } catch (error) {
    console.error("Answer submit error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/quiz/hint
router.post('/hint', protect, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = activeSessions.get(sessionId);
    if (!session) return res.status(400).json({ success: false, message: 'Session not found' });

    const currentQ = session.currentQuestionData;
    const studentLevel = session.currentDifficulty; // Approximates student level

    const hint = await generateHint(currentQ.questionText, currentQ.options, studentLevel);
    
    res.json({ success: true, hint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/quiz/history
router.get('/history', protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ studentId: req.user._id })
      .sort({ completedAt: -1 })
      .limit(20)
      .select('-questions');
    res.json({ success: true, data: quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/quiz/analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ studentId: req.user._id });
    const bySubject = {};
    quizzes.forEach(q => {
      if (!bySubject[q.subject]) bySubject[q.subject] = { count: 0, totalScore: 0, totalAccuracy: 0 };
      bySubject[q.subject].count++;
      bySubject[q.subject].totalScore += q.score;
      bySubject[q.subject].totalAccuracy += q.accuracy;
    });
    const analytics = Object.entries(bySubject).map(([subject, data]) => ({
      subject,
      attempts: data.count,
      avgScore: Math.round(data.totalScore / data.count),
      avgAccuracy: Math.round(data.totalAccuracy / data.count),
    }));
    res.json({ success: true, data: { analytics, total: quizzes.length } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
