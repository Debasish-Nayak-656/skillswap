const express = require('express');
const router = express.Router();
const { createReview, getUserReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createReview);
router.get('/:userId', getUserReviews);

module.exports = router;
