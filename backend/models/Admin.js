const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        ownerName: { type: String, required: true, trim: true },
        ownerRole: { type: String, default: 'Founder & Store Administrator', trim: true },
        storeName: { type: String, default: 'NV Fashion', trim: true },
        domainName: { type: String, default: 'nvfashion.com', trim: true },
        supportEmail: { type: String, default: 'support@nvfashion.com', trim: true },
        phone: { type: String, default: '+91 98200 53308', trim: true },
        storeAddress: {
            type: String,
            default: 'Plot 14, Kala Ghoda Heritage Precinct, Mumbai 400001',
            trim: true
        },
        gstNumber: { type: String, default: '27AABCN1234F1Z5', trim: true },
        freeShippingThreshold: { type: Number, default: 1999, min: 0 },
        deliveryFee: { type: Number, default: 99, min: 0 },
        codEnabled: { type: Boolean, default: true },
        codMaxOrderAmount: { type: Number, default: 15000, min: 0 },
        codBlockedPincodes: { type: [String], default: [] },
        upiId: { type: String, default: 'nvfashion@upi', trim: true }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
