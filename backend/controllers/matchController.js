const User = require('../models/User');
const { findMatches } = require('../utils/matchAlgorithm');

// @desc    Get ranked skill-exchange match recommendations for the logged-in user
// @route   GET /api/matches
// @access  Private
const getMatches = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const candidates = await User.find({ _id: { $ne: currentUser._id }, isBanned: false });

    let matches = findMatches(currentUser, candidates);

    // Optional query filters: category, minPercentage
    const { category, minPercentage } = req.query;
    if (minPercentage) {
      matches = matches.filter((m) => m.matchPercentage >= Number(minPercentage));
    }
    if (category) {
      matches = matches.filter((m) =>
        m.user.skillsOffered.some((s) => s.category === category)
      );
    }

    const formatted = matches.map((m) => ({
      user: m.user.toSafeObject(),
      matchPercentage: m.matchPercentage,
      commonSkills: m.commonSkills,
      theyCanTeachYou: m.canTeachMe,
      youCanTeachThem: m.iCanTeach
    }));

    return res.status(200).json({ success: true, count: formatted.length, matches: formatted });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMatches };
