const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, default: 'teacher' },
  school: { type: String, default: '' },
  district: { type: String, default: '' },
  subjects: [String],
  classes: [String],
  employeeId: { type: String, default: '' },
  loginHistory: [{ timestamp: Date }],
}, { timestamps: true });

teacherSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

teacherSchema.methods.matchPassword = async function(p) {
  return await bcrypt.compare(p, this.password);
};

module.exports = mongoose.model('Teacher', teacherSchema);
