const express = require('express');
const router = express.Router();
const {
  createSupplier, getSuppliers, getSupplier, updateSupplier, deleteSupplier,
  getSupplierTemplates, getSupplierTemplate
} = require('../controllers/supplierController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/templates', getSupplierTemplates);
router.get('/templates/:id', getSupplierTemplate);
router.route('/')
  .get(getSuppliers)
  .post(createSupplier);
router.route('/:id')
  .get(getSupplier)
  .put(updateSupplier)
  .delete(deleteSupplier);

module.exports = router;
