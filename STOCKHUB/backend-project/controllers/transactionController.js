const mongoose = require('mongoose');
const StockTransaction = require('../models/StockTransaction');
const Product = require('../models/Product');
const Warehouse = require('../models/Warehouse');
const { generateReceiptNumber } = require('../utils/helpers');

const createTransaction = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { productCode, warehouseCode, quantityMoved, transactionType, transactionDate } = req.body;

    const product = await Product.findOne({ productCode }).session(session);
    if (!product) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Product not found' });
    }

    const warehouse = await Warehouse.findOne({ warehouseCode }).session(session);
    if (!warehouse) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    if (transactionType === 'Stock Out' && product.quantityInStock < quantityMoved) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: `Insufficient stock. Available: ${product.quantityInStock}, Requested: ${quantityMoved}` 
      });
    }

    if (transactionType === 'Stock In') {
      product.quantityInStock += quantityMoved;
    } else {
      product.quantityInStock -= quantityMoved;
    }
    await product.save({ session });

    const receiptNumber = generateReceiptNumber();
    const transaction = await StockTransaction.create([{
      productCode,
      productName: product.productName,
      warehouseCode,
      warehouseName: warehouse.warehouseName,
      transactionDate: transactionDate || new Date(),
      quantityMoved,
      transactionType,
      receiptNumber,
      unitPrice: product.unitPrice,
      totalValue: product.unitPrice * quantityMoved
    }], { session });

    await session.commitTransaction();
    res.status(201).json(transaction[0]);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getTransactions = async (req, res) => {
  try {
    const { search, type, product, warehouse, page = 1, limit = 10 } = req.query;
    let query = {};
    
    if (search) {
      query.$or = [
        { productName: { $regex: search, $options: 'i' } },
        { productCode: { $regex: search, $options: 'i' } },
        { warehouseName: { $regex: search, $options: 'i' } },
        { receiptNumber: { $regex: search, $options: 'i' } }
      ];
    }
    if (type) query.transactionType = type;
    if (product) query.productCode = product;
    if (warehouse) query.warehouseCode = warehouse;

    const total = await StockTransaction.countDocuments(query);
    const transactions = await StockTransaction.find(query)
      .sort({ transactionDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTransactionById = async (req, res) => {
  try {
    const transaction = await StockTransaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTransaction = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const oldTransaction = await StockTransaction.findById(req.params.id).session(session);
    if (!oldTransaction) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const product = await Product.findOne({ productCode: oldTransaction.productCode }).session(session);
    if (!product) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Product not found' });
    }

    if (oldTransaction.transactionType === 'Stock In') {
      product.quantityInStock -= oldTransaction.quantityMoved;
    } else {
      product.quantityInStock += oldTransaction.quantityMoved;
    }

    const { quantityMoved, transactionType } = req.body;
    if (transactionType === 'Stock Out' && product.quantityInStock < quantityMoved) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: `Insufficient stock. Available: ${product.quantityInStock}, Requested: ${quantityMoved}` 
      });
    }

    if (transactionType === 'Stock In') {
      product.quantityInStock += quantityMoved;
    } else {
      product.quantityInStock -= quantityMoved;
    }
    await product.save({ session });

    const updatedTransaction = await StockTransaction.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    ).session(session);

    await session.commitTransaction();
    res.json(updatedTransaction);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const deleteTransaction = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const transaction = await StockTransaction.findById(req.params.id).session(session);
    if (!transaction) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const product = await Product.findOne({ productCode: transaction.productCode }).session(session);
    if (product) {
      if (transaction.transactionType === 'Stock In') {
        product.quantityInStock -= transaction.quantityMoved;
      } else {
        product.quantityInStock += transaction.quantityMoved;
      }
      await product.save({ session });
    }

    await StockTransaction.findByIdAndDelete(req.params.id).session(session);
    await session.commitTransaction();
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getReport = async (req, res) => {
  try {
    const { type } = req.query;
    const now = new Date();
    let startDate;

    if (type === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (type === 'weekly') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.getFullYear(), now.getMonth(), diff);
    } else if (type === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      return res.status(400).json({ message: 'Invalid report type. Use daily, weekly, or monthly.' });
    }

    const transactions = await StockTransaction.find({
      transactionDate: { $gte: startDate, $lte: now }
    }).sort({ transactionDate: -1 });

    const stockIn = transactions.filter(t => t.transactionType === 'Stock In');
    const stockOut = transactions.filter(t => t.transactionType === 'Stock Out');
    const products = await Product.find();

    const totalStockIn = stockIn.reduce((sum, t) => sum + t.quantityMoved, 0);
    const totalStockOut = stockOut.reduce((sum, t) => sum + t.quantityMoved, 0);
    const availableStock = products.reduce((sum, p) => sum + p.quantityInStock, 0);
    const totalValue = products.reduce((sum, p) => sum + (p.quantityInStock * p.unitPrice), 0);

    res.json({
      type,
      period: { start: startDate, end: now },
      summary: {
        totalStockIn,
        totalStockOut,
        availableStock,
        totalValue,
        totalTransactions: transactions.length,
        stockInCount: stockIn.length,
        stockOutCount: stockOut.length
      },
      stockIn,
      stockOut,
      products
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [products, warehouses, transactions] = await Promise.all([
      Product.find(),
      Warehouse.find(),
      StockTransaction.find().sort({ transactionDate: -1 }).limit(10)
    ]);

    const totalProducts = products.length;
    const totalWarehouses = warehouses.length;
    const totalTransactions = await StockTransaction.countDocuments();
    const availableStock = products.reduce((sum, p) => sum + p.quantityInStock, 0);
    const totalValue = products.reduce((sum, p) => sum + (p.quantityInStock * p.unitPrice), 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTransactions = await StockTransaction.find({ transactionDate: { $gte: today } });
    const todayStockIn = todayTransactions.filter(t => t.transactionType === 'Stock In').reduce((sum, t) => sum + t.quantityMoved, 0);
    const todayStockOut = todayTransactions.filter(t => t.transactionType === 'Stock Out').reduce((sum, t) => sum + t.quantityMoved, 0);

    const lowStockProducts = products.filter(p => p.quantityInStock < 10).length;

    res.json({
      totalProducts,
      totalWarehouses,
      totalTransactions,
      availableStock,
      totalValue,
      todayStockIn,
      todayStockOut,
      todayTransactions: todayTransactions.length,
      lowStockProducts,
      recentTransactions: transactions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTransaction, getTransactions, getTransactionById,
  updateTransaction, deleteTransaction, getReport, getDashboardStats
};
