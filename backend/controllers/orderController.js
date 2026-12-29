const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const { AppError } = require('../middleware/errorMiddleware');
const {
    generateUniqueOrderId,
    prepareOrderSummary,
    withOptionalTransaction,
    deductStockAtomically,
    restoreStockAtomically,
    validateCodEligibility
} = require('../services/orderService');
const { initiateRazorpayRefund } = require('../services/razorpayService');
const { createNotification } = require('./notificationController');

async function placeCodOrder(req, res, next) {
    try {
        const { items, shippingAddress, shippingMethod = 'standard', couponCode } = req.body;

        if (
            !shippingAddress ||
            !shippingAddress.fullName ||
            !shippingAddress.phone ||
            !shippingAddress.street ||
            !shippingAddress.city ||
            !shippingAddress.state ||
            !shippingAddress.pincode
        ) {
            return next(new AppError('Complete shipping address is required.', 400));
        }

        const summary = await prepareOrderSummary({
            userId: req.user._id,
            itemsInput: items,
            couponCode,
            shippingMethod
        });

        validateCodEligibility(summary.adminSettings, summary.totalAmount, shippingAddress.pincode);

        const orderId = await generateUniqueOrderId();
        const estDays = shippingMethod === 'express' ? 2 : 5;
        const estimatedDelivery = new Date(Date.now() + estDays * 24 * 60 * 60 * 1000);

        const createdOrder = await withOptionalTransaction(async (session) => {
            await deductStockAtomically(summary.resolvedItems, orderId, req.user._id, session);

            if (summary.validCoupon) {
                await Coupon.findByIdAndUpdate(
                    summary.validCoupon._id,
                    { $inc: { usedCount: 1 } },
                    { session }
                );
            }

            const [order] = await Order.create(
                [
                    {
                        orderId,
                        user: req.user._id,
                        items: summary.resolvedItems,
                        shippingAddress: {
                            ...shippingAddress,
                            email: shippingAddress.email || req.user.email
                        },
                        shippingMethod,
                        paymentMethod: 'COD',
                        paymentStatus: 'pending',
                        orderStatus: 'Placed',
                        subtotal: summary.subtotal,
                        discount: summary.discount,
                        couponCode: summary.couponCode,
                        deliveryFee: summary.deliveryFee,
                        totalAmount: summary.totalAmount,
                        estimatedDelivery,
                        statusHistory: [
                            {
                                status: 'Placed',
                                note: 'Order placed with Cash on Delivery (payment pending collection).',
                                updatedBy: req.user._id
                            }
                        ]
                    }
                ],
                { session }
            );

            await Payment.create(
                [
                    {
                        order: order._id,
                        orderId: order.orderId,
                        user: req.user._id,
                        gateway: 'cod',
                        method: 'cod',
                        amount: order.totalAmount,
                        currency: 'INR',
                        status: 'pending_cod'
                    }
                ],
                { session }
            );

            await Cart.findOneAndUpdate(
                { user: req.user._id },
                { $set: { items: [], appliedCouponCode: null } },
                { session }
            );

            return order;
        });

        await createNotification({
            userId: req.user._id,
            type: 'order',
            title: `Order ${createdOrder.orderId} Placed`,
            message: `Your Cash on Delivery order of ₹${createdOrder.totalAmount.toLocaleString('en-IN')} is confirmed.`,
            link: '/account?tab=orders'
        });

        res.status(201).json({ success: true, order: createdOrder });
    } catch (err) {
        next(err);
    }
}

async function getMyOrders(req, res, next) {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .lean();
        res.status(200).json({ success: true, orders });
    } catch (err) {
        next(err);
    }
}

async function getOrderById(req, res, next) {
    try {
        const { id } = req.params;
        const query = id.startsWith('NVF-') ? { orderId: id.toUpperCase() } : { _id: id };
        const order = await Order.findOne(query).lean();

        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('Forbidden: you do not have access to this order.', 403));
        }

        const payment = await Payment.findOne({ order: order._id }).lean();
        res.status(200).json({ success: true, order, payment });
    } catch (err) {
        next(err);
    }
}

async function trackOrder(req, res, next) {
    try {
        const { id } = req.params;
        const query = id.startsWith('NVF-') ? { orderId: id.toUpperCase() } : { _id: id };
        const order = await Order.findOne(query)
            .select('orderId user orderStatus paymentMethod paymentStatus statusHistory estimatedDelivery totalAmount items createdAt')
            .lean();

        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('Forbidden: you do not have access to this order.', 403));
        }

        res.status(200).json({ success: true, tracking: order });
    } catch (err) {
        next(err);
    }
}

async function cancelOrder(req, res, next) {
    try {
        const { id } = req.params;
        const reason = String(req.body.reason || 'Cancelled by customer').trim();
        const query = id.startsWith('NVF-') ? { orderId: id.toUpperCase() } : { _id: id };

        const order = await Order.findOne(query);
        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('Forbidden.', 403));
        }

        const cancellableStatuses = ['Placed', 'Confirmed', 'Processing'];
        if (!cancellableStatuses.includes(order.orderStatus)) {
            return next(
                new AppError(`Order cannot be cancelled once it is "${order.orderStatus}".`, 400)
            );
        }

        await withOptionalTransaction(async (session) => {
            await restoreStockAtomically(order, 'cancel_restore', req.user._id, session);
            order.orderStatus = 'Cancelled';
            order.cancellationReason = reason;
            order.statusHistory.push({
                status: 'Cancelled',
                note: reason,
                updatedBy: req.user._id
            });

            if (order.paymentStatus === 'paid') {
                const payment = await Payment.findOne({ order: order._id, status: 'captured' });
                if (payment && payment.razorpayPaymentId) {
                    const refund = await initiateRazorpayRefund({
                        razorpayPaymentId: payment.razorpayPaymentId,
                        amountInRupees: order.totalAmount,
                        notes: { orderId: order.orderId, reason }
                    });
                    payment.status = 'refunded';
                    payment.refundId = refund.id;
                    await payment.save({ session });
                    order.paymentStatus = 'refunded';
                    order.refundAmount = order.totalAmount;
                    order.refundedAt = new Date();
                }
            }

            await order.save({ session });
        });

        res.status(200).json({ success: true, order });
    } catch (err) {
        next(err);
    }
}

async function requestReturn(req, res, next) {
    try {
        const { id } = req.params;
        const reason = String(req.body.reason || 'Size / fit issue').trim();
        const query = id.startsWith('NVF-') ? { orderId: id.toUpperCase() } : { _id: id };

        const order = await Order.findOne(query);
        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString()) {
            return next(new AppError('Forbidden.', 403));
        }
        if (order.orderStatus !== 'Delivered') {
            return next(new AppError('Returns can only be requested for delivered orders.', 400));
        }

        order.orderStatus = 'Return Requested';
        order.returnReason = reason;
        order.statusHistory.push({
            status: 'Return Requested',
            note: reason,
            updatedBy: req.user._id
        });
        await order.save();

        res.status(200).json({ success: true, order });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    placeCodOrder,
    getMyOrders,
    getOrderById,
    trackOrder,
    cancelOrder,
    requestReturn
};
