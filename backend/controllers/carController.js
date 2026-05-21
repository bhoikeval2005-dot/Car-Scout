const Car = require('../models/Car');

// @desc Get all cars with filters
const getCars = async (req, res) => {
  try {
    const { make, model, minPrice, maxPrice, minYear, maxYear, fuelType,
      transmission, bodyType, condition, location, search, sort, page = 1, limit = 12 } = req.query;

    const query = { isAvailable: true };
    if (make) query.make = new RegExp(make, 'i');
    if (model) query.model = new RegExp(model, 'i');
    if (fuelType) query.fuelType = fuelType;
    if (transmission) query.transmission = transmission;
    if (bodyType) query.bodyType = bodyType;
    if (condition) query.condition = condition;
    if (location) query.location = new RegExp(location, 'i');
    if (minPrice || maxPrice) query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
    if (minYear || maxYear) query.year = {};
    if (minYear) query.year.$gte = Number(minYear);
    if (maxYear) query.year.$lte = Number(maxYear);
    if (search) query.$text = { $search: search };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      mileageLow: { mileage: 1 },
    };

    const total = await Car.countDocuments(query);
    const cars = await Car.find(query)
      .populate('seller', 'name email phone')
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ cars, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single car
const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('seller', 'name email phone avatar createdAt');
    if (!car) return res.status(404).json({ message: 'Car not found' });
    car.views += 1;
    await car.save();
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Create car listing
const createCar = async (req, res) => {
  try {
    const carData = { ...req.body, seller: req.user._id };
    if (req.body.features && typeof req.body.features === 'string') {
      carData.features = req.body.features.split(',').map(f => f.trim());
    }
    const car = await Car.create(carData);
    res.status(201).json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update car listing
const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (car.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const updated = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete car listing
const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (car.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await car.deleteOne();
    res.json({ message: 'Car listing removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get my listings
const getMyListings = async (req, res) => {
  try {
    const cars = await Car.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Compare cars
const compareCars = async (req, res) => {
  try {
    const { ids } = req.body;
    const cars = await Car.find({ _id: { $in: ids } }).populate('seller', 'name');
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCars, getCarById, createCar, updateCar, deleteCar, getMyListings, compareCars };
