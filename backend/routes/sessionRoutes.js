const express = require('express');
const router = express.Router();
const { createSession, getMySessions, updateSession } = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createSession);
router.get('/', getMySessions);
router.put('/:id', updateSession);

module.exports = router;
