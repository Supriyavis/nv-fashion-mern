const { body } = require('express-validator');

const addressValidator = [
    body('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Full name is required.'),
    body('phone')
        .trim()
        .matches(/^[6-9][0-9]{9}$/)
        .withMessage('Valid 10-digit mobile number is required.'),
    body('street').trim().isLength({ min: 5, max: 200 }).withMessage('Street address is required.'),
    body('city').trim().isLength({ min: 2, max: 60 }).withMessage('City is required.'),
    body('state').trim().isLength({ min: 2, max: 60 }).withMessage('State is required.'),
    body('pincode')
        .trim()
        .matches(/^[0-9]{6}$/)
        .withMessage('Valid 6-digit pincode is required.')
];

const cartAddValidator = [
    body('productId').isMongoId().withMessage('Valid product ID is required.'),
    body('size').trim().notEmpty().withMessage('Product size is required.'),
    body('qty').optional().isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20.')
];

const reviewValidator = [
    body('productId').isMongoId().withMessage('Valid product ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Review comment must be 5 to 1000 characters.')
];

module.exports = {
    addressValidator,
    cartAddValidator,
    reviewValidator
};
