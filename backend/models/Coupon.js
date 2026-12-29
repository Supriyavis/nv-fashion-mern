const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
        description: { type: String, default: '' },
        discountType: { type: String, enum: ['percent', 'flat'], required: true },
        discountValue: { type: Number, required: true, min: 1 },
        maxDiscount: { type: Number, default: null },
        minOrderValue: { type: Number, default: 0, min: 0 },
        usageLimit: { type: Number, default: null },
        usedCount: { type: Number, default: 0, min: 0 },
        expiresAt: { type: Date, default: null },
        isActive: { type: Boolean, default: true, index: true }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
