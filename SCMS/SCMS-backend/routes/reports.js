const express = require('express');
const router = express.Router();
const { getDashboardStats, getReport, getDailyReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/daily', getDailyReport);
router.get('/', getReport);

module.exports = router;
