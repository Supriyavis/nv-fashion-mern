const express = require('express');
const addressController = require('../controllers/addressController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { addressValidator } = require('../validators/coreValidators');

const router = express.Router();

router.use(protect);

router.get('/', addressController.getAddresses);
router.post('/', addressValidator, validateRequest, addressController.createAddress);
router.put('/:id', addressValidator, validateRequest, addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);

module.exports = router;
