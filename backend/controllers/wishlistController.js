const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { AppError } = require('../middleware/errorMiddleware');

async function getWishlist(req, res, next) {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
            'products',
            'name slug brand price mrp discountPercent stock sizes colors images rating numReviews active'
        );
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [] });
        }
        const activeProducts = wishlist.products.filter((p) => p && p.active);
        res.status(200).json({ success: true, products: activeProducts });
    } catch (err) {
        next(err);
    }
}

async function toggleWishlist(req, res, next) {
    try {
        const { productId } = req.body;
        const product = await Product.findOne({ _id: productId, active: true });
        if (!product) return next(new AppError('Product not found.', 404));

        let wishlist = await Wishlist.findOne({ user: req.user._id });
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [] });
        }

        const idx = wishlist.products.findIndex((id) => id.toString() === productId);
        let added = false;
        if (idx > -1) {
            wishlist.products.splice(idx, 1);
        } else {
            wishlist.products.push(product._id);
            added = true;
        }

        await wishlist.save();
        await wishlist.populate(
            'products',
            'name slug brand price mrp discountPercent stock sizes colors images rating numReviews active'
        );

        res.status(200).json({
            success: true,
            added,
            products: wishlist.products.filter((p) => p && p.active)
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { getWishlist, toggleWishlist };
