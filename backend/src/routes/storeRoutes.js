const express = require('express');
const { getStoreConfig, subscribeNewsletter } = require('../controllers/storeController');

const router = express.Router();

router.get('/store', getStoreConfig);
router.post('/newsletter', subscribeNewsletter);

module.exports = router;
