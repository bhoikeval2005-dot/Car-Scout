const { cloudinary } = require('../config/cloudinary');

// @desc Upload images (up to 10 at once)
const uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ message: 'No files uploaded' });

    const urls = req.files.map((file) => file.path);
    res.json({ urls, message: `${urls.length} image(s) uploaded successfully` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete image from Cloudinary
const deleteImage = async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) return res.status(400).json({ message: 'Public ID required' });
    await cloudinary.uploader.destroy(publicId);
    res.json({ message: 'Image deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadImages, deleteImage };
