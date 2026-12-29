const { validationResult } = require('express-validator');
const { AppError } = require('./errorMiddleware');

function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const firstMsg = errors.array()[0].msg;
        return next(new AppError(firstMsg, 400));
    }
    next();
}

module.exports = { validateRequest };
