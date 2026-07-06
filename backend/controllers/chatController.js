const Message = require('../models/Message');

// Builds a deterministic conversation id from two user ids (order independent)
const buildConversationId = (idA, idB) => {
  return [String(idA), String(idB)].sort().join('_');
};

// @desc    Get full message history between logged-in user and another user
// @route   GET /api/chat/:userId
// @access  Private
const getConversation = async (req, res, next) => {
  try {
    const conversationId = buildConversationId(req.user._id, req.params.userId);
    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage');

    // Mark messages sent to me as read
    await Message.updateMany(
      { conversationId, receiver: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    return res.status(200).json({ success: true, conversationId, messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of conversations (most recent message per contact)
// @route   GET /api/chat
// @access  Private
const getConversationsList = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({ $or: [{ sender: userId }, { receiver: userId }] })
      .sort({ createdAt: -1 })
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage');

    const seen = new Map();
    for (const msg of messages) {
      if (!seen.has(msg.conversationId)) {
        seen.set(msg.conversationId, msg);
      }
    }

    return res.status(200).json({ success: true, conversations: Array.from(seen.values()) });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message (REST fallback; primary path is Socket.IO)
// @route   POST /api/chat/:userId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    const conversationId = buildConversationId(req.user._id, req.params.userId);
    const message = await Message.create({
      conversationId,
      sender: req.user._id,
      receiver: req.params.userId,
      text: text.trim()
    });

    return res.status(201).json({ success: true, message });
  } catch (error) {
    next(error);
  }
};

module.exports = { getConversation, getConversationsList, sendMessage, buildConversationId };
