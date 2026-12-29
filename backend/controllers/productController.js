const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { AppError } = require('../middleware/errorMiddleware');

async function getProducts(req, res, next) {
    try {
        const {
            category,
            subcategory,
            gender,
            brand,
            minPrice,
            maxPrice,
            size,
            color,
            minRating,
            minDiscount,
            inStock,
            search,
            featured,
            trending,
            newArrival,
            bestseller,
            winter,
            premium,
            festive,
            exclude,
            sort = 'featured',
            page = 1,
            limit = 24
        } = req.query;

        const filter = { active: true };

        if (exclude) {
            const excludeIds = String(exclude)
                .split(',')
                .map((id) => id.trim())
                .filter((id) => mongoose.isValidObjectId(id));
            if (excludeIds.length) {
                filter._id = { $nin: excludeIds };
            }
        }

        if (category && category !== 'All') {
            if (mongoose.isValidObjectId(category)) {
                filter.category = category;
            } else {
                const rawCat = category.trim();
                const slugCat = rawCat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                const escaped = rawCat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                filter.$and = filter.$and || [];
                filter.$and.push({
                    $or: [
                        { categorySlug: slugCat },
                        { categoryName: { $regex: `^${escaped}$`, $options: 'i' } },
                        { subcategory: { $regex: `^${escaped}$`, $options: 'i' } }
                    ]
                });
            }
        }

        if (subcategory) {
            const escapedSub = subcategory.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.subcategory = { $regex: `^${escapedSub}$`, $options: 'i' };
        }

        // Strict gender isolation: Men's Collection shows ONLY men's, Women's Collection shows ONLY women's
        if (gender && ['men', 'women', 'unisex'].includes(gender.toLowerCase())) {
            filter.gender = gender.toLowerCase();
        }

        if (brand) {
            const brands = String(brand).split(',').map((b) => b.trim()).filter(Boolean);
            if (brands.length) filter.brand = { $in: brands };
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        if (size) {
            const sizes = String(size).split(',').map((s) => s.trim()).filter(Boolean);
            if (sizes.length) filter.sizes = { $in: sizes };
        }

        if (color) {
            const colors = String(color).split(',').map((c) => c.trim()).filter(Boolean);
            if (colors.length) filter.colors = { $in: colors };
        }

        if (minRating) filter.rating = { $gte: Number(minRating) };
        if (minDiscount) filter.discountPercent = { $gte: Number(minDiscount) };
        if (inStock === 'true' || inStock === '1') filter.stock = { $gt: 0 };
        if (featured === 'true') filter.isFeatured = true;
        if (trending === 'true') filter.isTrending = true;
        if (newArrival === 'true') filter.isNewArrival = true;
        if (bestseller === 'true') filter.isBestSeller = true;
        if (winter === 'true') filter.isWinter = true;
        if (premium === 'true') filter.isPremium = true;
        if (festive === 'true') filter.isFestive = true;

        if (search && String(search).trim()) {
            const q = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.$and = filter.$and || [];
            filter.$and.push({
                $or: [
                    { name: { $regex: q, $options: 'i' } },
                    { brand: { $regex: q, $options: 'i' } },
                    { categoryName: { $regex: q, $options: 'i' } },
                    { subcategory: { $regex: q, $options: 'i' } },
                    { description: { $regex: q, $options: 'i' } }
                ]
            });
        }

        let sortObj = { isFeatured: -1, createdAt: -1 };
        if (sort === 'price_asc') sortObj = { price: 1 };
        else if (sort === 'price_desc') sortObj = { price: -1 };
        else if (sort === 'rating') sortObj = { rating: -1, numReviews: -1 };
        else if (sort === 'newest') sortObj = { createdAt: -1 };
        else if (sort === 'popularity') sortObj = { salesCount: -1, rating: -1 };
        else if (sort === 'discount') sortObj = { discountPercent: -1 };

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.min(60, Math.max(1, Number(limit)));
        const skip = (pageNum - 1) * limitNum;

        const [products, total, brands] = await Promise.all([
            Product.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
            Product.countDocuments(filter),
            Product.distinct('brand', { active: true })
        ]);

        res.status(200).json({
            success: true,
            products,
            brands,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                pages: Math.ceil(total / limitNum)
            }
        });
    } catch (err) {
        next(err);
    }
}

async function searchSuggestions(req, res, next) {
    try {
        const q = String(req.query.q || '').trim();
        if (!q) {
            return res.status(200).json({ success: true, products: [], categories: [] });
        }

        const [products, categories] = await Promise.all([
            Product.find({
                active: true,
                $or: [
                    { name: { $regex: q, $options: 'i' } },
                    { brand: { $regex: q, $options: 'i' } },
                    { categoryName: { $regex: q, $options: 'i' } }
                ]
            })
                .select('name slug price mrp images categoryName brand')
                .limit(6)
                .lean(),
            Category.find({
                isActive: true,
                name: { $regex: q, $options: 'i' }
            })
                .select('name slug')
                .limit(4)
                .lean()
        ]);

        res.status(200).json({ success: true, products, categories });
    } catch (err) {
        next(err);
    }
}

async function getProductsByCategory(req, res, next) {
    try {
        const { categoryId } = req.params;
        let cat = null;
        if (mongoose.isValidObjectId(categoryId)) {
            cat = await Category.findById(categoryId).lean();
        } else {
            cat = await Category.findOne({ slug: categoryId.toLowerCase() }).lean();
        }

        if (!cat) {
            return next(new AppError('Category not found.', 404));
        }

        req.query.category = cat._id.toString();
        return getProducts(req, res, next);
    } catch (err) {
        next(err);
    }
}

async function getProductById(req, res, next) {
    try {
        const { id } = req.params;
        const query = mongoose.isValidObjectId(id)
            ? { _id: id, active: true }
            : { $or: [{ slug: id }, { legacyId: id }], active: true };

        const product = await Product.findOne(query).populate('category', 'name slug').lean();
        if (!product) {
            return next(new AppError('Product not found.', 404));
        }

        const [reviews, relatedProducts] = await Promise.all([
            Review.find({ product: product._id, isApproved: true })
                .sort({ createdAt: -1 })
                .limit(20)
                .lean(),
            Product.find({
                active: true,
                category: product.category._id || product.category,
                _id: { $ne: product._id }
            })
                .limit(4)
                .lean()
        ]);

        res.status(200).json({
            success: true,
            product,
            reviews,
            relatedProducts
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getProducts,
    searchSuggestions,
    getProductsByCategory,
    getProductById
};
