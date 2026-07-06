const express = require('express');
const router = express.Router();
const { getConversation, getConversationsList, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getConversationsList);
router.get('/:userId', getConversation);
router.post('/:userId', sendMessage);

module.exports = router;
