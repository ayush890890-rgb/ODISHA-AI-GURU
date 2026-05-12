/**
 * AI Personalization Engine
 * Rule-based recommendation system for student learning
 */

const SUBJECTS = ['Mathematics', 'Science', 'English', 'Social Science', 'Hindi', 'Odia', 'Computer Science'];

const TOPIC_BANKS = {
  Mathematics: {
    basic: ['Number System','Basic Algebra','Fractions','Simple Equations','Geometry Basics'],
    intermediate: ['Quadratic Equations','Triangles','Statistics','Polynomials','Coordinate Geometry'],
    advanced: ['Integration Basics','3D Geometry','Probability','Vectors','Calculus'],
  },
  Science: {
    basic: ['Matter','Force & Motion','Cell Biology','Basic Chemistry','Light & Sound'],
    intermediate: ['Chemical Reactions','Electricity','Heredity','Work & Energy','Acids & Bases'],
    advanced: ['Organic Chemistry','Electromagnetic Induction','Genetics','Nuclear Physics','Thermodynamics'],
  },
  English: {
    basic: ['Grammar Basics','Reading Comprehension','Vocabulary','Sentence Formation','Punctuation'],
    intermediate: ['Essay Writing','Literature Analysis','Tenses','Active/Passive Voice','Idioms'],
    advanced: ['Critical Analysis','Creative Writing','Poetry','Advanced Grammar','Debate Writing'],
  },
  'Social Science': {
    basic: ['Indian History','Geography Basics','Civics','Maps','Ancient Civilizations'],
    intermediate: ['Modern History','Economics Basics','Political Science','Climate','Resources'],
    advanced: ['World History','Indian Economy','International Relations','Environmental Issues','Democracy'],
  },
  Hindi: {
    basic: ['वर्णमाला','मात्राएँ','सरल वाक्य','पाठ बोध','शब्द भंडार'],
    intermediate: ['व्याकरण','निबंध लेखन','काव्य','पत्र लेखन','मुहावरे'],
    advanced: ['साहित्य','हिंदी भाषा का इतिहास','उपन्यास','आलोचना','अनुवाद'],
  },
  Odia: {
    basic: ['ଅକ୍ଷର','ଶବ୍ଦ','ବାକ୍ୟ','ପଢ଼ା ବୋଝ','ଓଡ଼ିଆ ବ୍ୟାକରଣ'],
    intermediate: ['ଗଦ୍ୟ','ପଦ୍ୟ','ନିବନ୍ଧ','ଓଡ଼ିଆ ସାହିତ୍ୟ','ଭାଷା'],
    advanced: ['ଉଚ୍ଚ ସ୍ତର ବ୍ୟାକରଣ','ସାହିତ୍ୟ ଆଲୋଚନା','ଅନୁବାଦ','ଲୋककଥା'],
  },
  'Computer Science': {
    basic: ['Introduction to Computers','MS Office','Internet Basics','Hardware','Software'],
    intermediate: ['Programming Basics','Python','Algorithms','Database Concepts','Networking'],
    advanced: ['Data Structures','AI/ML Basics','Web Development','Cybersecurity','Cloud Computing'],
  },
};

/**
 * Determine learning level from score
 */
function getLearningLevel(score) {
  if (score < 40) return 'basic';
  if (score <= 70) return 'intermediate';
  return 'advanced';
}

/**
 * Generate personalized recommendations for a student
 */
function generateRecommendations(student) {
  const subjects = student.subjects || [];
  const recommendations = [];
  const weakSubjects = [];
  const strongSubjects = [];

  subjects.forEach(subject => {
    const score = subject.score || 0;
    const level = getLearningLevel(score);
    const subjectTopics = TOPIC_BANKS[subject.name];
    const topics = subjectTopics ? subjectTopics[level] : [];

    if (score < 40) {
      weakSubjects.push({ name: subject.name, score, level });
      recommendations.push({
        subject: subject.name,
        score,
        level: 'basic',
        priority: 'HIGH',
        suggestedTopics: topics.slice(0, 3),
        studyHoursPerDay: 2,
        quizFrequency: 'daily',
        message: `⚠️ Needs immediate attention. Focus on foundational concepts.`,
        revisionType: 'intensive',
        quizDifficulty: 'easy',
      });
    } else if (score <= 70) {
      recommendations.push({
        subject: subject.name,
        score,
        level: 'intermediate',
        priority: 'MEDIUM',
        suggestedTopics: topics.slice(0, 3),
        studyHoursPerDay: 1.5,
        quizFrequency: 'every 2 days',
        message: `📚 Good progress! Focus on concept clarity and practice.`,
        revisionType: 'regular',
        quizDifficulty: 'medium',
      });
    } else {
      strongSubjects.push({ name: subject.name, score });
      recommendations.push({
        subject: subject.name,
        score,
        level: 'advanced',
        priority: 'LOW',
        suggestedTopics: topics.slice(0, 3),
        studyHoursPerDay: 1,
        quizFrequency: 'weekly',
        message: `🏆 Excellent! Challenge yourself with advanced problems.`,
        revisionType: 'light',
        quizDifficulty: 'hard',
      });
    }
  });

  return { recommendations, weakSubjects, strongSubjects };
}

/**
 * Generate AI timetable based on weak areas
 */
function generateTimetable(student) {
  const subjects = student.subjects || [];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = ['7:00 AM - 8:00 AM', '4:00 PM - 5:30 PM', '7:00 PM - 8:30 PM'];

  const sortedSubjects = [...subjects].sort((a, b) => (a.score || 0) - (b.score || 0));
  const timetable = {};

  days.forEach((day, i) => {
    const subject = sortedSubjects[i % sortedSubjects.length];
    const nextSubject = sortedSubjects[(i + 1) % sortedSubjects.length];
    timetable[day] = [
      { time: timeSlots[0], subject: subject?.name || 'Self Study', type: 'primary', duration: 60 },
      { time: timeSlots[1], subject: nextSubject?.name || 'Revision', type: 'secondary', duration: 90 },
      { time: timeSlots[2], subject: 'Revision & Quiz', type: 'revision', duration: 90 },
    ];
  });

  timetable['Sunday'] = [
    { time: '10:00 AM - 11:00 AM', subject: 'Mock Test', type: 'test', duration: 60 },
    { time: '4:00 PM - 5:00 PM', subject: 'Weak Area Revision', type: 'revision', duration: 60 },
  ];

  return timetable;
}

/**
 * Predict exam score based on past performance
 */
function predictExamScore(student) {
  const subjects = student.subjects || [];
  if (!subjects.length) return { predictedScore: 65, confidence: 'medium', trend: 'stable' };

  const avgScore = subjects.reduce((sum, s) => sum + (s.score || 0), 0) / subjects.length;
  const attendance = student.attendance || 80;
  const streak = student.studyStreak || 0;

  // Weighted prediction
  let predicted = (avgScore * 0.6) + (attendance * 0.3) + (Math.min(streak * 0.5, 10));
  predicted = Math.min(Math.max(Math.round(predicted), 30), 100);

  const trend = predicted > avgScore ? 'improving' : predicted < avgScore ? 'declining' : 'stable';
  const confidence = attendance > 75 && subjects.length >= 4 ? 'high' : 'medium';

  return { predictedScore: predicted, confidence, trend, currentAvg: Math.round(avgScore) };
}

/**
 * Generate revision calendar for upcoming 30 days
 */
function generateRevisionCalendar(student, examDate) {
  const subjects = student.subjects || [];
  const weakSubjects = subjects.filter(s => s.score < 60).sort((a, b) => a.score - b.score);
  const strongSubjects = subjects.filter(s => s.score >= 60);

  const calendar = [];
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayOfWeek = date.getDay();

    let tasks = [];
    if (dayOfWeek === 0) { // Sunday
      tasks = [{ type: 'mock_test', subject: 'All Subjects', duration: 120 }];
    } else if (weakSubjects.length > 0) {
      const weakSubject = weakSubjects[i % weakSubjects.length];
      tasks = [
        { type: 'revision', subject: weakSubject?.name || 'Mathematics', duration: 60, priority: 'high' },
        { type: 'quiz', subject: weakSubject?.name || 'Science', duration: 30, priority: 'high' },
      ];
    } else {
      const subject = subjects[i % subjects.length];
      tasks = [{ type: 'practice', subject: subject?.name || 'English', duration: 45 }];
    }

    calendar.push({ date: date.toISOString().split('T')[0], dayOfWeek: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dayOfWeek], tasks });
  }

  return calendar;
}

/**
 * Generate performance heatmap data
 */
function generateHeatmap(student) {
  const subjects = student.subjects || [];
  const heatmap = {};

  subjects.forEach(subject => {
    const topics = TOPIC_BANKS[subject.name];
    if (!topics) return;
    heatmap[subject.name] = {};
    ['basic', 'intermediate', 'advanced'].forEach(level => {
      (topics[level] || []).forEach(topic => {
        // Simulate mastery: strong students do better overall
        const base = subject.score || 50;
        const levelPenalty = level === 'basic' ? 0 : level === 'intermediate' ? -10 : -20;
        const mastery = Math.min(100, Math.max(0, base + levelPenalty + (Math.random() * 20 - 10)));
        heatmap[subject.name][topic] = Math.round(mastery);
      });
    });
  });

  return heatmap;
}

/**
 * Detect mood/struggle
 */
function detectMood(student, recentQuizzes = []) {
  if (!recentQuizzes.length) return { mood: 'neutral', message: 'Keep learning! 📚', suggestion: 'Take a quiz to track your progress.' };

  const recentAccuracy = recentQuizzes.slice(-3).reduce((sum, q) => sum + (q.accuracy || 0), 0) / Math.min(3, recentQuizzes.length);

  if (recentAccuracy < 40) return {
    mood: 'struggling',
    message: 'You seem to be finding things difficult. Take a short break! 💙',
    suggestion: 'Try easier questions first, then build up.',
    icon: '😟',
  };
  if (recentAccuracy < 65) return {
    mood: 'improving',
    message: 'Good effort! Keep going, you\'re improving! 💪',
    suggestion: 'Focus on your weak areas for faster growth.',
    icon: '😊',
  };
  return {
    mood: 'confident',
    message: 'You\'re on fire! Excellent performance! 🔥',
    suggestion: 'Try advanced questions to challenge yourself.',
    icon: '🤩',
  };
}

module.exports = {
  generateRecommendations,
  generateTimetable,
  predictExamScore,
  generateRevisionCalendar,
  generateHeatmap,
  detectMood,
  getLearningLevel,
};
