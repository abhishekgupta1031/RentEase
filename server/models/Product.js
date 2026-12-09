const mongoose = require('mongoose');

const rentalPlanSchema = new mongoose.Schema(
  {
    tenureMonths: { type: Number, required: true }, // e.g., 3, 6, 12
    monthlyRent: { type: Number, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Furniture', 'Appliances'],
      required: true,
    },
    description: { type: String, required: true },
    images: [{ type: String }],
    securityDeposit: { type: Number, required: true, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 1 },
    specs: {
      type: Map,
      of: String, // e.g., { dimensions: "6x5 ft", material: "Sheesham Wood" }
      default: {},
    },
    rentalPlans: {
      type: [rentalPlanSchema],
      validate: [(arr) => arr.length > 0, 'At least one rental plan is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);