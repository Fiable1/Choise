const Delivery = require('../models/Delivery');

exports.createDelivery = async (req, res, next) => {
  try {
    const { shipment, supplier, deliveryDate, quantityDelivered, deliveryStatus, notes } = req.body;
    const delivery = await Delivery.create({ shipment, supplier, deliveryDate, quantityDelivered, deliveryStatus, notes });
    const populated = await delivery.populate(['shipment', 'supplier']);
    if (req.io) req.io.emit('delivery:created', populated);
    res.status(201).json({ success: true, message: 'Delivery created successfully', data: populated });
  } catch (error) {
    next(error);
  }
};

exports.getDeliveries = async (req, res, next) => {
  try {
    const { search, status, supplier, page = 1, limit = 20 } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.deliveryStatus = status;
    if (supplier) query.supplier = supplier;
    const total = await Delivery.countDocuments(query);
    const deliveries = await Delivery.find(query)
      .populate('shipment')
      .populate('supplier')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({
      success: true,
      data: deliveries,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id).populate('shipment').populate('supplier');
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

exports.updateDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('shipment').populate('supplier');
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    if (req.io) req.io.emit('delivery:updated', delivery);
    res.json({ success: true, message: 'Delivery updated successfully', data: delivery });
  } catch (error) {
    next(error);
  }
};

exports.deleteDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByIdAndDelete(req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    if (req.io) req.io.emit('delivery:deleted', { id: req.params.id });
    res.json({ success: true, message: 'Delivery deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Completed', 'Failed', 'Partial'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }
    const delivery = await Delivery.findByIdAndUpdate(req.params.id, { deliveryStatus: status }, { new: true })
      .populate('shipment').populate('supplier');
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    if (req.io) req.io.emit('delivery:updated', delivery);
    res.json({ success: true, message: `Delivery status updated to ${status}`, data: delivery });
  } catch (error) {
    next(error);
  }
};
