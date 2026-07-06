const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '', maxlength: 1000 },
  skill: { type: String, default: '' }
}, { timestamps: true });

reviewSchema.index({ reviewer: 1, session: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
