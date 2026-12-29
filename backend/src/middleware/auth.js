const { verifyAuthToken } = require('../utils/crypto');

function extractBearerToken(req) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
        return header.slice(7).trim();
    }
    return null;
}

function requireAuth(req, res, next) {
    const token = extractBearerToken(req);
    const payload = verifyAuthToken(token);
    if (!payload) {
        return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    req.user = payload;
    return next();
}

function requireAdmin(req, res, next) {
    const token = extractBearerToken(req);
    const payload = verifyAuthToken(token);
    if (!payload || payload.role !== 'admin') {
        return res.status(403).json({ error: 'Admin privileges required.' });
    }
    req.user = payload;
    return next();
}

module.exports = {
    requireAuth,
    requireAdmin
};
