const express = require('express');
const router = express.Router();
const { createShipment, getShipments, getShipment, updateShipment, deleteShipment, updateStatus } = require('../controllers/shipmentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getShipments)
  .post(createShipment);
router.route('/:id')
  .get(getShipment)
  .put(updateShipment)
  .delete(deleteShipment);
router.patch('/:id/status', updateStatus);

module.exports = router;
