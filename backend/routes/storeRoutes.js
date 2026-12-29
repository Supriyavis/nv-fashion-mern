const express = require('express');
const { getStoreConfig, validateCoupon } = require('../controllers/storeController');

const router = express.Router();

router.get('/store', getStoreConfig);
router.post('/coupons/validate', validateCoupon);

module.exports = router;
