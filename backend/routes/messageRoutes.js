const express = require('express');
const router = express.Router();
const { sendMessage, getMyConversations, getCarMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendMessage);
router.get('/conversations', protect, getMyConversations);
router.get('/:carId/:userId', protect, getCarMessages);

module.exports = router;
