const mongoose = require('mongoose');

const STAGE1_CATEGORIES = [
    "Women's Fashion",
    "Men's Fashion",
    'Footwear',
    'Accessories',
    'Beauty',
    'Electronics',
    'Home & Living'
];

const productSchema = new mongoose.Schema(
    {
        id: { type: String, required: true, unique: true, index: true },
        name: { type: String, required: true, trim: true },
        brand: { type: String, required: true, trim: true, default: 'NV Couture' },
        category: { type: String, required: true, enum: STAGE1_CATEGORIES, index: true },
        subCategory: { type: String, trim: true, default: '' },
        originalPrice: { type: Number, required: true, min: 0 },
        discountedPrice: { type: Number, required: true, min: 0 },
        discountPercentage: { type: Number, default: 0, min: 0, max: 95 },
        rating: { type: Number, default: 4.5, min: 0, max: 5 },
        reviewsCount: { type: Number, default: 120, min: 0 },
        stock: { type: Number, required: true, min: 0, default: 15 },
        sizes: { type: [String], default: ['Free Size'] },
        image: { type: String, required: true },
        description: { type: String, default: '' },
        isTrending: { type: Boolean, default: false },
        isBestSeller: { type: Boolean, default: false },
        isNewArrival: { type: Boolean, default: false },
        isTopDeal: { type: Boolean, default: false },
        isFeatured: { type: Boolean, default: false },
        active: { type: Boolean, default: true }
    },
    { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', category: 'text', subCategory: 'text', description: 'text' });

module.exports = mongoose.models.MernProduct || mongoose.model('MernProduct', productSchema, 'products');
module.exports.STAGE1_CATEGORIES = STAGE1_CATEGORIES;
