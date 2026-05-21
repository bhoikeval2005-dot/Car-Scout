const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, updateUser, deleteUser,
  getAllCars, updateCarStatus, adminDeleteCar,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);

router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

router.get('/cars', getAllCars);
router.put('/cars/:id', updateCarStatus);
router.delete('/cars/:id', adminDeleteCar);

module.exports = router;
