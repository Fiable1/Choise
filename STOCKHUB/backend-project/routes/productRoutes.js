const express = require('express');
const { 
  createProduct, getProducts, getProductById, 
  updateProduct, deleteProduct, getCategories 
} = require('../controllers/productController');
const auth = require('../middleware/auth');
const { validateProduct, validateId } = require('../validation/validators');
const router = express.Router();

router.post('/', auth, validateProduct, createProduct);
router.get('/', auth, getProducts);
router.get('/categories', auth, getCategories);
router.get('/:id', auth, validateId, getProductById);
router.put('/:id', auth, validateId, updateProduct);
router.delete('/:id', auth, validateId, deleteProduct);

module.exports = router;
