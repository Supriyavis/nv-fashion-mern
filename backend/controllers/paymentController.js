const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const { RAZORPAY_KEY_ID } = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');
const {
    generateUniqueOrderId,
    prepareOrderSummary,
    withOptionalTransaction,
    deductStockAtomically
} = require('../services/orderService');
const {
    createRazorpayOrder,
    createRazorpayQrCode,
    fetchRazorpayPayment,
    verifyPaymentSignature,
    verifyWebhookSignature
} = require('../services/razorpayService');
const { createNotification } = require('./notificationController');

async function finalizePaidOrder({ order, payment, razorpayPaymentId, method, actorUserId }) {
    if (order.paymentStatus === 'paid') {
        return order;
    }

    return withOptionalTransaction(async (session) => {
        await deductStockAtomically(order.items, order.orderId, actorUserId || order.user, session);

        if (order.couponCode) {
            await Coupon.findOneAndUpdate(
                { code: order.couponCode },
                { $inc: { usedCount: 1 } },
                { session }
            );
        }

        order.paymentStatus = 'paid';
        order.orderStatus = 'Confirmed';
        order.statusHistory.push({
            status: 'Confirmed',
            note: `Payment verified (${method || 'Razorpay'}) Ref: ${razorpayPaymentId}`,
            updatedBy: actorUserId || order.user
        });
        await order.save({ session });

        payment.status = 'captured';
        payment.razorpayPaymentId = razorpayPaymentId;
        if (method) payment.method = method;
        payment.verifiedAt = new Date();
        await payment.save({ session });

        await Cart.findOneAndUpdate(
            { user: order.user },
            { $set: { items: [], appliedCouponCode: null } },
            { session }
        );

        await createNotification({
            userId: order.user,
            type: 'payment',
            title: `Payment Confirmed for ${order.orderId}`,
            message: `Your payment of ₹${order.totalAmount.toLocaleString('en-IN')} was verified successfully.`,
            link: '/account?tab=orders'
        });

        return order;
    });
}

async function createPaymentOrder(req, res, next) {
    try {
        const {
            items,
            shippingAddress,
            shippingMethod = 'standard',
            couponCode,
            paymentMethod = 'RAZORPAY'
        } = req.body;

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

        const orderId = await generateUniqueOrderId();
        const estDays = shippingMethod === 'express' ? 2 : 5;
        const estimatedDelivery = new Date(Date.now() + estDays * 24 * 60 * 60 * 1000);

        let qrData = null;
        let qrLimitationNote = null;
        let rzpOrder = null;
        let effectiveMethod = paymentMethod === 'UPI_QR' ? 'UPI_QR' : 'RAZORPAY';

        if (effectiveMethod === 'UPI_QR') {
            try {
                qrData = await createRazorpayQrCode({
                    amountInRupees: summary.totalAmount,
                    orderId,
                    customerName: shippingAddress.fullName,
                    customerPhone: shippingAddress.phone
                });
            } catch (qrErr) {
                qrLimitationNote =
                    'Direct Razorpay QR Codes API is not enabled on this merchant/test account. Falling back to Razorpay Checkout (which includes UPI QR & UPI apps).';
                effectiveMethod = 'RAZORPAY';
            }
        }

        if (effectiveMethod === 'RAZORPAY') {
            rzpOrder = await createRazorpayOrder({
                amountInRupees: summary.totalAmount,
                receipt: orderId,
                notes: {
                    orderId,
                    userId: req.user._id.toString()
                }
            });
        }

        const order = await Order.create({
            orderId,
            user: req.user._id,
            items: summary.resolvedItems,
            shippingAddress: {
                ...shippingAddress,
                email: shippingAddress.email || req.user.email
            },
            shippingMethod,
            paymentMethod: effectiveMethod,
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
                    note: `Order initiated via ${effectiveMethod}. Awaiting payment verification.`,
                    updatedBy: req.user._id
                }
            ]
        });

        const payment = await Payment.create({
            order: order._id,
            orderId: order.orderId,
            user: req.user._id,
            gateway: 'razorpay',
            method: effectiveMethod === 'UPI_QR' ? 'qr' : 'razorpay_checkout',
            amount: order.totalAmount,
            currency: 'INR',
            status: 'created',
            razorpayOrderId: rzpOrder ? rzpOrder.id : undefined,
            razorpayQrId: qrData ? qrData.id : undefined,
            qrImageUrl: qrData ? qrData.image_url : undefined,
            qrExpiresAt: qrData && qrData.close_by ? new Date(qrData.close_by * 1000) : undefined
        });

        res.status(201).json({
            success: true,
            orderId: order.orderId,
            paymentMethod: effectiveMethod,
            keyId: RAZORPAY_KEY_ID,
            amount: Math.round(order.totalAmount * 100),
            currency: 'INR',
            razorpayOrderId: rzpOrder ? rzpOrder.id : null,
            qrCode: qrData
                ? {
                      id: qrData.id,
                      imageUrl: qrData.image_url,
                      expiresAt: payment.qrExpiresAt
                  }
                : null,
            qrLimitationNote
        });
    } catch (err) {
        next(err);
    }
}

async function verifyPayment(req, res, next) {
    try {
        const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return next(new AppError('Incomplete Razorpay verification payload.', 400));
        }

        const order = await Order.findOne({ orderId: String(orderId).toUpperCase() });
        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString()) {
            return next(new AppError('Forbidden.', 403));
        }

        const payment = await Payment.findOne({
            order: order._id,
            razorpayOrderId: razorpay_order_id
        });
        if (!payment) {
            return next(new AppError('Matching payment record not found.', 404));
        }

        if (order.paymentStatus === 'paid') {
            return res.status(200).json({ success: true, order, payment });
        }

        const signatureValid = verifyPaymentSignature({
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature
        });

        if (!signatureValid) {
            payment.status = 'failed';
            payment.failureReason = 'Invalid Razorpay signature';
            await payment.save();
            order.paymentStatus = 'failed';
            await order.save();
            return next(new AppError('Payment signature verification failed.', 400));
        }

        // Double-check payment amount & status directly with Razorpay API
        const rzpPayment = await fetchRazorpayPayment(razorpay_payment_id);
        const expectedPaise = Math.round(order.totalAmount * 100);

        if (
            !rzpPayment ||
            rzpPayment.order_id !== razorpay_order_id ||
            Number(rzpPayment.amount) !== expectedPaise ||
            rzpPayment.currency !== 'INR' ||
            !['captured', 'authorized'].includes(rzpPayment.status)
        ) {
            payment.status = 'failed';
            payment.failureReason = 'Payment amount or status mismatch with Razorpay';
            await payment.save();
            order.paymentStatus = 'failed';
            await order.save();
            return next(new AppError('Payment verification failed: amount or status mismatch.', 400));
        }

        payment.razorpaySignature = razorpay_signature;
        const updatedOrder = await finalizePaidOrder({
            order,
            payment,
            razorpayPaymentId: razorpay_payment_id,
            method: rzpPayment.method,
            actorUserId: req.user._id
        });

        res.status(200).json({
            success: true,
            message: 'Payment verified and order confirmed.',
            order: updatedOrder,
            payment
        });
    } catch (err) {
        next(err);
    }
}

async function handleWebhook(req, res, next) {
    try {
        const signature = req.headers['x-razorpay-signature'];
        const eventId = req.headers['x-razorpay-event-id'] || '';

        if (!verifyWebhookSignature(req.rawBody, signature)) {
            return next(new AppError('Invalid Razorpay webhook signature.', 400));
        }

        const event = req.body;
        const eventType = event.event;

        if (eventType === 'payment.captured' || eventType === 'order.paid') {
            const payEntity = event.payload?.payment?.entity;
            if (!payEntity) return res.status(200).json({ received: true });

            const payment = await Payment.findOne({ razorpayOrderId: payEntity.order_id });
            if (!payment) return res.status(200).json({ received: true });

            if (eventId && payment.processedWebhookEventIds.includes(eventId)) {
                return res.status(200).json({ received: true, duplicate: true });
            }

            const order = await Order.findById(payment.order);
            if (order && Number(payEntity.amount) === Math.round(order.totalAmount * 100)) {
                await finalizePaidOrder({
                    order,
                    payment,
                    razorpayPaymentId: payEntity.id,
                    method: payEntity.method
                });
            }

            if (eventId) {
                payment.processedWebhookEventIds.push(eventId);
                await payment.save();
            }
        } else if (eventType === 'qr_code.credited') {
            const qrEntity = event.payload?.qr_code?.entity;
            const payEntity = event.payload?.payment?.entity;
            if (qrEntity && payEntity) {
                const payment = await Payment.findOne({ razorpayQrId: qrEntity.id });
                if (payment && (!eventId || !payment.processedWebhookEventIds.includes(eventId))) {
                    const order = await Order.findById(payment.order);
                    if (order && Number(payEntity.amount) === Math.round(order.totalAmount * 100)) {
                        await finalizePaidOrder({
                            order,
                            payment,
                            razorpayPaymentId: payEntity.id,
                            method: 'upi_qr'
                        });
                    }
                    if (eventId) {
                        payment.processedWebhookEventIds.push(eventId);
                        await payment.save();
                    }
                }
            }
        } else if (eventType === 'payment.failed') {
            const payEntity = event.payload?.payment?.entity;
            if (payEntity) {
                const payment = await Payment.findOne({ razorpayOrderId: payEntity.order_id });
                if (payment && payment.status !== 'captured') {
                    payment.status = 'failed';
                    payment.failureReason = payEntity.error_description || 'Payment failed';
                    if (eventId) payment.processedWebhookEventIds.push(eventId);
                    await payment.save();

                    await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'failed' });
                }
            }
        }

        res.status(200).json({ received: true });
    } catch (err) {
        next(err);
    }
}

async function getPaymentStatus(req, res, next) {
    try {
        const orderId = String(req.params.orderId || '').toUpperCase();
        const order = await Order.findOne({ orderId }).lean();
        if (!order) return next(new AppError('Order not found.', 404));
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('Forbidden.', 403));
        }

        const payment = await Payment.findOne({ order: order._id }).lean();
        res.status(200).json({
            success: true,
            orderId: order.orderId,
            orderStatus: order.orderStatus,
            paymentStatus: order.paymentStatus,
            paymentMethod: order.paymentMethod,
            payment: payment
                ? {
                      status: payment.status,
                      method: payment.method,
                      razorpayOrderId: payment.razorpayOrderId,
                      razorpayPaymentId: payment.razorpayPaymentId,
                      qrImageUrl: payment.qrImageUrl,
                      qrExpiresAt: payment.qrExpiresAt,
                      verifiedAt: payment.verifiedAt
                  }
                : null
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    createPaymentOrder,
    verifyPayment,
    handleWebhook,
    getPaymentStatus
};
