const Maintenance = require('../models/Maintenance');

// User: Nayi maintenance request raise karna
const createRequest = async (req, res) => {
  try {
    const { orderId, productId, issueDescription } = req.body;
    const request = await Maintenance.create({
      orderId,
      userId: req.user._id,
      productId,
      issueDescription,
    });
    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// User: Apni maintenance requests dekhna
const getMyRequests = async (req, res) => {
  try {
    const requests = await Maintenance.find({ userId: req.user._id })
      .populate('productId', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Saari requests dekhna
const getAllRequests = async (req, res) => {
  try {
    const requests = await Maintenance.find()
      .populate('userId', 'name email phone address')
      .populate('productId', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Status update karna (Open -> In Progress -> Resolved)
const updateRequestStatus = async (req, res) => {
  try {
    const request = await Maintenance.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRequest, getMyRequests, getAllRequests, updateRequestStatus };