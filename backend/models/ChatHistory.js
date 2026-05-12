const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  messages: [{
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    isVoice: { type: Boolean, default: false },
    subject: { type: String, default: '' },
  }],
  sessionId: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);

