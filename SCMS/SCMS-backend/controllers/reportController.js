const Supplier = require('../models/Supplier');
const Shipment = require('../models/Shipment');
const Delivery = require('../models/Delivery');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalSuppliers = await Supplier.countDocuments();
    const totalShipments = await Shipment.countDocuments();
    const totalDeliveries = await Delivery.countDocuments();

    const shipmentStats = await Shipment.aggregate([
      { $group: { _id: '$shipmentStatus', count: { $sum: 1 } } }
    ]);
    const deliveryStats = await Delivery.aggregate([
      { $group: { _id: '$deliveryStatus', count: { $sum: 1 } } }
    ]);

    const recentShipments = await Shipment.find().populate('supplier').sort({ createdAt: -1 }).limit(5);
    const recentDeliveries = await Delivery.find().populate('shipment').populate('supplier').sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: {
        totals: { suppliers: totalSuppliers, shipments: totalShipments, deliveries: totalDeliveries },
        shipmentStats: shipmentStats.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
        deliveryStats: deliveryStats.reduce((acc, d) => { acc[d._id] = d.count; return acc; }, {}),
        recentShipments,
        recentDeliveries
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getReport = async (req, res, next) => {
  try {
    const { period = 'daily' } = req.query;
    let startDate = new Date();
    if (period === 'daily') startDate.setDate(startDate.getDate() - 7);
    else if (period === 'weekly') startDate.setDate(startDate.getDate() - 30);
    else if (period === 'monthly') startDate.setMonth(startDate.getMonth() - 12);

    const shipments = await Shipment.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const deliveries = await Delivery.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topSuppliers = await Shipment.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$supplier', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'suppliers', localField: '_id', foreignField: '_id', as: 'supplierInfo' } },
      { $unwind: '$supplierInfo' },
      { $project: { name: '$supplierInfo.supplierName', count: 1 } }
    ]);

    const totalQuantity = await Delivery.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: null, total: { $sum: '$quantityDelivered' } } }
    ]);

    const statusDistribution = await Shipment.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$shipmentStatus', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        period,
        shipmentsOverTime: shipments,
        deliveriesOverTime: deliveries,
        topSuppliers,
        totalQuantityDelivered: totalQuantity[0]?.total || 0,
        statusDistribution: statusDistribution.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
        generatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getDailyReport = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const shipments = await Shipment.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } });
    const deliveries = await Delivery.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } });
    const suppliers = await Supplier.countDocuments();

    const recentShipments = await Shipment.find({ createdAt: { $gte: today, $lt: tomorrow } }).populate('supplier').sort({ createdAt: -1 });
    const recentDeliveries = await Delivery.find({ createdAt: { $gte: today, $lt: tomorrow } }).populate('shipment').populate('supplier').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { date: today.toISOString().split('T')[0], counts: { shipments, deliveries, suppliers }, recentShipments, recentDeliveries }
    });
  } catch (error) {
    next(error);
  }
};
