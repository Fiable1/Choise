const express = require('express');
const { createDepartment, getDepartments } = require('../controllers/departmentController');
const auth = require('../middleware/auth');
const router = express.Router();
router.post('/', auth, createDepartment); router.get('/', auth, getDepartments);
module.exports = router;
