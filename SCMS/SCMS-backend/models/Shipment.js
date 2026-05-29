const mongoose = require('mongoose');
const Counter = require('./Counter');

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: Number,
    unique: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: [true, 'Supplier is required']
  },
  shipmentDate: {
    type: Date,
    required: [true, 'Shipment date is required'],
    default: Date.now
  },
  shipmentStatus: {
    type: String,
    enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
    maxlength: [300, 'Destination cannot exceed 300 characters']
  },
  items: {
    type: String,
    trim: true,
    maxlength: [500, 'Items description cannot exceed 500 characters']
  },
  quantity: {
    type: Number,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

shipmentSchema.virtual('deliveries', {
  ref: 'Delivery',
  localField: '_id',
  foreignField: 'shipment'
});

shipmentSchema.pre('save', async function (next) {
  if (this.isNew && !this.shipmentNumber) {
    this.shipmentNumber = await Counter.getNextSequence('shipmentNumber');
  }
  next();
});

shipmentSchema.index({ shipmentStatus: 1, shipmentDate: -1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
