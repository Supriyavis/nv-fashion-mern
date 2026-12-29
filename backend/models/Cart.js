const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        size: { type: String, required: true, trim: true },
        color: { type: String, default: 'Classic', trim: true },
        qty: { type: Number, required: true, min: 1, max: 20 }
    },
    { _id: true }
);

const cartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
            index: true
        },
        items: { type: [cartItemSchema], default: [] },
        savedForLater: { type: [cartItemSchema], default: [] },
        appliedCouponCode: { type: String, default: null }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
