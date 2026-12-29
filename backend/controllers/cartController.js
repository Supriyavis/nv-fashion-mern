const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Admin = require('../models/Admin');
const { FREE_SHIPPING_THRESHOLD } = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

async function buildCartResponse(cartDoc) {
    await cartDoc.populate('items.product', 'name slug brand price mrp discountPercent stock sizes colors images active');
    await cartDoc.populate('savedForLater.product', 'name slug brand price mrp discountPercent stock sizes colors images active');

    // Filter out any deleted products
    const validItems = cartDoc.items.filter((i) => i.product && i.product.active);
    const validSaved = cartDoc.savedForLater.filter((i) => i.product && i.product.active);

    if (validItems.length !== cartDoc.items.length || validSaved.length !== cartDoc.savedForLater.length) {
        cartDoc.items = validItems;
        cartDoc.savedForLater = validSaved;
        await cartDoc.save();
    }

    let mrpTotal = 0;
    let subtotal = 0;

    for (const item of validItems) {
        mrpTotal += Number(item.product.mrp || item.product.price) * item.qty;
        subtotal += Number(item.product.price) * item.qty;
    }

    const productSavings = Math.max(0, mrpTotal - subtotal);

    let discount = 0;
    let appliedCoupon = null;

    if (cartDoc.appliedCouponCode && subtotal > 0) {
        const coupon = await Coupon.findOne({ code: cartDoc.appliedCouponCode, isActive: true });
        if (
            coupon &&
            (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
            (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
            subtotal >= coupon.minOrderValue
        ) {
            discount =
                coupon.discountType === 'percent'
                    ? Math.round((subtotal * coupon.discountValue) / 100)
                    : coupon.discountValue;
            if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
            discount = Math.min(subtotal, discount);
            appliedCoupon = { code: coupon.code, description: coupon.description, discount };
        } else {
            cartDoc.appliedCouponCode = null;
            await cartDoc.save();
        }
    }

    const admin = await Admin.findOne({}).lean();
    const freeShipThreshold = admin?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
    const baseDeliveryFee = admin?.deliveryFee ?? 99;
    const deliveryFee = subtotal === 0 || subtotal >= freeShipThreshold ? 0 : baseDeliveryFee;
    const total = Math.max(0, subtotal - discount + deliveryFee);

    return {
        items: validItems,
        savedForLater: validSaved,
        appliedCoupon,
        summary: {
            itemCount: validItems.reduce((sum, i) => sum + i.qty, 0),
            mrpTotal,
            subtotal,
            productSavings,
            discount,
            deliveryFee,
            freeShipThreshold,
            total,
            totalSavings: productSavings + discount
        }
    };
}

async function getOrCreateCart(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
        cart = await Cart.create({ user: userId, items: [], savedForLater: [] });
    }
    return cart;
}

async function getCart(req, res, next) {
    try {
        const cart = await getOrCreateCart(req.user._id);
        const data = await buildCartResponse(cart);
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
}

async function addToCart(req, res, next) {
    try {
        const { productId, size, color = 'Classic', qty = 1 } = req.body;
        const product = await Product.findOne({ _id: productId, active: true });
        if (!product) return next(new AppError('Product not found or unavailable.', 404));
        if (product.stock < 1) return next(new AppError('This product is out of stock.', 400));

        const cart = await getOrCreateCart(req.user._id);
        const existingIdx = cart.items.findIndex(
            (i) => i.product.toString() === productId && i.size === size && i.color === color
        );

        const requestedQty = existingIdx > -1 ? cart.items[existingIdx].qty + Number(qty) : Number(qty);
        if (requestedQty > product.stock) {
            return next(new AppError(`Only ${product.stock} units available in stock.`, 400));
        }

        if (existingIdx > -1) {
            cart.items[existingIdx].qty = Math.min(20, requestedQty);
        } else {
            cart.items.push({ product: product._id, size, color, qty: Number(qty) });
        }

        await cart.save();
        const data = await buildCartResponse(cart);
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
}

async function updateCartItem(req, res, next) {
    try {
        const { itemId, qty, action } = req.body; // action: 'qty' | 'saveForLater' | 'moveToCart'
        const cart = await getOrCreateCart(req.user._id);

        if (action === 'saveForLater') {
            const idx = cart.items.findIndex((i) => i._id.toString() === itemId);
            if (idx === -1) return next(new AppError('Cart item not found.', 404));
            const [item] = cart.items.splice(idx, 1);
            cart.savedForLater.push({
                product: item.product,
                size: item.size,
                color: item.color,
                qty: item.qty
            });
        } else if (action === 'moveToCart') {
            const idx = cart.savedForLater.findIndex((i) => i._id.toString() === itemId);
            if (idx === -1) return next(new AppError('Saved item not found.', 404));
            const [item] = cart.savedForLater.splice(idx, 1);
            const product = await Product.findById(item.product);
            if (!product || !product.active || product.stock < 1) {
                return next(new AppError('Product is currently out of stock.', 400));
            }
            cart.items.push({
                product: item.product,
                size: item.size,
                color: item.color,
                qty: Math.min(item.qty, product.stock)
            });
        } else {
            const item = cart.items.id(itemId);
            if (!item) return next(new AppError('Cart item not found.', 404));

            const nextQty = Number(qty);
            if (nextQty <= 0) {
                cart.items.pull(itemId);
            } else {
                const product = await Product.findById(item.product);
                if (!product || nextQty > product.stock) {
                    return next(new AppError(`Only ${product ? product.stock : 0} units in stock.`, 400));
                }
                item.qty = Math.min(20, nextQty);
            }
        }

        await cart.save();
        const data = await buildCartResponse(cart);
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
}

async function removeFromCart(req, res, next) {
    try {
        const itemId = req.body.itemId || req.query.itemId || req.params.itemId;
        const fromSaved = req.body.fromSaved === true || req.query.fromSaved === '1';

        const cart = await getOrCreateCart(req.user._id);
        if (fromSaved) {
            cart.savedForLater.pull(itemId);
        } else {
            cart.items.pull(itemId);
        }

        await cart.save();
        const data = await buildCartResponse(cart);
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
}

async function applyCouponToCart(req, res, next) {
    try {
        const code = String(req.body.code || '').trim().toUpperCase();
        const cart = await getOrCreateCart(req.user._id);
        cart.appliedCouponCode = code || null;
        await cart.save();

        const data = await buildCartResponse(cart);
        if (code && !data.appliedCoupon) {
            return next(new AppError('Coupon is invalid, expired, or minimum order value not met.', 400));
        }

        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    applyCouponToCart
};
