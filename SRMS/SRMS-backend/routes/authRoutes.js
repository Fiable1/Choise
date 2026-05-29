const express = require('express');
const { login, register } = require('../controllers/authController');
const { validateLogin, validatePassword } = require('../validation/validators');
const router = express.Router();

router.post('/login', validateLogin, login);
router.post('/register', validatePassword, register);

module.exports = router;
