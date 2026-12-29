const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: ['customer', 'admin'],
            default: 'customer',
            index: true
        },
        tier: {
            type: String,
            enum: ['Standard Shopper', 'Gold Member', 'Royal Platinum VIP'],
            default: 'Standard Shopper'
        },
        isActive: { type: Boolean, default: true },
        resetPasswordToken: { type: String, select: false },
        resetPasswordExpires: { type: Date, select: false },
        lastLoginAt: { type: Date }
    },
    { timestamps: true }
);

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(String(candidatePassword), this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(String(plainPassword), salt);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
