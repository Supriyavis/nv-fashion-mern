const Admin = require('../models/Admin');
const Coupon = require('../models/Coupon');
const { FREE_SHIPPING_THRESHOLD, COD_MAX_AMOUNT } = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

async function getStoreConfig(req, res, next) {
    try {
        const admin = await Admin.findOne({}).lean();
        const store = {
            storeName: admin?.storeName || 'NV Fashion',
            domainName: admin?.domainName || 'nvfashion.com',
            supportEmail: admin?.supportEmail || 'support@nvfashion.com',
            phone: admin?.phone || '+91 98200 53308',
            storeAddress: admin?.storeAddress || 'Plot 14, Kala Ghoda Heritage Precinct, Mumbai 400001',
            freeShippingThreshold: admin?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD,
            deliveryFee: admin?.deliveryFee ?? 99,
            codEnabled: admin?.codEnabled ?? true,
            codMaxOrderAmount: admin?.codMaxOrderAmount ?? COD_MAX_AMOUNT
        };
        res.status(200).json({ success: true, store });
    } catch (err) {
        next(err);
    }
}

async function validateCoupon(req, res, next) {
    try {
        const code = String(req.body.code || '').trim().toUpperCase();
        const subtotal = Number(req.body.subtotal || 0);

        if (!code) return next(new AppError('Coupon code is required.', 400));

        const coupon = await Coupon.findOne({ code, isActive: true });
        if (!coupon) {
            return next(new AppError('Invalid or inactive coupon code.', 404));
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
            return next(new AppError('This coupon has expired.', 400));
        }
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return next(new AppError('This coupon usage limit has been reached.', 400));
        }
        if (subtotal < coupon.minOrderValue) {
            return next(
                new AppError(
                    `Minimum order value of ₹${coupon.minOrderValue.toLocaleString('en-IN')} required for ${coupon.code}.`,
                    400
                )
            );
        }

        let discount =
            coupon.discountType === 'percent'
                ? Math.round((subtotal * coupon.discountValue) / 100)
                : coupon.discountValue;

        if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
        }
        discount = Math.min(subtotal, discount);

        res.status(200).json({
            success: true,
            coupon: {
                code: coupon.code,
                description: coupon.description,
                discount
            }
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { getStoreConfig, validateCoupon };
