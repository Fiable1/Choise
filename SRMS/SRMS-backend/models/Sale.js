const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true, trim: true },
  customerNumber: { type: String, required: true, trim: true },
  customerName: { type: String, required: true, trim: true },
  productCode: { type: String, required: true, trim: true },
  productName: { type: String, required: true, trim: true },
  quantitySold: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalAmountPaid: { type: Number, required: true, min: 0 },
  salesDate: { type: Date, required: true, default: Date.now },
  paymentMethod: { type: String, required: true, enum: ['Cash', 'Mobile Money', 'Bank Transfer', 'Card'] }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
