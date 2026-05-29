const express = require('express');
const { login, register, getProfile } = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validateLogin, validatePassword } = require('../validation/validators');
const router = express.Router();

router.post('/login', validateLogin, login);
router.post('/register', validatePassword, register);
router.get('/profile', auth, getProfile);

module.exports = router;
