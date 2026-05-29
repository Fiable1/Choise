const express = require('express');
const { createProduct, getProducts, getProductById } = require('../controllers/productController');
const auth = require('../middleware/auth');
const { validateProduct } = require('../validation/validators');
const router = express.Router();

router.post('/', auth, validateProduct, createProduct);
router.get('/', auth, getProducts);
router.get('/:id', auth, getProductById);

module.exports = router;
