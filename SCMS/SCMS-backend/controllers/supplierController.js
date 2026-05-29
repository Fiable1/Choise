const Supplier = require('../models/Supplier');

exports.createSupplier = async (req, res, next) => {
  try {
    const { supplierName, telephone, address, email } = req.body;
    const phoneRegex = /^(\+2507\d{8}|07\d{8})$/;
    if (!phoneRegex.test(telephone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Rwandan phone number. Use +2507XXXXXXXX or 07XXXXXXXX format'
      });
    }
    const supplier = await Supplier.create({ supplierName, telephone, address, email });
    if (req.io) req.io.emit('supplier:created', supplier);
    res.status(201).json({ success: true, message: 'Supplier created successfully', data: supplier });
  } catch (error) {
    next(error);
  }
};

exports.getSuppliers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { supplierName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }
    const total = await Supplier.countDocuments(query);
    const suppliers = await Supplier.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({
      success: true,
      data: suppliers,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id).populate('shipments').populate('deliveries');
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    res.json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

exports.updateSupplier = async (req, res, next) => {
  try {
    if (req.body.telephone) {
      const phoneRegex = /^(\+2507\d{8}|07\d{8})$/;
      if (!phoneRegex.test(req.body.telephone)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Rwandan phone number. Use +2507XXXXXXXX or 07XXXXXXXX format'
        });
      }
    }
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    if (req.io) req.io.emit('supplier:updated', supplier);
    res.json({ success: true, message: 'Supplier updated successfully', data: supplier });
  } catch (error) {
    next(error);
  }
};

exports.deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    if (req.io) req.io.emit('supplier:deleted', { id: req.params.id });
    res.json({ success: true, message: 'Supplier deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getSupplierTemplates = async (req, res, next) => {
  try {
    const templates = [
      {
        id: 'local',
        name: 'Local Supplier',
        defaults: { address: 'Musanze District, Northern Province, Rwanda', telephone: '+250700000000' }
      },
      {
        id: 'international',
        name: 'International Supplier',
        defaults: { address: 'International Address', telephone: '+250700000001' }
      },
      {
        id: 'wholesale',
        name: 'Wholesale Supplier',
        defaults: { address: 'Kigali Commercial District, Rwanda', telephone: '+250700000002' }
      }
    ];
    res.json({ success: true, data: templates });
  } catch (error) {
    next(error);
  }
};

exports.getSupplierTemplate = async (req, res, next) => {
  try {
    const templates = {
      local: { supplierName: '', address: 'Musanze District, Northern Province, Rwanda', telephone: '+2507', email: '' },
      international: { supplierName: '', address: 'International Address', telephone: '+2507', email: '' },
      wholesale: { supplierName: '', address: 'Kigali Commercial District, Rwanda', telephone: '+2507', email: '' }
    };
    const template = templates[req.params.id];
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
};
