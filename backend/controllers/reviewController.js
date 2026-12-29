const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { AppError } = require('../middleware/errorMiddleware');

async function recalculateProductRating(productId) {
    const stats = await Review.aggregate([
        { $match: { product: productId, isApproved: true } },
        {
            $group: {
                _id: '$product',
                avgRating: { $avg: '$rating' },
                count: { $sum: 1 }
            }
        }
    ]);

    if (stats.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            rating: Math.round(stats[0].avgRating * 10) / 10,
            numReviews: stats[0].count
        });
    } else {
        await Product.findByIdAndUpdate(productId, { rating: 4.5, numReviews: 0 });
    }
}

async function getProductReviews(req, res, next) {
    try {
        const reviews = await Review.find({
            product: req.params.productId,
            isApproved: true
        })
            .sort({ createdAt: -1 })
            .lean();
        res.status(200).json({ success: true, reviews });
    } catch (err) {
        next(err);
    }
}

async function createOrUpdateReview(req, res, next) {
    try {
        const { productId, rating, title = '', comment } = req.body;
        const product = await Product.findById(productId);
        if (!product) return next(new AppError('Product not found.', 404));

        const deliveredOrder = await Order.findOne({
            user: req.user._id,
            'items.product': product._id,
            orderStatus: 'Delivered'
        }).lean();

        const review = await Review.findOneAndUpdate(
            { product: product._id, user: req.user._id },
            {
                userName: req.user.name,
                rating: Number(rating),
                title,
                comment,
                isVerifiedPurchase: Boolean(deliveredOrder),
                isApproved: true
            },
            { new: true, upsert: true, runValidators: true }
        );

        await recalculateProductRating(product._id);
        res.status(201).json({ success: true, review });
    } catch (err) {
        next(err);
    }
}

async function deleteReview(req, res, next) {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return next(new AppError('Review not found.', 404));

        if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('Not authorized to delete this review.', 403));
        }

        const productId = review.product;
        await review.deleteOne();
        await recalculateProductRating(productId);

        res.status(200).json({ success: true, deletedId: req.params.id });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getProductReviews,
    createOrUpdateReview,
    deleteReview
};
