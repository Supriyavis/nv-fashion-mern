const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
            required: true,
            index: true
        },
        orderId: { type: String, required: true, index: true },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        gateway: {
            type: String,
            enum: ['razorpay', 'cod'],
            required: true
        },
        method: { type: String, default: 'unknown' }, // card, upi, netbanking, wallet, qr, cod
        amount: { type: Number, required: true, min: 0 }, // in INR
        currency: { type: String, default: 'INR' },
        status: {
            type: String,
            enum: ['created', 'authorized', 'captured', 'failed', 'cancelled', 'pending_cod', 'collected_cod', 'refunded'],
            default: 'created',
            index: true
        },
        razorpayOrderId: { type: String, index: true },
        razorpayPaymentId: { type: String, index: true },
        razorpaySignature: { type: String },
        razorpayQrId: { type: String, index: true },
        qrImageUrl: { type: String },
        qrExpiresAt: { type: Date },
        processedWebhookEventIds: { type: [String], default: [] },
        failureReason: { type: String, default: '' },
        refundId: { type: String, default: '' },
        verifiedAt: { type: Date }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
