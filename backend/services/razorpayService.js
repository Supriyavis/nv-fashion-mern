const crypto = require('crypto');
const Razorpay = require('razorpay');
const {
    RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET
} = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

let razorpayClient = null;

function getRazorpayClient() {
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        throw new AppError(
            'Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server.',
            500
        );
    }
    if (!razorpayClient) {
        razorpayClient = new Razorpay({
            key_id: RAZORPAY_KEY_ID,
            key_secret: RAZORPAY_KEY_SECRET
        });
    }
    return razorpayClient;
}

async function createRazorpayOrder({ amountInRupees, receipt, notes = {} }) {
    const client = getRazorpayClient();
    const amountPaise = Math.round(Number(amountInRupees) * 100);
    if (amountPaise < 100) {
        throw new AppError('Minimum online payment amount is ₹1.', 400);
    }

    return client.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: String(receipt),
        notes
    });
}

async function createRazorpayQrCode({ amountInRupees, orderId, customerName, customerPhone }) {
    const client = getRazorpayClient();
    const amountPaise = Math.round(Number(amountInRupees) * 100);
    const closeBy = Math.floor(Date.now() / 1000) + 15 * 60; // 15-minute expiry

    const qr = await client.qrCode.create({
        type: 'upi_qr',
        name: `NV Fashion ${orderId}`,
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: amountPaise,
        description: `Order ${orderId} - ${customerName || 'Customer'}`,
        close_by: closeBy,
        notes: {
            orderId,
            phone: customerPhone || ''
        }
    });

    return qr;
}

async function fetchRazorpayPayment(paymentId) {
    const client = getRazorpayClient();
    return client.payments.fetch(paymentId);
}

async function initiateRazorpayRefund({ razorpayPaymentId, amountInRupees, notes = {} }) {
    const client = getRazorpayClient();
    const payload = { notes };
    if (amountInRupees) {
        payload.amount = Math.round(Number(amountInRupees) * 100);
    }
    return client.payments.refund(razorpayPaymentId, payload);
}

function verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    if (!RAZORPAY_KEY_SECRET) return false;
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');

    const sigBuf = Buffer.from(String(razorpaySignature || ''));
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyWebhookSignature(rawBody, receivedSignature) {
    if (!RAZORPAY_WEBHOOK_SECRET || !rawBody || !receivedSignature) return false;
    const expected = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

    const sigBuf = Buffer.from(String(receivedSignature));
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
}

module.exports = {
    createRazorpayOrder,
    createRazorpayQrCode,
    fetchRazorpayPayment,
    initiateRazorpayRefund,
    verifyPaymentSignature,
    verifyWebhookSignature
};
