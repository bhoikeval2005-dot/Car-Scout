const express = require('express');
const router = express.Router();
const { getCars, getCarById, createCar, updateCar, deleteCar, getMyListings, compareCars } = require('../controllers/carController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getCars);
router.post('/compare', compareCars);
router.get('/my-listings', protect, getMyListings);
router.get('/:id', getCarById);
router.post('/', protect, createCar);
router.put('/:id', protect, updateCar);
router.delete('/:id', protect, deleteCar);

module.exports = router;
