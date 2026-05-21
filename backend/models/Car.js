const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  price: { type: Number, required: true },
  mileage: { type: Number, required: true },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'], required: true },
  transmission: { type: String, enum: ['Manual', 'Automatic', 'CVT'], required: true },
  bodyType: { type: String, enum: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Truck', 'Van', 'Wagon'], required: true },
  color: { type: String, required: true },
  condition: { type: String, enum: ['New', 'Used', 'Certified Pre-Owned'], required: true },
  description: { type: String, default: '' },
  images: [{ type: String }],
  location: { type: String, required: true },
  features: [{ type: String }],
  inspectionStatus: { type: String, enum: ['Pending', 'Inspected', 'Not Inspected'], default: 'Not Inspected' },
  inspectionReport: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  views: { type: Number, default: 0 },
  emi: {
    available: { type: Boolean, default: false },
    minDownPayment: { type: Number, default: 0 },
    interestRate: { type: Number, default: 0 },
    tenure: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now },
});

carSchema.index({ make: 'text', model: 'text', title: 'text', description: 'text' });

module.exports = mongoose.model('Car', carSchema);
