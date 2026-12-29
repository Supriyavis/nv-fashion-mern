const { body } = require('express-validator');

const registerValidator = [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2 to 80 characters.'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('phone')
        .trim()
        .matches(/^[6-9][0-9]{9}$/)
        .withMessage('Please enter a valid 10-digit Indian mobile number.'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long.'),
    body('confirmPassword').custom((val, { req }) => {
        if (val !== req.body.password) {
            throw new Error('Password and Confirm Password do not match.');
        }
        return true;
    })
];

const loginValidator = [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.')
];

const changePasswordValidator = [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.')
];

const forgotPasswordValidator = [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.')
];

const resetPasswordValidator = [
    body('token').notEmpty().withMessage('Reset token is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.')
];

module.exports = {
    registerValidator,
    loginValidator,
    changePasswordValidator,
    forgotPasswordValidator,
    resetPasswordValidator
};
