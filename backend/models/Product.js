const mongoose = require('mongoose');

const productImageSchema = new mongoose.Schema(
    {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        alt: { type: String, default: '' },
        label: { type: String, default: 'Front View' }
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        legacyId: { type: String, index: true },
        sku: { type: String, unique: true, sparse: true, trim: true, index: true },
        name: { type: String, required: true, trim: true, maxlength: 160 },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
        brand: { type: String, required: true, default: 'NV Couture', trim: true, index: true },
        gender: {
            type: String,
            enum: ['men', 'women', 'unisex'],
            required: true,
            default: 'women',
            index: true
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
            index: true
        },
        categoryName: { type: String, required: true, trim: true, index: true },
        categorySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
        subcategory: { type: String, default: '', trim: true, index: true },
        productType: { type: String, default: '', trim: true, index: true },
        collectionTag: { type: String, default: 'core', trim: true, index: true }, // men, women, winter, ethnic, casual, formal
        description: { type: String, required: true, trim: true },
        specifications: {
            fabric: { type: String, default: '' },
            material: { type: String, default: '' },
            pattern: { type: String, default: 'Solid / Woven' },
            fit: { type: String, default: 'Regular Fit' },
            care: { type: String, default: 'Dry Clean / Gentle Wash' },
            occasion: { type: String, default: '' },
            season: { type: String, default: 'All Season' }
        },
        price: { type: Number, required: true, min: 1, index: true },
        mrp: { type: Number, required: true, min: 1 },
        discountPercent: { type: Number, default: 0, min: 0, max: 95, index: true },
        stock: { type: Number, required: true, min: 0, default: 0 },
        sizes: { type: [String], default: ['S', 'M', 'L', 'XL'] },
        colors: { type: [String], default: ['Classic'] },
        images: { type: [productImageSchema], default: [] },
        rating: { type: Number, default: 4.5, min: 0, max: 5, index: true },
        numReviews: { type: Number, default: 0, min: 0 },
        salesCount: { type: Number, default: 0, min: 0, index: true },
        isFeatured: { type: Boolean, default: false, index: true },
        isTrending: { type: Boolean, default: false, index: true },
        isNewArrival: { type: Boolean, default: false, index: true },
        isBestSeller: { type: Boolean, default: false, index: true },
        isWinter: { type: Boolean, default: false, index: true },
        isPremium: { type: Boolean, default: false, index: true },
        isFestive: { type: Boolean, default: false, index: true },
        isDemoSeed: { type: Boolean, default: false, index: true },
        seedVersion: { type: Number, default: 0 },
        active: { type: Boolean, default: true, index: true }
    },
    { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', categoryName: 'text', subcategory: 'text', description: 'text' });

productSchema.pre('validate', function (next) {
    if (!this.categorySlug && this.categoryName) {
        this.categorySlug = String(this.categoryName)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

productSchema.pre('save', function (next) {
    if (this.mrp < this.price) {
        this.mrp = this.price;
    }
    this.discountPercent =
        this.mrp > this.price ? Math.round(((this.mrp - this.price) / this.mrp) * 100) : 0;
    next();
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
