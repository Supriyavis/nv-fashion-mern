const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Admin = require('../models/Admin');
const Inventory = require('../models/Inventory');
const { FREE_SHIPPING_THRESHOLD, COD_MAX_AMOUNT } = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

async function generateUniqueOrderId() {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `NVF-${rand}`;
}

/**
 * Resolves items, validates stock & computes totals exclusively from MongoDB.
 */
async function prepareOrderSummary({ userId, itemsInput, couponCode, shippingMethod = 'standard' }) {
    if (!Array.isArray(itemsInput) || itemsInput.length === 0) {
        throw new AppError('Your shopping bag is empty.', 400);
    }

    const resolvedItems = [];
    let subtotal = 0;

    for (const reqItem of itemsInput) {
        const prodId = reqItem.productId || reqItem.product || reqItem.id;
        const prod = await Product.findOne({ _id: prodId, active: true }).lean();
        if (!prod) {
            throw new AppError('One or more products in your bag are no longer available.', 400);
        }
        const qty = Math.max(1, Number(reqItem.qty || 1));
        if (qty > prod.stock) {
            throw new AppError(`Only ${prod.stock} units left for "${prod.name}".`, 400);
        }

        resolvedItems.push({
            product: prod._id,
            name: prod.name,
            brand: prod.brand || '',
            image: prod.images && prod.images[0] ? prod.images[0].url : '',
            size: String(reqItem.size || (prod.sizes && prod.sizes[0]) || 'M'),
            color: String(reqItem.color || (prod.colors && prod.colors[0]) || 'Classic'),
            qty,
            price: prod.price,
            mrp: prod.mrp || prod.price
        });
        subtotal += prod.price * qty;
    }

    let discount = 0;
    let validCoupon = null;

    if (couponCode) {
        const code = String(couponCode).trim().toUpperCase();
        const coupon = await Coupon.findOne({ code, isActive: true });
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
            validCoupon = coupon;
        }
    }

    const admin = await Admin.findOne({}).lean();
    const freeThreshold = admin?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
    const baseDelivery = admin?.deliveryFee ?? 99;
    const expressFee = shippingMethod === 'express' ? 149 : 0;
    const standardDelivery = subtotal >= freeThreshold ? 0 : baseDelivery;
    const deliveryFee = standardDelivery + expressFee;
    const totalAmount = Math.max(0, subtotal - discount + deliveryFee);

    return {
        resolvedItems,
        subtotal,
        discount,
        couponCode: validCoupon ? validCoupon.code : null,
        validCoupon,
        deliveryFee,
        totalAmount,
        adminSettings: admin
    };
}

/**
 * Runs a callback inside a MongoDB transaction if supported (Atlas / Replica Set),
 * or falls back gracefully on standalone local MongoDB while preserving atomic conditional updates.
 */
async function withOptionalTransaction(fn) {
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => {
            result = await fn(session);
        });
        return result;
    } catch (err) {
        if (
            err.message &&
            (err.message.includes('Transaction numbers are only allowed on a replica set') ||
                err.message.includes('Transaction is not supported'))
        ) {
            return fn(null);
        }
        throw err;
    } finally {
        await session.endSession();
    }
}

async function deductStockAtomically(items, orderId, userId, session = null) {
    for (const item of items) {
        const updated = await Product.findOneAndUpdate(
            { _id: item.product, stock: { $gte: item.qty }, active: true },
            { $inc: { stock: -item.qty, salesCount: item.qty } },
            { new: true, session }
        );
        if (!updated) {
            throw new AppError(`Insufficient stock for "${item.name}". Please update your bag.`, 400);
        }
        await Inventory.create(
            [
                {
                    product: item.product,
                    action: 'order_deduct',
                    delta: -item.qty,
                    previousStock: updated.stock + item.qty,
                    newStock: updated.stock,
                    referenceId: orderId,
                    note: `Deducted for Order ${orderId}`,
                    performedBy: userId
                }
            ],
            { session }
        );
    }
}

async function restoreStockAtomically(order, actionType, userId, session = null) {
    if (order.stockRestored) return;

    for (const item of order.items) {
        const updated = await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stock: item.qty } },
            { new: true, session }
        );
        if (updated) {
            await Inventory.create(
                [
                    {
                        product: item.product,
                        action: actionType,
                        delta: item.qty,
                        previousStock: updated.stock - item.qty,
                        newStock: updated.stock,
                        referenceId: order.orderId,
                        note: `Stock restored (${actionType}) for Order ${order.orderId}`,
                        performedBy: userId
                    }
                ],
                { session }
            );
        }
    }

    order.stockRestored = true;
}

function validateCodEligibility(adminSettings, totalAmount, pincode) {
    const codEnabled = adminSettings?.codEnabled ?? true;
    const codMax = adminSettings?.codMaxOrderAmount ?? COD_MAX_AMOUNT;
    const blockedPins = adminSettings?.codBlockedPincodes || [];

    if (!codEnabled) {
        throw new AppError('Cash on Delivery is currently disabled.', 400);
    }
    if (totalAmount > codMax) {
        throw new AppError(
            `Cash on Delivery is available only for orders up to ₹${codMax.toLocaleString('en-IN')}.`,
            400
        );
    }
    if (blockedPins.includes(String(pincode).trim())) {
        throw new AppError('Cash on Delivery is not available for this pincode.', 400);
    }
}

module.exports = {
    generateUniqueOrderId,
    prepareOrderSummary,
    withOptionalTransaction,
    deductStockAtomically,
    restoreStockAtomically,
    validateCodEligibility
};
