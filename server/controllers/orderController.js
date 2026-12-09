const Order = require('../models/Order');
const Product = require('../models/Product');

// Naya rental order place karna + stock kam karna
const createOrder = async (req, res) => {
  try {
    const { items, deliveryDate, deliveryAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;

    // Stock check aur total calculation
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
      // First month rent + security deposit
      totalAmount += (item.monthlyRent + item.securityDeposit) * item.quantity;
    }

    const order = await Order.create({
      userId: req.user._id,
      items,
      totalAmount,
      deliveryDate,
      deliveryAddress,
    });

    // Stock reduce karein
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// User ke apne rentals dekhna
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('items.productId', 'name category images')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Saare orders dekhna
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name category')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Order status update karna (Pending -> Delivered -> Active -> Return Requested -> Returned)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Agar item return ho gaya hai, toh stock wapas badha dein
    if (status === 'Returned' && order.status !== 'Returned') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// User: Rental tenure extend karna ya return/pickup request bhejna
const updateOrderByUser = async (req, res) => {
  try {
    const { action, extraMonths } = req.body; // action: 'extend' | 'return'
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized for this order' });
    }

    if (action === 'extend') {
      const monthsToAdd = Number(extraMonths) || 3;
      let addedRent = 0;

      order.items = order.items.map((item) => {
        const plainItem = typeof item.toObject === 'function' ? item.toObject() : item;
        addedRent += plainItem.monthlyRent * monthsToAdd * plainItem.quantity;
        return {
          ...plainItem,
          tenureMonths: plainItem.tenureMonths + monthsToAdd,
        };
      });

      order.totalAmount += addedRent;
      await order.save();
      return res.json(order);
    }

    if (action === 'return') {
      order.status = 'Return Requested';
      await order.save();
      return res.json(order);
    }

    res.status(400).json({ message: 'Invalid action' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  updateOrderByUser,
};