const express = require('express');
const { 
  createWarehouse, getWarehouses, getWarehouseById, 
  updateWarehouse, deleteWarehouse 
} = require('../controllers/warehouseController');
const auth = require('../middleware/auth');
const { validateWarehouse, validateId } = require('../validation/validators');
const router = express.Router();

router.post('/', auth, validateWarehouse, createWarehouse);
router.get('/', auth, getWarehouses);
router.get('/:id', auth, validateId, getWarehouseById);
router.put('/:id', auth, validateId, updateWarehouse);
router.delete('/:id', auth, validateId, deleteWarehouse);

module.exports = router;
