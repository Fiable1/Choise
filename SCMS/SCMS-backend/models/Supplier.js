const mongoose = require('mongoose');
const Counter = require('./Counter');

const supplierSchema = new mongoose.Schema({
  supplierCode: {
    type: Number,
    unique: true
  },
  supplierName: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true,
    maxlength: [200, 'Supplier name cannot exceed 200 characters']
  },
  telephone: {
    type: String,
    required: [true, 'Telephone is required'],
    trim: true,
    validate: {
      validator: function (v) {
        return /^(\+2507\d{8}|07\d{8})$/.test(v);
      },
      message: 'Please provide a valid Rwandan phone number (+2507XXXXXXXX or 07XXXXXXXX)'
    }
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    maxlength: [500, 'Address cannot exceed 500 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

supplierSchema.virtual('shipments', {
  ref: 'Shipment',
  localField: '_id',
  foreignField: 'supplier'
});

supplierSchema.virtual('deliveries', {
  ref: 'Delivery',
  localField: '_id',
  foreignField: 'supplier'
});

supplierSchema.pre('save', async function (next) {
  if (this.isNew && !this.supplierCode) {
    this.supplierCode = await Counter.getNextSequence('supplierCode');
  }
  next();
});

supplierSchema.index({ supplierName: 'text', email: 'text' });

module.exports = mongoose.model('Supplier', supplierSchema);
