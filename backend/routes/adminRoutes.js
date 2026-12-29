const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Strictly protect all Admin APIs with JWT + Admin RBAC
router.use(protect, requireRole('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/reports', adminController.getReports);

router.post('/upload', upload.array('images', 6), adminController.uploadProductImages);

router.get('/products', adminController.adminGetProducts);
router.post('/products', adminController.adminCreateProduct);
router.patch('/products/:id', adminController.adminUpdateProduct);
router.delete('/products/:id', adminController.adminDeleteProduct);

router.get('/orders', adminController.adminGetOrders);
router.patch('/orders/:id/status', adminController.adminUpdateOrderStatus);
router.post('/orders/:id/refund', adminController.adminProcessRefund);

router.get('/customers', adminController.adminGetCustomers);
router.get('/customers/:id', adminController.adminGetCustomerDetails);
router.patch('/customers/:id', adminController.adminUpdateCustomer);

router.get('/inventory', adminController.adminGetInventory);
router.post('/inventory/adjust', adminController.adminAdjustInventory);

router.get('/categories', adminController.adminManageCategories);
router.post('/categories', adminController.adminManageCategories);
router.patch('/categories/:id', adminController.adminManageCategories);
router.delete('/categories/:id', adminController.adminManageCategories);

router.get('/coupons', adminController.adminManageCoupons);
router.post('/coupons', adminController.adminManageCoupons);
router.patch('/coupons/:id', adminController.adminManageCoupons);
router.delete('/coupons/:id', adminController.adminManageCoupons);

router.get('/reviews', adminController.adminGetReviews);
router.patch('/reviews/:id', adminController.adminToggleReview);

router.get('/settings', adminController.adminGetSettings);
router.put('/settings', adminController.adminUpdateSettings);

module.exports = router;
