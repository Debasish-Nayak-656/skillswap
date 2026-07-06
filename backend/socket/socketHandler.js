const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { buildConversationId } = require('../controllers/chatController');

// Tracks which socket id belongs to which user for online/offline + direct delivery
const onlineUsers = new Map(); // userId -> socketId

const initSocket = (io) => {
  // Authenticate every socket connection using the JWT (sent in handshake auth)
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error: no token'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('Authentication error: user not found'));

      socket.userId = String(user._id);
      socket.userName = user.name;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    onlineUsers.set(socket.userId, socket.id);
    io.emit('user:online', { userId: socket.userId });

    // --- Chat: join a private room per conversation ---
    socket.on('chat:join', ({ otherUserId }) => {
      const room = buildConversationId(socket.userId, otherUserId);
      socket.join(room);
    });

    // --- Chat: send message ---
    socket.on('chat:send', async ({ receiverId, text }) => {
      if (!text || !text.trim()) return;
      const conversationId = buildConversationId(socket.userId, receiverId);

      const message = await Message.create({
        conversationId,
        sender: socket.userId,
        receiver: receiverId,
        text: text.trim()
      });

      const populated = await message.populate('sender', 'name profileImage');

      io.to(conversationId).emit('chat:message', populated);

      // Notify receiver even if they aren't in the room
      const receiverSocketId = onlineUsers.get(String(receiverId));
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('chat:notification', {
          from: socket.userName,
          conversationId,
          text: message.text
        });
      }

      await Notification.create({
        user: receiverId,
        type: 'chat',
        title: 'New Message',
        message: `${socket.userName} sent you a message`,
        link: `/chat/${socket.userId}`
      });
    });

    // --- Typing indicators ---
    socket.on('chat:typing', ({ receiverId, isTyping }) => {
      const conversationId = buildConversationId(socket.userId, receiverId);
      socket.to(conversationId).emit('chat:typing', { userId: socket.userId, isTyping });
    });

    // --- Read receipts ---
    socket.on('chat:read', async ({ otherUserId }) => {
      const conversationId = buildConversationId(socket.userId, otherUserId);
      await Message.updateMany(
        { conversationId, receiver: socket.userId, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      io.to(conversationId).emit('chat:read', { readerId: socket.userId });
    });

    // --- Disconnect ---
    socket.on('disconnect', async () => {
      onlineUsers.delete(socket.userId);
      await User.findByIdAndUpdate(socket.userId, { lastSeen: new Date() });
      io.emit('user:offline', { userId: socket.userId, lastSeen: new Date() });
    });
  });
};

const isUserOnline = (userId) => onlineUsers.has(String(userId));

module.exports = { initSocket, isUserOnline };
