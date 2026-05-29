const express = require('express');
const { createSale, getSales, getSaleById, updateSale, deleteSale, getReport, getDashboardStats } = require('../controllers/saleController');
const { generateSalesReport, generateCustomerReport, generateProductReport } = require('../services/reportService');
const { generateReceipt } = require('../services/receiptService');
const auth = require('../middleware/auth');
const { validateSale, validateId } = require('../validation/validators');
const router = express.Router();

router.get('/dashboard', auth, getDashboardStats);
router.get('/reports', auth, getReport);
router.post('/', auth, validateSale, createSale);
router.get('/', auth, getSales);
router.get('/:id', auth, validateId, getSaleById);
router.put('/:id', auth, validateId, updateSale);
router.delete('/:id', auth, validateId, deleteSale);

router.get('/reports/pdf/sales', auth, async (req, res) => {
  try { await generateSalesReport(res); } catch (err) { res.status(500).json({ message: err.message }); }
});
router.get('/reports/pdf/customers', auth, async (req, res) => {
  try { await generateCustomerReport(res); } catch (err) { res.status(500).json({ message: err.message }); }
});
router.get('/reports/pdf/products', auth, async (req, res) => {
  try { await generateProductReport(res); } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id/receipt', auth, async (req, res) => {
  try {
    const Sale = require('../models/Sale');
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    await generateReceipt(sale, res);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
