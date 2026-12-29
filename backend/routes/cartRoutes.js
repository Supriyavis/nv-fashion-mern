const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { cartAddValidator } = require('../validators/coreValidators');

const router = express.Router();

router.use(protect);

router.get('/', cartController.getCart);
router.post('/add', cartAddValidator, validateRequest, cartController.addToCart);
router.put('/update', cartController.updateCartItem);
router.delete('/remove', cartController.removeFromCart);
router.delete('/remove/:itemId', cartController.removeFromCart);
router.post('/apply-coupon', cartController.applyCouponToCart);

module.exports = router;
