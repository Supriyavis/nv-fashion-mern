const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { JWT_SECRET, JWT_EXPIRES_IN, JWT_COOKIE_NAME, NODE_ENV } = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');
const { createNotification } = require('./notificationController');

function signToken(user) {
    return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
}

function sendAuthResponse(res, statusCode, user, extra = {}) {
    const token = signToken(user);
    const cookieOptions = {
        httpOnly: true,
        secure: NODE_ENV === 'production',
        sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
    };

    res.cookie(JWT_COOKIE_NAME, token, cookieOptions);

    const safeUser = {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        tier: user.tier,
        createdAt: user.createdAt
    };

    res.status(statusCode).json({
        success: true,
        token,
        user: safeUser,
        ...extra
    });
}

async function register(req, res, next) {
    try {
        const { name, email, phone, password } = req.body;
        const normalizedEmail = email.toLowerCase();

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return next(new AppError('An account with this email already exists.', 409));
        }

        const passwordHash = await User.hashPassword(password);
        const user = await User.create({
            name,
            email: normalizedEmail,
            phone,
            passwordHash,
            role: 'customer',
            tier: 'Gold Member',
            lastLoginAt: new Date()
        });

        await createNotification({
            userId: user._id,
            type: 'welcome',
            title: 'Welcome to NV Fashion!',
            message: 'Your account is active. Use code NV10 for 10% off or WINTER20 for 20% off Winter Wear.',
            link: '/shop'
        });

        sendAuthResponse(res, 201, user);
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase();

        const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
        if (!user) {
            return next(new AppError('Invalid email or password.', 401));
        }
        if (!user.isActive) {
            return next(new AppError('Your account has been deactivated. Contact support.', 403));
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return next(new AppError('Invalid email or password.', 401));
        }

        user.lastLoginAt = new Date();
        await user.save({ validateBeforeSave: false });

        let adminProfile = null;
        if (user.role === 'admin') {
            adminProfile = await Admin.findOne({ user: user._id }).lean();
        }

        sendAuthResponse(res, 200, user, adminProfile ? { adminProfile } : {});
    } catch (err) {
        next(err);
    }
}

async function logout(req, res) {
    res.clearCookie(JWT_COOKIE_NAME, {
        httpOnly: true,
        secure: NODE_ENV === 'production',
        sameSite: NODE_ENV === 'production' ? 'none' : 'lax'
    });
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
}

async function getMe(req, res, next) {
    try {
        let adminProfile = null;
        if (req.user.role === 'admin') {
            adminProfile = await Admin.findOne({ user: req.user._id }).lean();
        }
        res.status(200).json({
            success: true,
            user: req.user,
            ...(adminProfile ? { adminProfile } : {})
        });
    } catch (err) {
        next(err);
    }
}

async function updateProfile(req, res, next) {
    try {
        const { name, phone } = req.body;
        const updates = {};
        if (name && String(name).trim().length >= 2) updates.name = String(name).trim();
        if (phone && /^[6-9][0-9]{9}$/.test(String(phone).trim())) {
            updates.phone = String(phone).trim();
        }

        const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
        res.status(200).json({ success: true, user });
    } catch (err) {
        next(err);
    }
}

async function changePassword(req, res, next) {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+passwordHash');
        if (!user) return next(new AppError('User not found.', 404));

        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return next(new AppError('Current password is incorrect.', 400));
        }

        user.passwordHash = await User.hashPassword(newPassword);
        await user.save();

        res.status(200).json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
        next(err);
    }
}

async function forgotPassword(req, res, next) {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'If an account exists with this email, a reset link has been generated.'
            });
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: 'Password reset instructions generated.',
            ...(NODE_ENV === 'development' ? { resetToken: rawToken } : {})
        });
    } catch (err) {
        next(err);
    }
}

async function resetPassword(req, res, next) {
    try {
        const { token, newPassword } = req.body;
        const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        }).select('+resetPasswordToken +resetPasswordExpires');

        if (!user) {
            return next(new AppError('Password reset token is invalid or has expired.', 400));
        }

        user.passwordHash = await User.hashPassword(newPassword);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ success: true, message: 'Password has been reset. You may now log in.' });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    register,
    login,
    logout,
    getMe,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
};
