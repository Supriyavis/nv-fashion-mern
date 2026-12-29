const User = require('../models/User');
const Admin = require('../models/Admin');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Inventory = require('../models/Inventory');
const { AppError } = require('../middleware/errorMiddleware');
const { uploadImageBuffer, deleteCloudinaryImage } = require('../services/cloudinaryService');
const { restoreStockAtomically, withOptionalTransaction } = require('../services/orderService');
const { initiateRazorpayRefund } = require('../services/razorpayService');
const { createNotification } = require('./notificationController');

function slugify(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// ---------------- DASHBOARD & REPORTS ----------------
async function getDashboard(req, res, next) {
    try {
        const [
            totalOrders,
            pendingOrders,
            deliveredOrders,
            cancelledOrders,
            totalCustomers,
            totalProducts,
            lowStockProducts,
            recentOrders,
            revenueAgg,
            monthlyRevenue
        ] = await Promise.all([
            Order.countDocuments(),
            Order.countDocuments({ orderStatus: { $in: ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery'] } }),
            Order.countDocuments({ orderStatus: 'Delivered' }),
            Order.countDocuments({ orderStatus: 'Cancelled' }),
            User.countDocuments({ role: 'customer' }),
            Product.countDocuments(),
            Product.find({ stock: { $lte: 5 }, active: true }).select('name categoryName stock price images').limit(10).lean(),
            Order.find({}).sort({ createdAt: -1 }).limit(8).populate('user', 'name email').lean(),
            Order.aggregate([
                { $match: { orderStatus: { $ne: 'Cancelled' } } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            Order.aggregate([
                { $match: { orderStatus: { $ne: 'Cancelled' } } },
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
                { $limit: 12 }
            ])
        ]);

        res.status(200).json({
            success: true,
            kpis: {
                totalRevenue: revenueAgg[0]?.total || 0,
                totalOrders,
                pendingOrders,
                deliveredOrders,
                cancelledOrders,
                totalCustomers,
                totalProducts
            },
            lowStockProducts,
            recentOrders,
            monthlyRevenue
        });
    } catch (err) {
        next(err);
    }
}

async function getReports(req, res, next) {
    try {
        const [paymentBreakdown, recentPayments] = await Promise.all([
            Payment.aggregate([
                {
                    $group: {
                        _id: { gateway: '$gateway', status: '$status' },
                        count: { $sum: 1 },
                        totalAmount: { $sum: '$amount' }
                    }
                }
            ]),
            Payment.find({}).sort({ createdAt: -1 }).limit(30).populate('user', 'name email').lean()
        ]);
        res.status(200).json({ success: true, paymentBreakdown, recentPayments });
    } catch (err) {
        next(err);
    }
}

// ---------------- IMAGE UPLOAD ----------------
async function uploadProductImages(req, res, next) {
    try {
        if (!req.files || req.files.length === 0) {
            return next(new AppError('Please select at least one image file.', 400));
        }

        const uploaded = await Promise.all(
            req.files.map((file) => uploadImageBuffer(file.buffer, 'nv-fashion/products'))
        );

        res.status(201).json({ success: true, images: uploaded });
    } catch (err) {
        next(err);
    }
}

// ---------------- PRODUCT MANAGEMENT ----------------
async function adminGetProducts(req, res, next) {
    try {
        const products = await Product.find({}).sort({ createdAt: -1 }).lean();
        res.status(200).json({ success: true, products });
    } catch (err) {
        next(err);
    }
}

async function adminCreateProduct(req, res, next) {
    try {
        const {
            name,
            brand = 'NV Couture',
            gender = 'unisex',
            categoryId,
            description,
            specifications = {},
            price,
            mrp,
            stock,
            sizes = ['S', 'M', 'L', 'XL'],
            colors = ['Classic'],
            images = [],
            isFeatured = false,
            isTrending = false,
            isNewArrival = true,
            isBestSeller = false,
            isWinter = false,
            isPremium = false,
            isFestive = false
        } = req.body;

        const category = await Category.findById(categoryId);
        if (!category) return next(new AppError('Valid category is required.', 400));

        const slug = `${slugify(name)}-${Date.now().toString(36)}`;
        const product = await Product.create({
            name,
            slug,
            brand,
            gender,
            category: category._id,
            categoryName: category.name,
            categorySlug: category.slug,
            subcategory: req.body.subcategory || category.name,
            productType: req.body.productType || category.name,
            sku: req.body.sku || `NV-${Date.now().toString(36).toUpperCase()}`,
            description,
            specifications,
            price: Number(price),
            mrp: Number(mrp || Math.round(Number(price) * 1.25)),
            stock: Number(stock || 0),
            sizes,
            colors,
            images,
            isFeatured,
            isTrending,
            isNewArrival,
            isBestSeller,
            isWinter,
            isPremium,
            isFestive,
            active: Number(stock || 0) > 0
        });

        await Inventory.create({
            product: product._id,
            action: 'initial_seed',
            delta: product.stock,
            previousStock: 0,
            newStock: product.stock,
            note: 'Added by admin',
            performedBy: req.user._id
        });

        res.status(201).json({ success: true, product });
    } catch (err) {
        next(err);
    }
}

async function adminUpdateProduct(req, res, next) {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return next(new AppError('Product not found.', 404));

        const prevStock = product.stock;
        const allowedFields = [
            'name',
            'brand',
            'gender',
            'description',
            'specifications',
            'price',
            'mrp',
            'stock',
            'sizes',
            'colors',
            'images',
            'isFeatured',
            'isTrending',
            'isNewArrival',
            'isBestSeller',
            'isWinter',
            'isPremium',
            'isFestive',
            'active'
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        }

        if (req.body.categoryId) {
            const cat = await Category.findById(req.body.categoryId);
            if (cat) {
                product.category = cat._id;
                product.categoryName = cat.name;
                product.categorySlug = cat.slug;
                product.subcategory = req.body.subcategory || cat.name;
            }
        }

        await product.save();

        if (product.stock !== prevStock) {
            await Inventory.create({
                product: product._id,
                action: product.stock > prevStock ? 'restock' : 'manual_adjust',
                delta: product.stock - prevStock,
                previousStock: prevStock,
                newStock: product.stock,
                note: 'Updated via Admin Product Editor',
                performedBy: req.user._id
            });
        }

        res.status(200).json({ success: true, product });
    } catch (err) {
        next(err);
    }
}

async function adminDeleteProduct(req, res, next) {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return next(new AppError('Product not found.', 404));

        for (const img of product.images || []) {
            if (img.publicId) {
                await deleteCloudinaryImage(img.publicId).catch(() => {});
            }
        }

        await product.deleteOne();
        res.status(200).json({ success: true, deletedId: req.params.id });
    } catch (err) {
        next(err);
    }
}

// ---------------- ORDER MANAGEMENT ----------------
async function adminGetOrders(req, res, next) {
    try {
        const { status, paymentMethod } = req.query;
        const filter = {};
        if (status) filter.orderStatus = status;
        if (paymentMethod) filter.paymentMethod = paymentMethod;

        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .populate('user', 'name email phone')
            .lean();
        res.status(200).json({ success: true, orders });
    } catch (err) {
        next(err);
    }
}

async function adminUpdateOrderStatus(req, res, next) {
    try {
        const { status, note = '', codCollectedAmount, codCollectedBy } = req.body;
        if (!Order.ORDER_STATUSES.includes(status)) {
            return next(new AppError('Invalid order status.', 400));
        }

        const order = await Order.findById(req.params.id);
        if (!order) return next(new AppError('Order not found.', 404));

        await withOptionalTransaction(async (session) => {
            if (status === 'Cancelled' || status === 'Returned') {
                await restoreStockAtomically(
                    order,
                    status === 'Cancelled' ? 'cancel_restore' : 'return_restore',
                    req.user._id,
                    session
                );
            }

            order.orderStatus = status;
            order.statusHistory.push({
                status,
                note: note || `Status updated to ${status} by admin`,
                updatedBy: req.user._id
            });

            // COD Collection confirmation (never mark COD paid before collection)
            if (order.paymentMethod === 'COD' && codCollectedAmount !== undefined && Number(codCollectedAmount) > 0) {
                order.codCollectedAmount = Number(codCollectedAmount);
                order.codCollectedAt = new Date();
                order.codCollectedBy = codCollectedBy || req.user.name;
                order.paymentStatus = 'paid';

                await Payment.findOneAndUpdate(
                    { order: order._id },
                    {
                        $set: {
                            status: 'collected_cod',
                            verifiedAt: new Date()
                        }
                    },
                    { session }
                );
            }

            await order.save({ session });
        });

        await createNotification({
            userId: order.user,
            type: status === 'Delivered' ? 'delivery' : status === 'Cancelled' ? 'cancellation' : 'shipping',
            title: `Order ${order.orderId}: ${status}`,
            message: note || `Your order status is now "${status}".`,
            link: '/account?tab=orders'
        });

        res.status(200).json({ success: true, order });
    } catch (err) {
        next(err);
    }
}

async function adminProcessRefund(req, res, next) {
    try {
        const { amount, reason = 'Admin approved refund' } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) return next(new AppError('Order not found.', 404));
        if (order.paymentStatus !== 'paid') {
            return next(new AppError('Only paid orders can be refunded.', 400));
        }

        const refundAmt = Number(amount || order.totalAmount);
        const payment = await Payment.findOne({ order: order._id });

        if (order.paymentMethod !== 'COD' && payment && payment.razorpayPaymentId) {
            const rzpRefund = await initiateRazorpayRefund({
                razorpayPaymentId: payment.razorpayPaymentId,
                amountInRupees: refundAmt,
                notes: { orderId: order.orderId, reason }
            });
            payment.refundId = rzpRefund.id;
        }

        if (payment) {
            payment.status = 'refunded';
            await payment.save();
        }

        order.paymentStatus = refundAmt < order.totalAmount ? 'partially_refunded' : 'refunded';
        order.orderStatus = 'Refunded';
        order.refundAmount = refundAmt;
        order.refundedAt = new Date();
        order.statusHistory.push({
            status: 'Refunded',
            note: `Refunded ₹${refundAmt}: ${reason}`,
            updatedBy: req.user._id
        });
        await order.save();

        res.status(200).json({ success: true, order });
    } catch (err) {
        next(err);
    }
}

// ---------------- CUSTOMER MANAGEMENT ----------------
async function adminGetCustomers(req, res, next) {
    try {
        const q = String(req.query.q || '').trim();
        const filter = { role: 'customer' };
        if (q) {
            filter.$or = [
                { name: { $regex: q, $options: 'i' } },
                { email: { $regex: q, $options: 'i' } },
                { phone: { $regex: q, $options: 'i' } }
            ];
        }

        const customers = await User.find(filter).sort({ createdAt: -1 }).lean();
        res.status(200).json({ success: true, customers });
    } catch (err) {
        next(err);
    }
}

async function adminGetCustomerDetails(req, res, next) {
    try {
        const customer = await User.findById(req.params.id).lean();
        if (!customer) return next(new AppError('Customer not found.', 404));

        const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 }).lean();
        res.status(200).json({ success: true, customer, orders });
    } catch (err) {
        next(err);
    }
}

async function adminUpdateCustomer(req, res, next) {
    try {
        const { isActive, tier } = req.body;
        const patch = {};
        if (typeof isActive === 'boolean') patch.isActive = isActive;
        if (tier) patch.tier = tier;

        const customer = await User.findOneAndUpdate(
            { _id: req.params.id, role: 'customer' },
            { $set: patch },
            { new: true }
        );
        if (!customer) return next(new AppError('Customer not found.', 404));
        res.status(200).json({ success: true, customer });
    } catch (err) {
        next(err);
    }
}

// ---------------- INVENTORY, CATEGORIES, COUPONS, REVIEWS, SETTINGS ----------------
async function adminGetInventory(req, res, next) {
    try {
        const logs = await Inventory.find({})
            .sort({ createdAt: -1 })
            .limit(100)
            .populate('product', 'name categoryName stock')
            .lean();
        res.status(200).json({ success: true, logs });
    } catch (err) {
        next(err);
    }
}

async function adminAdjustInventory(req, res, next) {
    try {
        const { productId, delta, note = 'Manual stock adjustment' } = req.body;
        const product = await Product.findById(productId);
        if (!product) return next(new AppError('Product not found.', 404));

        const prevStock = product.stock;
        const nextStock = Math.max(0, prevStock + Number(delta));
        product.stock = nextStock;
        product.active = nextStock > 0;
        await product.save();

        const log = await Inventory.create({
            product: product._id,
            action: Number(delta) >= 0 ? 'restock' : 'manual_adjust',
            delta: nextStock - prevStock,
            previousStock: prevStock,
            newStock: nextStock,
            note,
            performedBy: req.user._id
        });

        res.status(200).json({ success: true, product, log });
    } catch (err) {
        next(err);
    }
}

async function adminManageCategories(req, res, next) {
    try {
        if (req.method === 'GET') {
            const categories = await Category.find({}).sort({ displayOrder: 1 }).lean();
            return res.status(200).json({ success: true, categories });
        }
        if (req.method === 'POST') {
            const { name, subtitle, badge, image, displayOrder } = req.body;
            const category = await Category.create({
                name,
                slug: slugify(name),
                subtitle,
                badge,
                image,
                displayOrder: Number(displayOrder || 0)
            });
            return res.status(201).json({ success: true, category });
        }
        if (req.method === 'PATCH') {
            const category = await Category.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );
            return res.status(200).json({ success: true, category });
        }
        if (req.method === 'DELETE') {
            await Category.findByIdAndDelete(req.params.id);
            return res.status(200).json({ success: true, deletedId: req.params.id });
        }
    } catch (err) {
        next(err);
    }
}

async function adminManageCoupons(req, res, next) {
    try {
        if (req.method === 'GET') {
            const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
            return res.status(200).json({ success: true, coupons });
        }
        if (req.method === 'POST') {
            const coupon = await Coupon.create(req.body);
            return res.status(201).json({ success: true, coupon });
        }
        if (req.method === 'PATCH') {
            const coupon = await Coupon.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );
            return res.status(200).json({ success: true, coupon });
        }
        if (req.method === 'DELETE') {
            await Coupon.findByIdAndDelete(req.params.id);
            return res.status(200).json({ success: true, deletedId: req.params.id });
        }
    } catch (err) {
        next(err);
    }
}

async function adminGetReviews(req, res, next) {
    try {
        const reviews = await Review.find({})
            .sort({ createdAt: -1 })
            .populate('product', 'name')
            .lean();
        res.status(200).json({ success: true, reviews });
    } catch (err) {
        next(err);
    }
}

async function adminToggleReview(req, res, next) {
    try {
        const review = await Review.findByIdAndUpdate(
            req.params.id,
            { $set: { isApproved: Boolean(req.body.isApproved) } },
            { new: true }
        );
        if (!review) return next(new AppError('Review not found.', 404));
        res.status(200).json({ success: true, review });
    } catch (err) {
        next(err);
    }
}

async function adminGetSettings(req, res, next) {
    try {
        const settings = await Admin.findOne({}).lean();
        res.status(200).json({ success: true, settings });
    } catch (err) {
        next(err);
    }
}

async function adminUpdateSettings(req, res, next) {
    try {
        const settings = await Admin.findOneAndUpdate({}, { $set: req.body }, { new: true });
        res.status(200).json({ success: true, settings });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getDashboard,
    getReports,
    uploadProductImages,
    adminGetProducts,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminGetOrders,
    adminUpdateOrderStatus,
    adminProcessRefund,
    adminGetCustomers,
    adminGetCustomerDetails,
    adminUpdateCustomer,
    adminGetInventory,
    adminAdjustInventory,
    adminManageCategories,
    adminManageCoupons,
    adminGetReviews,
    adminToggleReview,
    adminGetSettings,
    adminUpdateSettings
};
