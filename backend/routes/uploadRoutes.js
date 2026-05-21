const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { uploadImages, deleteImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

// Upload up to 10 images at once
router.post('/', protect, upload.array('images', 10), uploadImages);
router.delete('/', protect, deleteImage);

module.exports = router;
