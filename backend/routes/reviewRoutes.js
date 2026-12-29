const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { reviewValidator } = require('../validators/coreValidators');

const router = express.Router();

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/', protect, reviewValidator, validateRequest, reviewController.createOrUpdateReview);
router.delete('/:id', protect, reviewController.deleteReview);

module.exports = router;
