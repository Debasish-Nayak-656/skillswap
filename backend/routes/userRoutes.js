const express = require('express');
const router = express.Router();
const {
  getUserProfile, updateProfile, updateProfilePicture,
  addSkill, editSkill, deleteSkill, searchUsers, getDashboardStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/search', searchUsers);
router.put('/profile', updateProfile);
router.put('/profile/picture', upload.single('profileImage'), updateProfilePicture);
router.post('/skills/:type', addSkill);
router.put('/skills/:type/:skillId', editSkill);
router.delete('/skills/:type/:skillId', deleteSkill);
router.get('/:id', getUserProfile);

module.exports = router;
