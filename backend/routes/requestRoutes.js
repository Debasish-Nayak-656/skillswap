const express = require('express');
const router = express.Router();
const { sendRequest, getMyRequests, updateRequestStatus } = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', sendRequest);
router.get('/', getMyRequests);
router.put('/:id/:action', updateRequestStatus);

module.exports = router;
