const mongoose = require('mongoose');

const ORDER_STATUSES = [
    'Placed',
    'Confirmed',
    'Processing',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
    'Return Requested',
    'Returned',
    'Refunded'
];

const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'];

const orderItemSchema = new mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        brand: { type: String, default: '' },
        image: { type: String, default: '' },
        size: { type: String, required: true },
        color: { type: String, default: 'Classic' },
        qty: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        mrp: { type: Number, required: true, min: 0 }
    },
    { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
    {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        note: { type: String, default: '' },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        orderId: { type: String, required: true, unique: true, index: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        items: { type: [orderItemSchema], required: true },
        shippingAddress: {
            fullName: { type: String, required: true },
            phone: { type: String, required: true },
            email: { type: String, required: true, lowercase: true },
            street: { type: String, required: true },
            landmark: { type: String, default: '' },
            city: { type: String, required: true },
            state: { type: String, required: true },
            pincode: { type: String, required: true }
        },
        shippingMethod: {
            type: String,
            enum: ['standard', 'express'],
            default: 'standard'
        },
        paymentMethod: {
            type: String,
            enum: ['RAZORPAY', 'UPI_QR', 'COD'],
            required: true
        },
        paymentStatus: {
            type: String,
            enum: PAYMENT_STATUSES,
            default: 'pending',
            index: true
        },
        orderStatus: {
            type: String,
            enum: ORDER_STATUSES,
            default: 'Placed',
            index: true
        },
        subtotal: { type: Number, required: true, min: 0 },
        discount: { type: Number, default: 0, min: 0 },
        couponCode: { type: String, default: null },
        deliveryFee: { type: Number, default: 0, min: 0 },
        totalAmount: { type: Number, required: true, min: 0 },
        codCollectedAmount: { type: Number, default: 0, min: 0 },
        codCollectedAt: { type: Date },
        codCollectedBy: { type: String, default: '' },
        cancellationReason: { type: String, default: '' },
        returnReason: { type: String, default: '' },
        refundAmount: { type: Number, default: 0, min: 0 },
        refundedAt: { type: Date },
        stockRestored: { type: Boolean, default: false },
        statusHistory: { type: [statusHistorySchema], default: [] },
        estimatedDelivery: { type: Date }
    },
    { timestamps: true }
);

orderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;
orderSchema.statics.PAYMENT_STATUSES = PAYMENT_STATUSES;

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
