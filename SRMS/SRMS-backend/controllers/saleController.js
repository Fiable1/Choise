const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const { generateInvoiceNumber } = require('../utils/helpers');

const createSale = async (req, res) => {
  try {
    const existing = await Sale.findOne({ invoiceNumber: req.body.invoiceNumber });
    if (existing) return res.status(400).json({ message: 'Invoice number already exists' });
    const sale = await Sale.create(req.body);
    await Product.findOneAndUpdate({ productCode: req.body.productCode }, { $inc: { quantitySold: req.body.quantitySold } });
    res.status(201).json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSales = async (req, res) => {
  try {
    const { search, payment, page = 1, limit = 10 } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { productName: { $regex: search, $options: 'i' } }
      ];
    }
    if (payment) query.paymentMethod = payment;
    const total = await Sale.countDocuments(query);
    const sales = await Sale.find(query).sort({ salesDate: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ sales, totalPages: Math.ceil(total / limit), currentPage: parseInt(page), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSale = async (req, res) => {
  try {
    const oldSale = await Sale.findById(req.params.id);
    if (!oldSale) return res.status(404).json({ message: 'Sale not found' });
    await Product.findOneAndUpdate({ productCode: oldSale.productCode }, { $inc: { quantitySold: -oldSale.quantitySold } });
    const sale = await Sale.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    await Product.findOneAndUpdate({ productCode: req.body.productCode }, { $inc: { quantitySold: req.body.quantitySold } });
    res.json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    await Product.findOneAndUpdate({ productCode: sale.productCode }, { $inc: { quantitySold: -sale.quantitySold } });
    await Sale.findByIdAndDelete(req.params.id);
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReport = async (req, res) => {
  try {
    const { type } = req.query;
    const now = new Date();
    let startDate;
    if (type === 'daily') startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    else if (type === 'weekly') { const day = now.getDay(); startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + (day === 0 ? -6 : 1)); }
    else if (type === 'monthly') startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    else return res.status(400).json({ message: 'Invalid report type' });

    const sales = await Sale.find({ salesDate: { $gte: startDate, $lte: now } }).sort({ salesDate: -1 });
    const customers = await Customer.find();
    const products = await Product.find();
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmountPaid, 0);
    const totalItemsSold = sales.reduce((sum, s) => sum + s.quantitySold, 0);

    res.json({
      type, period: { start: startDate, end: now },
      summary: { totalSales: sales.length, totalCustomers: customers.length, totalProducts: products.length, totalRevenue, totalItemsSold },
      sales, customers, products
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [customers, products, sales] = await Promise.all([
      Customer.find(), Product.find(), Sale.find().sort({ salesDate: -1 }).limit(10)
    ]);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todaySales = await Sale.find({ salesDate: { $gte: today } });
    const totalRevenue = todaySales.reduce((sum, s) => sum + s.totalAmountPaid, 0);
    const totalAllRevenue = (await Sale.find()).reduce((sum, s) => sum + s.totalAmountPaid, 0);

    res.json({
      totalCustomers: customers.length, totalProducts: products.length, totalSalesCount: await Sale.countDocuments(),
      todaySalesCount: todaySales.length, todayRevenue: totalRevenue, totalRevenue: totalAllRevenue,
      recentSales: sales
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createSale, getSales, getSaleById, updateSale, deleteSale, getReport, getDashboardStats };
