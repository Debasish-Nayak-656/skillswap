const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  skill: { type: String, required: true },
  scheduledDate: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // minutes
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Upcoming', 'Completed', 'Cancelled'], default: 'Upcoming' },
  meetingLink: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
