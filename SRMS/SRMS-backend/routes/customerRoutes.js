const express = require('express');
const { createCustomer, getCustomers, getCustomerById } = require('../controllers/customerController');
const auth = require('../middleware/auth');
const { validateCustomer } = require('../validation/validators');
const router = express.Router();

router.post('/', auth, validateCustomer, createCustomer);
router.get('/', auth, getCustomers);
router.get('/:id', auth, getCustomerById);

module.exports = router;
