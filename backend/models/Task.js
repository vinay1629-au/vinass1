const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    // Treat the logged-in user as the driver
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // e-Challan core
    eChallanNumber: { type: String, unique: true, index: true },
    type: {
      type: String,
      enum: ['speeding', 'red_light', 'signal_jump', 'lane_violation'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['issued', 'paid', 'contested', 'cancelled'],
      default: 'issued',
      index: true,
    },

    // Context
    location: { type: String, required: true, trim: true },
    timestamp: { type: Date, default: Date.now, index: true },

    // Optional telemetry
    speedObserved: { type: Number },
    speedLimit: { type: Number },

    // Metadata
    cameraName: { type: String, trim: true },
    vehicleNumber: { type: String, trim: true },
  },
  { timestamps: true }
);

// helpful compound indexes
taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, status: 1, createdAt: -1 });

taskSchema.pre('save', function (next) {
  if (!this.eChallanNumber) {
    const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    this.eChallanNumber = `ECH-${Date.now()}-${rnd}`;
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
