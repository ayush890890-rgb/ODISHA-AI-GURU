const mongoose = require('mongoose');

const syllabusSchema = new mongoose.Schema({
  board: { type: String, required: true },
  className: { type: String, required: true },
  subject: { type: String, required: true },
  chapters: [{ type: String }],
  lastUpdated: { type: Date, default: Date.now }
});

syllabusSchema.index({ board: 1, className: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model('Syllabus', syllabusSchema);
