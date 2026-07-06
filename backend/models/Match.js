const mongoose = require('mongoose');

// Cached/precomputed match record between two users (optional persistence layer;
// the live matching algorithm in utils/matchAlgorithm.js can also compute on the fly)
const matchSchema = new mongoose.Schema({
  userA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userB: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  matchPercentage: { type: Number, required: true },
  commonSkills: [{ type: String }],
  isDismissed: { type: Boolean, default: false }
}, { timestamps: true });

matchSchema.index({ userA: 1, userB: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
