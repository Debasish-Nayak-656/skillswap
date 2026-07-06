const Session = require('../models/Session');
const Notification = require('../models/Notification');

// @desc    Schedule a new learning session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res, next) => {
  try {
    const { participantId, skill, scheduledDate, duration, notes, requestId, meetingLink } = req.body;

    if (!participantId || !skill || !scheduledDate) {
      return res.status(400).json({ success: false, message: 'participantId, skill and scheduledDate are required' });
    }

    const session = await Session.create({
      request: requestId || undefined,
      participants: [req.user._id, participantId],
      skill,
      scheduledDate,
      duration,
      notes,
      meetingLink
    });

    await Notification.create({
      user: participantId,
      type: 'session',
      title: 'New Session Scheduled',
      message: `${req.user.name} scheduled a "${skill}" session with you`,
      link: '/sessions'
    });

    return res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's sessions
// @route   GET /api/sessions?status=Upcoming|Completed|Cancelled
// @access  Private
const getMySessions = async (req, res, next) => {
  try {
    const query = { participants: req.user._id };
    if (req.query.status) query.status = req.query.status;

    const sessions = await Session.find(query)
      .populate('participants', 'name profileImage')
      .sort({ scheduledDate: 1 });

    return res.status(200).json({ success: true, count: sessions.length, sessions });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a session (notes, reschedule, mark complete/cancelled)
// @route   PUT /api/sessions/:id
// @access  Private
const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    if (!session.participants.some((p) => String(p) === String(req.user._id))) {
      return res.status(403).json({ success: false, message: 'Not authorized for this session' });
    }

    const allowedFields = ['scheduledDate', 'duration', 'notes', 'status', 'meetingLink'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) session[field] = req.body[field];
    });

    await session.save();
    return res.status(200).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSession, getMySessions, updateSession };
