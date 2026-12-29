const User = require('../models/User');
const { hashPassword, verifyPassword, signAuthToken } = require('../utils/crypto');

function sanitizeUser(user) {
    if (!user) return null;
    const obj = typeof user.toObject === 'function' ? user.toObject() : user;
    const { passwordHash, __v, ...safe } = obj;
    return safe;
}

async function register(req, res, next) {
    try {
        const { name, email, phone = '', password, address = '', city = 'Mumbai', pincode = '' } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        }
        if (String(password).length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        const normEmail = String(email).trim().toLowerCase();
        const exists = await User.findOne({ email: normEmail });
        if (exists) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const user = await User.create({
            name: String(name).trim(),
            email: normEmail,
            phone: String(phone).trim(),
            passwordHash: hashPassword(password),
            role: 'customer',
            tier: 'Gold Member',
            address: String(address).trim(),
            city: String(city).trim(),
            pincode: String(pincode).trim()
        });

        const token = signAuthToken({ id: user._id.toString(), email: user.email, role: user.role });
        res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const normEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normEmail });
        if (!user || !verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const token = signAuthToken({ id: user._id.toString(), email: user.email, role: user.role });
        res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
        next(err);
    }
}

async function demoLogin(req, res, next) {
    try {
        const user = await User.findOne({ email: 'ananya.sharma@example.com' });
        if (!user) return res.status(404).json({ error: 'Demo customer not seeded.' });
        const token = signAuthToken({ id: user._id.toString(), email: user.email, role: user.role });
        res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
        next(err);
    }
}

async function getMe(req, res, next) {
    try {
        const user = await User.findOne({ email: req.user.email });
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json({ user: sanitizeUser(user) });
    } catch (err) {
        next(err);
    }
}

async function updateProfile(req, res, next) {
    try {
        const { name, phone, address, city, pincode } = req.body;
        const patch = {};
        if (name) patch.name = String(name).trim();
        if (phone !== undefined) patch.phone = String(phone).trim();
        if (address !== undefined) patch.address = String(address).trim();
        if (city !== undefined) patch.city = String(city).trim();
        if (pincode !== undefined) patch.pincode = String(pincode).trim();

        const user = await User.findOneAndUpdate(
            { email: req.user.email },
            { $set: patch },
            { new: true }
        );
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json({ user: sanitizeUser(user) });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    register,
    login,
    demoLogin,
    getMe,
    updateProfile
};
