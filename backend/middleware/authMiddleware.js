const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, JWT_COOKIE_NAME } = require('../config/env');
const { AppError } = require('./errorMiddleware');

function extractToken(req) {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    if (req.cookies && req.cookies[JWT_COOKIE_NAME]) {
        return req.cookies[JWT_COOKIE_NAME];
    }
    return null;
}

async function protect(req, res, next) {
    try {
        const token = extractToken(req);
        if (!token) {
            return next(new AppError('Authentication required. Please log in.', 401));
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select('-passwordHash');
        if (!user || !user.isActive) {
            return next(new AppError('Account not found or deactivated.', 401));
        }

        req.user = user;
        next();
    } catch (err) {
        next(new AppError('Invalid or expired session. Please log in again.', 401));
    }
}

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Authentication required.', 401));
        }
        if (!roles.includes(req.user.role)) {
            return next(new AppError('Forbidden: insufficient permissions.', 403));
        }
        next();
    };
}

module.exports = {
    protect,
    requireRole,
    extractToken
};
