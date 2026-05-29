const mongoose = require('mongoose');
const Counter = require('./Counter');

const deliverySchema = new mongoose.Schema({
  deliveryCode: {
    type: Number,
    unique: true
  },
  shipment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shipment',
    required: [true, 'Shipment is required']
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: [true, 'Supplier is required']
  },
  deliveryDate: {
    type: Date,
    required: [true, 'Delivery date is required'],
    default: Date.now
  },
  quantityDelivered: {
    type: Number,
    required: [true, 'Quantity delivered is required'],
    min: [1, 'Quantity must be at least 1']
  },
  deliveryStatus: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed', 'Partial'],
    default: 'Pending'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

deliverySchema.pre('save', async function (next) {
  if (this.isNew && !this.deliveryCode) {
    this.deliveryCode = await Counter.getNextSequence('deliveryCode');
  }
  next();
});

deliverySchema.index({ deliveryStatus: 1, deliveryDate: -1 });

module.exports = mongoose.model('Delivery', deliverySchema);
