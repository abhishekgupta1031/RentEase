require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Queen Size Wooden Bed',
    category: 'Furniture',
    description: 'Solid engineered wood bed ideal for bachelors and couples relocating to a new city.',
    images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800'],
    securityDeposit: 1500,
    stock: 8,
    specs: { size: '6x5 ft', material: 'Engineered Wood', finish: 'Walnut' },
    rentalPlans: [
      { tenureMonths: 3, monthlyRent: 1100 },
      { tenureMonths: 6, monthlyRent: 950 },
      { tenureMonths: 12, monthlyRent: 799 },
    ],
  },
  {
    name: '3-Seater Fabric Sofa',
    category: 'Furniture',
    description: 'Comfortable living room sofa with removable covers and sturdy frame.',
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
    securityDeposit: 2000,
    stock: 5,
    specs: { seating: '3 Persons', upholstery: 'Fabric', color: 'Grey' },
    rentalPlans: [
      { tenureMonths: 3, monthlyRent: 1400 },
      { tenureMonths: 6, monthlyRent: 1200 },
      { tenureMonths: 12, monthlyRent: 999 },
    ],
  },
  {
    name: 'Double Door Refrigerator (240L)',
    category: 'Appliances',
    description: 'Frost-free double door fridge with inverter compressor for low power usage.',
    images: ['https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800'],
    securityDeposit: 2500,
    stock: 6,
    specs: { capacity: '240 Litres', type: 'Frost Free', rating: '3 Star' },
    rentalPlans: [
      { tenureMonths: 3, monthlyRent: 1300 },
      { tenureMonths: 6, monthlyRent: 1100 },
      { tenureMonths: 12, monthlyRent: 899 },
    ],
  },
  {
    name: 'Fully Automatic Top Load Washing Machine',
    category: 'Appliances',
    description: 'Hassle-free laundry solution with multiple wash modes and quick dry.',
    images: ['https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800'],
    securityDeposit: 2000,
    stock: 4,
    specs: { capacity: '7 kg', loadType: 'Top Load', rpm: '700 RPM' },
    rentalPlans: [
      { tenureMonths: 3, monthlyRent: 1150 },
      { tenureMonths: 6, monthlyRent: 950 },
      { tenureMonths: 12, monthlyRent: 799 },
    ],
  },
];

const seedProducts = async () => {
  try {
    await connectDB();
    await Product.deleteMany();
    await Product.insertMany(sampleProducts);
    console.log('Sample products inserted into MongoDB!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedProducts();