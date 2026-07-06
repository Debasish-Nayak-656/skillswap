const Request = require('../models/Request');
const Notification = require('../models/Notification');

const notify = async (userId, type, title, message, link = '') => {
  await Notification.create({ user: userId, type, title, message, link });
};

// @desc    Send a skill exchange request
// @route   POST /api/requests
// @access  Private
const sendRequest = async (req, res, next) => {
  try {
    const { receiverId, skillOffered, skillRequested, message } = req.body;

    if (!receiverId || !skillOffered || !skillRequested) {
      return res.status(400).json({ success: false, message: 'receiverId, skillOffered and skillRequested are required' });
    }

    if (String(receiverId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot send a request to yourself' });
    }

    const request = await Request.create({
      sender: req.user._id,
      receiver: receiverId,
      skillOffered,
      skillRequested,
      message
    });

    await notify(
      receiverId,
      'request',
      'New Skill Exchange Request',
      `${req.user.name} wants to exchange skills with you`,
      `/requests`
    );

    return res.status(201).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all requests sent or received by logged-in user
// @route   GET /api/requests?type=sent|received&status=
// @access  Private
const getMyRequests = async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const query = {};

    if (type === 'sent') query.sender = req.user._id;
    else if (type === 'received') query.receiver = req.user._id;
    else query.$or = [{ sender: req.user._id }, { receiver: req.user._id }];

    if (status) query.status = status;

    const requests = await Request.find(query)
      .populate('sender', 'name profileImage ratingAverage')
      .populate('receiver', 'name profileImage ratingAverage')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Update request status (accept / reject / cancel / complete)
// @route   PUT /api/requests/:id/:action(accept|reject|cancel|complete)
// @access  Private
const updateRequestStatus = async (req, res, next) => {
  try {
    const { id, action } = req.params;
    const statusMap = { accept: 'Accepted', reject: 'Rejected', cancel: 'Cancelled', complete: 'Completed' };
    const newStatus = statusMap[action];

    if (!newStatus) return res.status(400).json({ success: false, message: 'Invalid action' });

    const request = await Request.findById(id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const isReceiver = String(request.receiver) === String(req.user._id);
    const isSender = String(request.sender) === String(req.user._id);

    if (['accept', 'reject'].includes(action) && !isReceiver) {
      return res.status(403).json({ success: false, message: 'Only the receiver can accept or reject a request' });
    }
    if (action === 'cancel' && !isSender) {
      return res.status(403).json({ success: false, message: 'Only the sender can cancel a request' });
    }
    if (action === 'complete' && !isReceiver && !isSender) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    request.status = newStatus;
    await request.save();

    const otherPartyId = isReceiver ? request.sender : request.receiver;
    await notify(
      otherPartyId,
      'request',
      `Request ${newStatus}`,
      `Your skill exchange request was ${newStatus.toLowerCase()}`,
      '/requests'
    );

    return res.status(200).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendRequest, getMyRequests, updateRequestStatus };
