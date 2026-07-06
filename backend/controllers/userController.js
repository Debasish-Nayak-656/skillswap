const User = require('../models/User');
const Review = require('../models/Review');
const Request = require('../models/Request');
const Session = require('../models/Session');

// @desc    Get a user's public profile by id
// @route   GET /api/users/:id
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name', 'bio', 'college', 'experienceLevel', 'availability'
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });

    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload / update profile picture
// @route   PUT /api/users/profile/picture
// @access  Private
const updateProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }
    const imagePath = `/uploads/profiles/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: imagePath },
      { new: true }
    );
    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a skill offered or wanted
// @route   POST /api/users/skills/:type(offered|wanted)
// @access  Private
const addSkill = async (req, res, next) => {
  try {
    const { type } = req.params; // 'offered' or 'wanted'
    if (!['offered', 'wanted'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid skill type' });
    }
    const field = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
    const { name, category, level, description } = req.body;

    if (!name) return res.status(400).json({ success: false, message: 'Skill name is required' });

    const user = await User.findById(req.user._id);
    user[field].push({ name, category, level, description });
    await user.save();

    return res.status(201).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit a skill offered or wanted
// @route   PUT /api/users/skills/:type(offered|wanted)/:skillId
// @access  Private
const editSkill = async (req, res, next) => {
  try {
    const { type, skillId } = req.params;
    if (!['offered', 'wanted'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid skill type' });
    }
    const field = type === 'offered' ? 'skillsOffered' : 'skillsWanted';

    const user = await User.findById(req.user._id);
    const skill = user[field].id(skillId);
    if (!skill) return res.status(404).json({ success: false, message: 'Skill not found' });

    ['name', 'category', 'level', 'description'].forEach((key) => {
      if (req.body[key] !== undefined) skill[key] = req.body[key];
    });

    await user.save();
    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a skill offered or wanted
// @route   DELETE /api/users/skills/:type(offered|wanted)/:skillId
// @access  Private
const deleteSkill = async (req, res, next) => {
  try {
    const { type, skillId } = req.params;
    if (!['offered', 'wanted'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid skill type' });
    }
    const field = type === 'offered' ? 'skillsOffered' : 'skillsWanted';

    const user = await User.findById(req.user._id);
    user[field] = user[field].filter((s) => String(s._id) !== skillId);
    await user.save();

    return res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Search / filter users by skill name, category, or experience level
// @route   GET /api/users/search?skill=&category=&level=
// @access  Private
const searchUsers = async (req, res, next) => {
  try {
    const { skill, category, level } = req.query;
    const query = { _id: { $ne: req.user._id }, isBanned: false };

    if (skill) {
      query['skillsOffered.name'] = { $regex: skill, $options: 'i' };
    }
    if (category) {
      query['skillsOffered.category'] = category;
    }
    if (level) {
      query['skillsOffered.level'] = level;
    }

    const users = await User.find(query).limit(50);
    return res.status(200).json({ success: true, count: users.length, users: users.map((u) => u.toSafeObject()) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard summary stats for the logged-in user
// @route   GET /api/users/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [activeRequests, upcomingSessions, reviewsReceived] = await Promise.all([
      Request.countDocuments({
        $or: [{ sender: userId }, { receiver: userId }],
        status: 'Pending'
      }),
      Session.find({
        participants: userId,
        status: 'Upcoming',
        scheduledDate: { $gte: new Date() }
      }).sort({ scheduledDate: 1 }).limit(5).populate('participants', 'name profileImage'),
      Review.find({ reviewee: userId }).sort({ createdAt: -1 }).limit(5).populate('reviewer', 'name profileImage')
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalSkillsOffered: req.user.skillsOffered.length,
        totalSkillsWanted: req.user.skillsWanted.length,
        activeRequests,
        upcomingSessionsCount: upcomingSessions.length,
        reviewsReceivedCount: await Review.countDocuments({ reviewee: userId }),
        ratingAverage: req.user.ratingAverage
      },
      upcomingSessions,
      recentReviews: reviewsReceived
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  updateProfilePicture,
  addSkill,
  editSkill,
  deleteSkill,
  searchUsers,
  getDashboardStats
};
