const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true, trim: true },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
        gender: {
            type: String,
            enum: ['men', 'women', 'unisex'],
            default: 'unisex',
            index: true
        },
        isWinter: { type: Boolean, default: false, index: true },
        subtitle: { type: String, default: '', trim: true },
        badge: { type: String, default: '', trim: true },
        image: { type: String, default: '' },
        displayOrder: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true, index: true }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Category || mongoose.model('Category', categorySchema);
