const User = require('../models/User');
const Skill = require('../models/Skill');
const Request = require('../models/Request');
const Review = require('../models/Review');
const Session = require('../models/Session');

// @desc    Get platform-wide analytics for admin dashboard
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalRequests, totalSessions, totalReviews, activeToday] = await Promise.all([
      User.countDocuments(),
      Request.countDocuments(),
      Session.countDocuments(),
      Review.countDocuments(),
      User.countDocuments({ lastSeen: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } })
    ]);

    const requestsByStatus = await Request.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    return res.status(200).json({
      success: true,
      analytics: { totalUsers, totalRequests, totalSessions, totalReviews, activeToday, requestsByStatus }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin user management)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: users.length, users: users.map((u) => u.toSafeObject()) });
  } catch (error) {
    next(error);
  }
};

// @desc    Ban or unban a user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
const toggleBanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isBanned = !user.isBanned;
    await user.save();

    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user account
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all master-list skills
// @route   GET /api/admin/skills
// @access  Private/Admin
const getAllSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ name: 1 });
    return res.status(200).json({ success: true, count: skills.length, skills });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a master-list skill entry
// @route   DELETE /api/admin/skills/:id
// @access  Private/Admin
const deleteSkill = async (req, res, next) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Skill removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review (moderation)
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res, next) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics, getAllUsers, toggleBanUser, deleteUser, getAllSkills, deleteSkill, deleteReview };
