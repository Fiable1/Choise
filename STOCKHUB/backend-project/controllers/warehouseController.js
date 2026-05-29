const Warehouse = require('../models/Warehouse');

const createWarehouse = async (req, res) => {
  try {
    const existing = await Warehouse.findOne({ warehouseCode: req.body.warehouseCode });
    if (existing) {
      return res.status(400).json({ message: 'Warehouse code already exists' });
    }
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json(warehouse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getWarehouses = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = {};
    
    if (search) {
      query.$or = [
        { warehouseCode: { $regex: search, $options: 'i' } },
        { warehouseName: { $regex: search, $options: 'i' } },
        { warehouseLocation: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Warehouse.countDocuments(query);
    const warehouses = await Warehouse.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      warehouses,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWarehouseById = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) return res.status(404).json({ message: 'Warehouse not found' });
    res.json(warehouse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateWarehouse = async (req, res) => {
  try {
    if (req.body.warehouseCode) {
      const existing = await Warehouse.findOne({ 
        warehouseCode: req.body.warehouseCode, 
        _id: { $ne: req.params.id } 
      });
      if (existing) {
        return res.status(400).json({ message: 'Warehouse code already exists' });
      }
    }
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, { 
      new: true, 
      runValidators: true 
    });
    if (!warehouse) return res.status(404).json({ message: 'Warehouse not found' });
    res.json(warehouse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) return res.status(404).json({ message: 'Warehouse not found' });
    res.json({ message: 'Warehouse deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  createWarehouse, getWarehouses, getWarehouseById, 
  updateWarehouse, deleteWarehouse 
};
