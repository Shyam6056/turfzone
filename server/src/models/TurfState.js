const mongoose = require('mongoose');

const TurfStateSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    turfs: { type: Array, default: [] },
    pricingRules: { type: Object, default: {} },
    coupons: { type: Array, default: [] },
    bookings: { type: Array, default: [] },
    blocks: { type: Array, default: [] },
    teams: { type: Array, default: [] },
    tournaments: { type: Array, default: [] },
    inquiries: { type: Array, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TurfState', TurfStateSchema);
