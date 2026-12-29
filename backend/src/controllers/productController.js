const Product = require('../models/Product');
const { STAGE1_CATEGORIES } = require('../models/Product');

const CATEGORY_SHOWCASE_META = {
    "Women's Fashion": {
        tagline: 'Sarees, Kurtas, Tops & Ethnic',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80'
    },
    "Men's Fashion": {
        tagline: 'Shirts, T-Shirts, Kurtas & Jeans',
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80'
    },
    Footwear: {
        tagline: 'Sneakers, Loafers, Heels & Boots',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80'
    },
    Accessories: {
        tagline: 'Watches, Bags, Shawls & Jewelry',
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80'
    },
    Beauty: {
        tagline: 'Skincare, Lipsticks & Fragrances',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80'
    },
    Electronics: {
        tagline: 'Smartwatches, ANC Audio & Power',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
    },
    'Home & Living': {
        tagline: 'Bedding, Decor, Lamps & Dining',
        image: 'https://images.unsplash.com/photo-1616627561950-9f746e33018f?auto=format&fit=crop&w=600&q=80'
    }
};

async function getProducts(req, res, next) {
    try {
        const {
            category,
            subCategory,
            brand,
            search,
            minPrice,
            maxPrice,
            minRating,
            minDiscount,
            section,
            ids,
            sort = 'featured',
            page = 1,
            limit = 40
        } = req.query;

        const filter = { active: { $ne: false } };

        if (category && category !== 'All') filter.category = category;
        if (subCategory) filter.subCategory = subCategory;
        if (brand) filter.brand = brand;
        if (ids) {
            const idList = String(ids).split(',').map((s) => s.trim()).filter(Boolean);
            if (idList.length) filter.id = { $in: idList };
        }

        if (minPrice || maxPrice) {
            filter.discountedPrice = {};
            if (minPrice) filter.discountedPrice.$gte = Number(minPrice);
            if (maxPrice) filter.discountedPrice.$lte = Number(maxPrice);
        }
        if (minRating) filter.rating = { $gte: Number(minRating) };
        if (minDiscount) filter.discountPercentage = { $gte: Number(minDiscount) };

        if (section === 'trending') filter.isTrending = true;
        else if (section === 'bestseller') filter.isBestSeller = true;
        else if (section === 'new') filter.isNewArrival = true;
        else if (section === 'deals') filter.isTopDeal = true;
        else if (section === 'recommended') filter.isFeatured = true;

        if (search && String(search).trim()) {
            const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            filter.$or = [
                { name: regex },
                { brand: regex },
                { category: regex },
                { subCategory: regex },
                { description: regex }
            ];
        }

        let sortSpec = { isFeatured: -1, rating: -1, createdAt: -1 };
        if (sort === 'price-asc') sortSpec = { discountedPrice: 1 };
        else if (sort === 'price-desc') sortSpec = { discountedPrice: -1 };
        else if (sort === 'rating') sortSpec = { rating: -1, reviewsCount: -1 };
        else if (sort === 'discount') sortSpec = { discountPercentage: -1 };
        else if (sort === 'newest') sortSpec = { isNewArrival: -1, createdAt: -1 };

        const pageNum = Math.max(1, Number(page) || 1);
        const limitNum = Math.min(120, Math.max(1, Number(limit) || 40));
        const skip = (pageNum - 1) * limitNum;

        const [products, total] = await Promise.all([
            Product.find(filter).sort(sortSpec).skip(skip).limit(limitNum).lean(),
            Product.countDocuments(filter)
        ]);

        res.json({
            products,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.max(1, Math.ceil(total / limitNum))
            }
        });
    } catch (err) {
        next(err);
    }
}

async function getCategories(req, res, next) {
    try {
        const agg = await Product.aggregate([
            { $match: { active: { $ne: false } } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);
        const countMap = new Map(agg.map((a) => [a._id, a.count]));

        const categories = STAGE1_CATEGORIES.map((name) => ({
            name,
            count: countMap.get(name) || 0,
            tagline: CATEGORY_SHOWCASE_META[name]?.tagline || '',
            image: CATEGORY_SHOWCASE_META[name]?.image || ''
        }));

        res.json({ categories });
    } catch (err) {
        next(err);
    }
}

async function getBrands(req, res, next) {
    try {
        const agg = await Product.aggregate([
            { $match: { active: { $ne: false } } },
            {
                $group: {
                    _id: '$brand',
                    count: { $sum: 1 },
                    avgRating: { $avg: '$rating' },
                    sampleImage: { $first: '$image' }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 12 }
        ]);

        const brands = agg.map((b) => ({
            name: b._id,
            count: b.count,
            avgRating: Number((b.avgRating || 4.6).toFixed(1)),
            image: b.sampleImage
        }));

        res.json({ brands });
    } catch (err) {
        next(err);
    }
}

async function getSearchSuggestions(req, res, next) {
    try {
        const q = String(req.query.q || '').trim();
        if (!q) return res.json({ suggestions: [] });

        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const matches = await Product.find({
            active: { $ne: false },
            $or: [{ name: regex }, { brand: regex }, { category: regex }, { subCategory: regex }]
        })
            .select('id name brand category discountedPrice image')
            .limit(8)
            .lean();

        res.json({ suggestions: matches });
    } catch (err) {
        next(err);
    }
}

async function getProductById(req, res, next) {
    try {
        const product = await Product.findOne({ id: req.params.id, active: { $ne: false } }).lean();
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const related = await Product.find({
            category: product.category,
            id: { $ne: product.id },
            active: { $ne: false }
        })
            .sort({ rating: -1 })
            .limit(8)
            .lean();

        res.json({ product, related });
    } catch (err) {
        next(err);
    }
}

async function createProduct(req, res, next) {
    try {
        const {
            name,
            brand = 'NV Couture',
            category,
            subCategory = '',
            originalPrice,
            discountedPrice,
            stock = 15,
            sizes = ['Free Size'],
            image,
            description = ''
        } = req.body;

        if (!name || !category || !discountedPrice || !image) {
            return res.status(400).json({ error: 'Name, category, discountedPrice, and image are required.' });
        }

        const orig = Number(originalPrice || Math.round(Number(discountedPrice) * 1.3));
        const disc = Number(discountedPrice);
        const discountPercentage = orig > disc ? Math.round(((orig - disc) / orig) * 100) : 0;

        const product = await Product.create({
            id: `nv-${Date.now()}`,
            name: String(name).trim(),
            brand: String(brand).trim(),
            category,
            subCategory,
            originalPrice: orig,
            discountedPrice: disc,
            discountPercentage,
            stock: Number(stock),
            sizes,
            image,
            description,
            isNewArrival: true
        });

        res.status(201).json({ product });
    } catch (err) {
        next(err);
    }
}

async function updateProduct(req, res, next) {
    try {
        const updated = await Product.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true, runValidators: true }
        ).lean();
        if (!updated) return res.status(404).json({ error: 'Product not found' });
        res.json({ product: updated });
    } catch (err) {
        next(err);
    }
}

async function deleteProduct(req, res, next) {
    try {
        const deleted = await Product.findOneAndDelete({ id: req.params.id });
        if (!deleted) return res.status(404).json({ error: 'Product not found' });
        res.json({ deletedId: req.params.id });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getProducts,
    getCategories,
    getBrands,
    getSearchSuggestions,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
