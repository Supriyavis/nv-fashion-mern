const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { PORT, CLIENT_URL, NODE_ENV } = require('./config/env');
const connectDB = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Trust proxy when deployed behind Render / Vercel / Nginx
app.set('trust proxy', 1);

// Security headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
);

// Strict CORS configuration
const allowedOrigins = CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean);
app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS policy blocked origin: ${origin}`));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-razorpay-signature']
    })
);

// Logging
if (NODE_ENV !== 'test') {
    app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests, please try again later.' }
});
app.use('/api', apiLimiter);

// Body parsing with rawBody preserved for Razorpay webhook HMAC verification
app.use(
    express.json({
        limit: '2mb',
        verify: (req, res, buf) => {
            if (req.originalUrl.startsWith('/api/payments/webhook')) {
                req.rawBody = buf.toString('utf8');
            }
        }
    })
);
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/api/health', (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
        success: dbReady,
        service: 'NV Fashion MERN API',
        environment: NODE_ENV,
        database: dbReady ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Phase 2 Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/addresses', require('./routes/addressRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api', require('./routes/storeRoutes'));

// Phase 3 Routes (Orders, Payments, Admin, Notifications)
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
    try {
        await connectDB();

        // Automatically seed/upgrade catalog if seedVersion < CURRENT_SEED_VERSION or incomplete
        const Product = require('./models/Product');
        const { runSeed, CURRENT_SEED_VERSION } = require('./utils/seed');
        const currentCount = await Product.countDocuments({ seedVersion: CURRENT_SEED_VERSION });
        if (currentCount < 270) {
            console.log(`[Seed] Found ${currentCount} v${CURRENT_SEED_VERSION} products. Running full catalog seed...`);
            await runSeed();
        }

        app.listen(PORT, () => {
            console.log(`[NV Fashion Server] Running on http://localhost:${PORT} (${NODE_ENV})`);
        });
    } catch (err) {
        console.error('[Startup Failed] Could not connect to MongoDB:', err.message);
        process.exit(1);
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;
