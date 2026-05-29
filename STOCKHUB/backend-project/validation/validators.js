const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

const validateName = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isAlpha('en-US', { ignore: ' ' }).withMessage('Username must contain only letters and spaces')
    .isLength({ min: 2, max: 50 }).withMessage('Username must be between 2 and 50 characters'),
  handleValidationErrors
];

const validatePhone = [
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^07\d{8}$/).withMessage('Phone must be a valid Rwanda number starting with 07 with exactly 10 digits'),
  handleValidationErrors
];

const validateEmail = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  handleValidationErrors
];

const validatePassword = [
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password must contain at least one special character'),
  handleValidationErrors
];

const validateLogin = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const validateProduct = [
  body('productCode').trim().notEmpty().withMessage('Product code is required'),
  body('productName').trim().notEmpty().withMessage('Product name is required')
    .isAlpha('en-US', { ignore: ' ' }).withMessage('Product name must contain only letters and spaces'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('quantityInStock').isNumeric({ min: 0 }).withMessage('Quantity must be a non-negative number'),
  body('unitPrice').isNumeric({ min: 0 }).withMessage('Unit price must be a non-negative number'),
  body('supplierName').trim().notEmpty().withMessage('Supplier name is required'),
  body('warehouseCode').trim().notEmpty().withMessage('Warehouse code is required'),
  handleValidationErrors
];

const validateWarehouse = [
  body('warehouseCode').trim().notEmpty().withMessage('Warehouse code is required'),
  body('warehouseName').trim().notEmpty().withMessage('Warehouse name is required'),
  body('warehouseLocation').trim().notEmpty().withMessage('Warehouse location is required'),
  handleValidationErrors
];

const validateTransaction = [
  body('productCode').trim().notEmpty().withMessage('Product code is required'),
  body('warehouseCode').trim().notEmpty().withMessage('Warehouse code is required'),
  body('quantityMoved').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('transactionType').isIn(['Stock In', 'Stock Out']).withMessage('Transaction type must be Stock In or Stock Out'),
  handleValidationErrors
];

const validateId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateName,
  validatePhone,
  validateEmail,
  validatePassword,
  validateLogin,
  validateProduct,
  validateWarehouse,
  validateTransaction,
  validateId
};
