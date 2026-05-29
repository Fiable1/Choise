const express = require('express');
const { 
  createTransaction, getTransactions, getTransactionById,
  updateTransaction, deleteTransaction, getReport, getDashboardStats
} = require('../controllers/transactionController');
const { 
  generateStockStatusReport, generateStockOutReport, 
  generateSalesReport, generateUserActivityReport, 
  generateSystemActivityReport 
} = require('../services/reportService');
const { generateReceipt } = require('../services/receiptService');
const auth = require('../middleware/auth');
const { validateTransaction, validateId } = require('../validation/validators');
const router = express.Router();

router.get('/dashboard', auth, getDashboardStats);
router.get('/reports', auth, getReport);
router.post('/', auth, validateTransaction, createTransaction);
router.get('/', auth, getTransactions);
router.get('/:id', auth, validateId, getTransactionById);
router.put('/:id', auth, validateId, updateTransaction);
router.delete('/:id', auth, validateId, deleteTransaction);

router.get('/reports/pdf/stock-status', auth, async (req, res) => {
  try { await generateStockStatusReport(res); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/reports/pdf/stockout', auth, async (req, res) => {
  try { await generateStockOutReport(res); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/reports/pdf/sales', auth, async (req, res) => {
  try { await generateSalesReport(res); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/reports/pdf/user-activity', auth, async (req, res) => {
  try { await generateUserActivityReport(res); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/reports/pdf/system-activity', auth, async (req, res) => {
  try { await generateSystemActivityReport(res); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id/receipt', auth, async (req, res) => {
  try {
    const StockTransaction = require('../models/StockTransaction');
    const transaction = await StockTransaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    await generateReceipt(transaction, res);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
