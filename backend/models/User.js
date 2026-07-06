const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const SKILL_CATEGORIES = [
  'Programming', 'Web Development', 'Mobile Development', 'Graphic Design',
  'UI/UX', 'Cybersecurity', 'AI/ML', 'Data Science', 'Communication Skills',
  'Public Speaking', 'Languages', 'Music', 'Video Editing', 'Photography', 'Other'
];

const skillEntrySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: SKILL_CATEGORIES, default: 'Other' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
  description: { type: String, default: '' }
}, { _id: true, timestamps: true });

const availabilitySchema = new mongoose.Schema({
  day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  slots: [{ type: String }] // e.g. ["18:00-19:00"]
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  bio: { type: String, default: '', maxlength: 500 },
  profileImage: { type: String, default: '' },
  college: { type: String, default: '' },
  experienceLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
  skillsOffered: [skillEntrySchema],
  skillsWanted: [skillEntrySchema],
  availability: [availabilitySchema],
  ratingAverage: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpire: { type: Date, select: false },
  lastSeen: { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
module.exports.SKILL_CATEGORIES = SKILL_CATEGORIES;
