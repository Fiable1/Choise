const express = require('express');
const router = express.Router();
const { createDelivery, getDeliveries, getDelivery, updateDelivery, deleteDelivery, updateStatus } = require('../controllers/deliveryController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getDeliveries)
  .post(createDelivery);
router.route('/:id')
  .get(getDelivery)
  .put(updateDelivery)
  .delete(deleteDelivery);
router.patch('/:id/status', updateStatus);

module.exports = router;
