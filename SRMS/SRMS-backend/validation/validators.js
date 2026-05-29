const { body, param, validationResult } = require('express-validator');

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

const validateLogin = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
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

const validateCustomer = [
  body('customerNumber').trim().notEmpty().withMessage('Customer number is required'),
  body('firstName').trim().notEmpty().withMessage('First name is required')
    .isAlpha('en-US', { ignore: ' ' }).withMessage('First name must contain only letters'),
  body('lastName').trim().notEmpty().withMessage('Last name is required')
    .isAlpha('en-US', { ignore: ' ' }).withMessage('Last name must contain only letters'),
  body('telephone').trim().notEmpty().withMessage('Telephone is required')
    .matches(/^07\d{8}$/).withMessage('Phone must start with 07 with exactly 10 digits'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  handleValidationErrors
];

const validateProduct = [
  body('productCode').trim().notEmpty().withMessage('Product code is required'),
  body('productName').trim().notEmpty().withMessage('Product name is required'),
  body('unitPrice').isNumeric({ min: 0 }).withMessage('Unit price must be a positive number'),
  handleValidationErrors
];

const validateSale = [
  body('invoiceNumber').trim().notEmpty().withMessage('Invoice number is required'),
  body('customerNumber').trim().notEmpty().withMessage('Customer number is required'),
  body('productCode').trim().notEmpty().withMessage('Product code is required'),
  body('quantitySold').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('totalAmountPaid').isNumeric({ min: 0 }).withMessage('Total amount must be a positive number'),
  body('salesDate').notEmpty().withMessage('Sales date is required'),
  body('paymentMethod').isIn(['Cash', 'Mobile Money', 'Bank Transfer', 'Card']).withMessage('Invalid payment method'),
  handleValidationErrors
];

const validateId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors, validateLogin, validatePassword,
  validateCustomer, validateProduct, validateSale, validateId
};
