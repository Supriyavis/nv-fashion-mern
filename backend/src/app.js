const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const storeRoutes = require('./routes/storeRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : '*',
        credentials: true
    })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'NV Fashion MERN API (Stage 1)',
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', storeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
