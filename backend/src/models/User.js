const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
        phone: { type: String, default: '', trim: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
        tier: {
            type: String,
            enum: ['Standard Shopper', 'Gold Member', 'NV Select VIP'],
            default: 'Gold Member'
        },
        address: { type: String, default: '' },
        city: { type: String, default: 'Mumbai' },
        pincode: { type: String, default: '' }
    },
    { timestamps: true }
);

module.exports = mongoose.models.MernUser || mongoose.model('MernUser', userSchema, 'users');
