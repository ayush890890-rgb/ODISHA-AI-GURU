const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, default: 'student' },
  class: { type: String, required: true },
  board: { type: String, enum: ['CBSE', 'ICSE', 'Odisha Board', 'CHSE'], required: true },
  school: { type: String, default: '' },
  district: { type: String, default: '' },
  phone: { type: String, default: '' },
  avatar: { type: String, default: '' },
  subjects: [{ name: String, score: Number, lastUpdated: Date }],
  weakTopics: [{ subject: String, topic: String, score: Number }],
  attendance: { type: Number, default: 85, min: 0, max: 100 },
  learningLevel: { type: String, enum: ['basic', 'intermediate', 'advanced'], default: 'intermediate' },
  studyStreak: { type: Number, default: 0 },
  totalQuizzes: { type: Number, default: 0 },
  badges: [{ name: String, icon: String, earnedAt: Date }],
  loginHistory: [{ timestamp: Date, ip: String }],
  lastActive: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  preferences: {
    language: { type: String, default: 'English' },
    notifications: { type: Boolean, default: true },
    voiceEnabled: { type: Boolean, default: false },
  },
  performanceTrend: [{ date: Date, overallScore: Number }],
  examTarget: { type: String, default: '' },
}, { timestamps: true });

studentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

studentSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

studentSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.loginHistory;
  return obj;
};

module.exports = mongoose.model('Student', studentSchema);
