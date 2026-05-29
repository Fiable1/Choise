const Shipment = require('../models/Shipment');

exports.createShipment = async (req, res, next) => {
  try {
    const { supplier, shipmentDate, shipmentStatus, destination, items, quantity } = req.body;
    const shipment = await Shipment.create({ supplier, shipmentDate, shipmentStatus, destination, items, quantity });
    const populated = await shipment.populate('supplier');
    if (req.io) req.io.emit('shipment:created', populated);
    res.status(201).json({ success: true, message: 'Shipment created successfully', data: populated });
  } catch (error) {
    next(error);
  }
};

exports.getShipments = async (req, res, next) => {
  try {
    const { search, status, supplier, page = 1, limit = 20 } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { destination: { $regex: search, $options: 'i' } },
        { items: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.shipmentStatus = status;
    if (supplier) query.supplier = supplier;
    const total = await Shipment.countDocuments(query);
    const shipments = await Shipment.find(query)
      .populate('supplier')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({
      success: true,
      data: shipments,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id).populate('supplier');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

exports.updateShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('supplier');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    if (req.io) req.io.emit('shipment:updated', shipment);
    res.json({ success: true, message: 'Shipment updated successfully', data: shipment });
  } catch (error) {
    next(error);
  }
};

exports.deleteShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    if (req.io) req.io.emit('shipment:deleted', { id: req.params.id });
    res.json({ success: true, message: 'Shipment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Transit', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, { shipmentStatus: status }, { new: true }).populate('supplier');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    if (req.io) req.io.emit('shipment:updated', shipment);
    res.json({ success: true, message: `Shipment status updated to ${status}`, data: shipment });
  } catch (error) {
    next(error);
  }
};
