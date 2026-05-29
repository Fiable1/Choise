const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema({
  productCode: {
    type: String,
    required: true,
    trim: true
  },
  productName: {
    type: String,
    required: true,
    trim: true
  },
  warehouseCode: {
    type: String,
    required: true,
    trim: true
  },
  warehouseName: {
    type: String,
    required: true,
    trim: true
  },
  transactionDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  quantityMoved: {
    type: Number,
    required: true,
    min: 1
  },
  transactionType: {
    type: String,
    required: true,
    enum: ['Stock In', 'Stock Out']
  },
  receiptNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  unitPrice: {
    type: Number,
    default: 0
  },
  totalValue: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
