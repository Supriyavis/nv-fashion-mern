const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Razorpay Webhook (public, verified via HMAC x-razorpay-signature)
router.post('/webhook', paymentController.handleWebhook);

// Protected Customer Payment Endpoints
router.post('/create-order', protect, paymentController.createPaymentOrder);
router.post('/verify', protect, paymentController.verifyPayment);
router.get('/status/:orderId', protect, paymentController.getPaymentStatus);

module.exports = router;
