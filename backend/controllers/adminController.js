const User = require('../models/User');
const Car = require('../models/Car');
const Message = require('../models/Message');

// @desc Get full admin dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalCars, totalMessages,
      newUsersToday, newCarsToday,
      usersByRole, carsByCondition, carsByFuel,
      recentUsers, recentCars, topViewedCars,
      availableCars, soldCars,
    ] = await Promise.all([
      User.countDocuments(),
      Car.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      Car.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Car.aggregate([{ $group: { _id: '$condition', count: { $sum: 1 } } }]),
      Car.aggregate([{ $group: { _id: '$fuelType', count: { $sum: 1 } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
      Car.find().sort({ createdAt: -1 }).limit(5).populate('seller', 'name'),
      Car.find().sort({ views: -1 }).limit(5).populate('seller', 'name'),
      Car.countDocuments({ isAvailable: true }),
      Car.countDocuments({ isAvailable: false }),
    ]);

    // Monthly signups (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlySignups = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);

    const monthlyListings = await Car.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);

    res.json({
      stats: { totalUsers, totalCars, totalMessages, newUsersToday, newCarsToday, availableCars, soldCars },
      charts: { usersByRole, carsByCondition, carsByFuel, monthlySignups, monthlyListings },
      recent: { recentUsers, recentCars, topViewedCars },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all users (paginated)
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const query = {};
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    if (role) query.role = role;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update user role / ban
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (req.body.role) user.role = req.body.role;
    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete user
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin' });
    await Car.deleteMany({ seller: user._id });
    await user.deleteOne();
    res.json({ message: 'User and their listings deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all cars for admin (paginated, all statuses)
const getAllCars = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, condition, isAvailable } = req.query;
    const query = {};
    if (search) query.$or = [{ make: new RegExp(search, 'i') }, { model: new RegExp(search, 'i') }, { title: new RegExp(search, 'i') }];
    if (condition) query.condition = condition;
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';

    const total = await Car.countDocuments(query);
    const cars = await Car.find(query)
      .populate('seller', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ cars, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Toggle car availability / approve
const updateCarStatus = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (req.body.isAvailable !== undefined) car.isAvailable = req.body.isAvailable;
    if (req.body.inspectionStatus) car.inspectionStatus = req.body.inspectionStatus;
    if (req.body.inspectionReport) car.inspectionReport = req.body.inspectionReport;
    await car.save();
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Admin delete any car
const adminDeleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Car deleted by admin' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAllUsers, updateUser, deleteUser, getAllCars, updateCarStatus, adminDeleteCar };
