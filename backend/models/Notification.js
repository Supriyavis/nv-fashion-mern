const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ['welcome', 'order', 'payment', 'shipping', 'delivery', 'cancellation', 'refund', 'stock'],
            default: 'order'
        },
        title: { type: String, required: true, trim: true },
        message: { type: String, required: true, trim: true },
        link: { type: String, default: '/account?tab=orders' },
        isRead: { type: Boolean, default: false, index: true }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
