const mongoose = require('mongoose');
const salarySchema = new mongoose.Schema({
  employeeNumber: { type: String, required: true, trim: true },
  employeeName: { type: String, required: true, trim: true },
  departmentCode: { type: String, required: true, trim: true },
  departmentName: { type: String, required: true, trim: true },
  grossSalary: { type: Number, required: true, min: 0 },
  totalDeduction: { type: Number, required: true, min: 0 },
  netSalary: { type: Number, required: true, min: 0 },
  monthOfPayment: { type: String, required: true, trim: true }
}, { timestamps: true });
module.exports = mongoose.model('Salary', salarySchema);
