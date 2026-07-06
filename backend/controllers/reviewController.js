const Review = require('../models/Review');
const User = require('../models/User');
const Session = require('../models/Session');
const Notification = require('../models/Notification');

// Recalculates and stores the average rating for a given user
const recalculateRating = async (userId) => {
  const reviews = await Review.find({ reviewee: userId });
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;

  await User.findByIdAndUpdate(userId, {
    ratingAverage: Math.round(average * 10) / 10,
    ratingCount: count
  });
};

// @desc    Submit a rating/review after a completed session
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { sessionId, revieweeId, rating, comment, skill } = req.body;

    if (!revieweeId || !rating) {
      return res.status(400).json({ success: false, message: 'revieweeId and rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
      if (session.status !== 'Completed') {
        return res.status(400).json({ success: false, message: 'Reviews can only be left after a completed session' });
      }
    }

    const review = await Review.create({
      session: sessionId || undefined,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      comment,
      skill
    });

    await recalculateRating(revieweeId);

    await Notification.create({
      user: revieweeId,
      type: 'review',
      title: 'New Review Received',
      message: `${req.user.name} left you a ${rating}-star review`,
      link: '/reviews'
    });

    return res.status(201).json({ success: true, review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You already reviewed this session' });
    }
    next(error);
  }
};

// @desc    Get reviews for a user (received)
// @route   GET /api/reviews/:userId
// @access  Private
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview, getUserReviews };
