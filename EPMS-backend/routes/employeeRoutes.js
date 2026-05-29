const express = require('express');
const { createEmployee, getEmployees } = require('../controllers/employeeController');
const auth = require('../middleware/auth');
const router = express.Router();
router.post('/', auth, createEmployee); router.get('/', auth, getEmployees);
module.exports = router;
