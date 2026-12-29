const crypto = require('crypto');

const TOKEN_SECRET = process.env.NV_TOKEN_SECRET || 'nv-fashion-mern-stage1-secret-2026';

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, keyHex] = storedHash.split(':');
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(String(password), salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signAuthToken(payloadData, ttlMs = 7 * 24 * 60 * 60 * 1000) {
    const payload = {
        ...payloadData,
        exp: Date.now() + ttlMs
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    return `${encoded}.${sig}`;
}

function verifyAuthToken(token) {
    if (!token || !token.includes('.')) return null;
    const [encoded, sig] = token.split('.');
    const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return null;
    }

    try {
        const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
        if (!payload || Date.now() > Number(payload.exp || 0)) {
            return null;
        }
        return payload;
    } catch (err) {
        return null;
    }
}

module.exports = {
    hashPassword,
    verifyPassword,
    signAuthToken,
    verifyAuthToken
};
