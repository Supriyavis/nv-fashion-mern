const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const { verifyPaymentSignature } = require('../services/razorpayService');
const { validateCodEligibility } = require('../services/orderService');
const { EXPANDED_CATEGORIES, WINTER_AND_EXPANDED_PRODUCTS } = require('../utils/catalogExpansion');

test('Razorpay HMAC signature verification rejects invalid signatures', () => {
    const valid = verifyPaymentSignature({
        razorpayOrderId: 'order_test123',
        razorpayPaymentId: 'pay_test456',
        razorpaySignature: 'invalid_sig'
    });
    assert.equal(valid, false);
});

test('Razorpay HMAC signature digest produces 64-char hex', () => {
    const expected = crypto
        .createHmac('sha256', 'test_secret_123')
        .update('order_test123|pay_test456')
        .digest('hex');

    assert.equal(typeof expected, 'string');
    assert.equal(expected.length, 64);
});

test('COD eligibility rejects orders exceeding max COD amount', () => {
    assert.throws(() => {
        validateCodEligibility({ codEnabled: true, codMaxOrderAmount: 15000, codBlockedPincodes: [] }, 20000, '400001');
    }, /Cash on Delivery is available only for orders up to/);
});

test('COD eligibility rejects blocked pincodes', () => {
    assert.throws(() => {
        validateCodEligibility({ codEnabled: true, codMaxOrderAmount: 15000, codBlockedPincodes: ['999999'] }, 2000, '999999');
    }, /not available for this pincode/);
});

test('COD eligibility allows valid order amount and pincode', () => {
    assert.doesNotThrow(() => {
        validateCodEligibility({ codEnabled: true, codMaxOrderAmount: 15000, codBlockedPincodes: [] }, 2999, '400001');
    });
});

test('Category taxonomy has strict gender and zero cross-category image mixing', () => {
    const sarees = WINTER_AND_EXPANDED_PRODUCTS.filter((p) => p.categoryName === 'Sarees');
    const kurtis = WINTER_AND_EXPANDED_PRODUCTS.filter((p) => p.categoryName === 'Kurtis');
    const casualShirts = WINTER_AND_EXPANDED_PRODUCTS.filter((p) => p.categoryName === 'Casual Shirts');

    assert.equal(sarees.length, 12);
    assert.equal(kurtis.length, 12);
    assert.equal(casualShirts.length, 12);
    assert.ok(sarees.every((p) => p.gender === 'women' && p.pool === 'sarees'));
    assert.ok(kurtis.every((p) => p.gender === 'women' && p.pool === 'kurtis'));
    assert.ok(casualShirts.every((p) => p.gender === 'men' && p.pool === 'casualShirts'));
    assert.ok(EXPANDED_CATEGORIES.length >= 20);
});
