const express = require('express');
const router = express.Router();
const {
  getAnalytics, getAllUsers, toggleBanUser, deleteUser,
  getAllSkills, deleteSkill, deleteReview
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.put('/users/:id/ban', toggleBanUser);
router.delete('/users/:id', deleteUser);
router.get('/skills', getAllSkills);
router.delete('/skills/:id', deleteSkill);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
