const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const StoreConfig = require('../models/StoreConfig');
const buildMigratedProducts = require('../data/seedCatalog');
const { hashPassword } = require('../utils/crypto');

async function seedDatabaseIfEmpty() {
    const productsToSeed = buildMigratedProducts();
    const existingCount = await Product.countDocuments();

    if (existingCount === 0) {
        await Product.insertMany(productsToSeed);
        console.log(`   - Seeded ${productsToSeed.length} products into MongoDB`);
    } else if (existingCount < productsToSeed.length) {
        for (const prod of productsToSeed) {
            await Product.updateOne({ id: prod.id }, { $setOnInsert: prod }, { upsert: true });
        }
        console.log(`   - Synced catalog up to ${productsToSeed.length} products in MongoDB`);
    }

    const adminEmail = 'anandvishwakarma533@gmail.com';
    const hasAdmin = await User.findOne({ email: adminEmail });
    if (!hasAdmin) {
        await User.create({
            name: 'Anand Vishwakarma',
            email: adminEmail,
            phone: '+91 98200 53308',
            passwordHash: hashPassword('Pooja@0805'),
            role: 'admin',
            tier: 'NV Select VIP',
            city: 'Mumbai',
            address: 'Plot 14, Kala Ghoda Heritage Precinct',
            pincode: '400001'
        });
    }

    const demoEmail = 'ananya.sharma@example.com';
    const hasDemoCustomer = await User.findOne({ email: demoEmail });
    if (!hasDemoCustomer) {
        await User.create({
            name: 'Ananya Sharma',
            email: demoEmail,
            phone: '9820451290',
            passwordHash: hashPassword('Ananya@123'),
            role: 'customer',
            tier: 'NV Select VIP',
            city: 'Mumbai',
            address: '402 Heritage Towers, Bandra West',
            pincode: '400050'
        });
    }

    const hasStoreConfig = await StoreConfig.findOne({ key: 'default' });
    if (!hasStoreConfig) {
        await StoreConfig.create({ key: 'default' });
    }
}

async function connectMongoDB() {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nvfashion';
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri);
    console.log(`   - MongoDB connected: ${mongoUri}`);
    await seedDatabaseIfEmpty();
}

module.exports = {
    connectMongoDB,
    seedDatabaseIfEmpty
};
