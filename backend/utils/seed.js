require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Inventory = require('../models/Inventory');
const {
    EXPANDED_CATEGORIES,
    WINTER_AND_EXPANDED_PRODUCTS,
    buildGallery,
    getPoolKeyForCategory
} = require('./catalogExpansion');

const legacyCatalog = require('./catalogSeed');

const CURRENT_SEED_VERSION = 7;

const COUPON_SEED = [
    {
        code: 'NV10',
        description: 'Flat 10% off on all orders',
        discountType: 'percent',
        discountValue: 10,
        maxDiscount: 2000,
        minOrderValue: 0,
        isActive: true
    },
    {
        code: 'APP500',
        description: '₹500 off on orders ₹2,999 and above',
        discountType: 'flat',
        discountValue: 500,
        minOrderValue: 2999,
        isActive: true
    },
    {
        code: 'SILK15',
        description: '15% off on festive orders ₹4,999 and above',
        discountType: 'percent',
        discountValue: 15,
        maxDiscount: 3500,
        minOrderValue: 4999,
        isActive: true
    },
    {
        code: 'WINTER20',
        description: '20% off on Winter Collection orders ₹2,499+',
        discountType: 'percent',
        discountValue: 20,
        maxDiscount: 2500,
        minOrderValue: 2499,
        isActive: true
    }
];

function slugify(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

async function runSeed() {
    await connectDB();

    // 1. Seed Initial Admin from environment variables
    const adminEmail = (process.env.ADMIN_SEED_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || '';
    const adminName = (process.env.ADMIN_SEED_NAME || 'NV Store Owner').trim();
    const adminPhone = (process.env.ADMIN_SEED_PHONE || '+91 98200 53308').trim();

    if (adminEmail && adminPassword) {
        const passwordHash = await User.hashPassword(adminPassword);
        let adminUser = await User.findOne({ email: adminEmail });
        if (!adminUser) {
            adminUser = await User.create({
                name: adminName,
                email: adminEmail,
                phone: adminPhone,
                passwordHash,
                role: 'admin',
                tier: 'Royal Platinum VIP'
            });
            await Admin.create({
                user: adminUser._id,
                ownerName: adminName,
                phone: adminPhone,
                supportEmail: process.env.SUPPORT_EMAIL || 'support@nvfashion.com',
                storeName: process.env.STORE_NAME || 'NV Fashion',
                domainName: process.env.STORE_DOMAIN || 'nvfashion.com'
            });
            console.log(`[Seed] Created Admin account: ${adminEmail}`);
        } else {
            adminUser.passwordHash = passwordHash;
            adminUser.role = 'admin';
            adminUser.isActive = true;
            await adminUser.save();
            await Admin.findOneAndUpdate(
                { user: adminUser._id },
                { $setOnInsert: { user: adminUser._id, ownerName: adminName, phone: adminPhone } },
                { upsert: true }
            );
            console.log(`[Seed] Synced Admin credentials for: ${adminEmail}`);
        }
    } else {
        console.warn('[Seed] Skipping admin creation: ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD not set in .env');
    }

    // 2. Clean out old/mixed demo seed products while preserving real Admin-created products & orders
    const cleaned = await Product.deleteMany({
        $or: [
            { isDemoSeed: true, seedVersion: { $lt: CURRENT_SEED_VERSION } },
            { seedVersion: { $exists: false } },
            { seedVersion: 0 }
        ]
    });
    if (cleaned.deletedCount > 0) {
        console.log(`[Seed] Cleaned ${cleaned.deletedCount} outdated seed products to fix category & image mapping`);
    }

    // 3. Seed Strict Category Taxonomy
    const categoryMap = new Map();
    for (const cat of EXPANDED_CATEGORIES) {
        const doc = await Category.findOneAndUpdate(
            { slug: cat.slug },
            { $set: cat },
            { upsert: true, new: true }
        );
        categoryMap.set(doc.name, doc);
    }
    console.log(`[Seed] Ensured ${categoryMap.size} categories`);

    // 4. Seed Legacy Products with strict gender & category-specific images
    let createdCount = 0;
    for (let i = 0; i < legacyCatalog.length; i++) {
        const item = legacyCatalog[i];
        const catDoc = categoryMap.get(item.category);
        if (!catDoc) continue;

        const slug = `${slugify(item.name)}-${slugify(item.id)}`;
        const existing = await Product.findOne({ $or: [{ legacyId: item.id }, { slug }] });
        if (existing) continue;

        const isWomenItem =
            item.category === 'Sarees' ||
            item.category === 'Tops' ||
            item.category === 'Ethnic & Fusion' ||
            /anarkali|palazzo|chikankari|kurti|lehenga|sharara|kaftan|jumpsuit|potli|choker|mom fit/i.test(item.name);

        const gender = isWomenItem ? 'women' : 'men';
        const poolKey = getPoolKeyForCategory(item.category);
        const gallery = buildGallery(item.image, poolKey, item.name, i);

        const product = await Product.create({
            legacyId: item.id,
            sku: `NV-LEG-${String(i + 1).padStart(4, '0')}`,
            name: item.name,
            slug,
            brand: i % 3 === 0 ? 'NV Couture' : i % 3 === 1 ? 'NV Studio' : 'NV Heritage',
            gender,
            category: catDoc._id,
            categoryName: catDoc.name,
            categorySlug: catDoc.slug,
            subcategory: catDoc.name,
            productType: catDoc.name,
            collectionTag: gender,
            description: item.description,
            specifications: {
                fabric: item.category === 'Sarees' ? 'Pure Silk / Handloom' : 'Premium Breathable Cotton Blend',
                material: item.category === 'Sarees' ? '100% Silk' : 'Cotton Blend',
                pattern: 'Woven / Tailored',
                fit: 'Regular Fit',
                care: 'Gentle Wash / Dry Clean Recommended',
                occasion: ['Sarees', 'Kurtas', 'Ethnic & Fusion'].includes(item.category) ? 'Festive & Occasion' : 'Casual & Smart Wear',
                season: 'All Season'
            },
            price: item.price,
            mrp: item.mrp || Math.round(item.price * 1.25),
            stock: item.stock,
            sizes: item.sizes || ['S', 'M', 'L', 'XL'],
            colors: ['Navy', 'Ivory', 'Muted Rose', 'Charcoal'],
            images: gallery,
            rating: item.rating || 4.5,
            numReviews: item.reviews || 0,
            isFeatured: i < 10,
            isTrending: i >= 10 && i < 20,
            isNewArrival: i >= 20 && i < 30,
            isBestSeller: i < 12,
            isPremium: item.price >= 3500,
            isFestive: ['Sarees', 'Kurtas', 'Ethnic & Fusion'].includes(item.category),
            isDemoSeed: true,
            seedVersion: CURRENT_SEED_VERSION,
            active: item.active !== false
        });

        await Inventory.create({
            product: product._id,
            action: 'initial_seed',
            delta: product.stock,
            previousStock: 0,
            newStock: product.stock,
            note: 'Initial catalog migration seed'
        });

        createdCount++;
    }

    // 5. Seed Expanded 252 Men's, Women's & Winter Products
    let expandedCount = 0;
    for (let i = 0; i < WINTER_AND_EXPANDED_PRODUCTS.length; i++) {
        const item = WINTER_AND_EXPANDED_PRODUCTS[i];
        const catDoc = categoryMap.get(item.categoryName);
        if (!catDoc) continue;

        const slug = slugify(`${item.name}-${item.categoryName}-${item.gender}-${i}`);
        const existing = await Product.findOne({ slug });
        if (existing) continue;

        const gallery = buildGallery(null, item.pool, item.name, item.offset ?? i);

        const product = await Product.create({
            sku: item.sku,
            name: item.name,
            slug,
            brand: item.brand,
            gender: item.gender,
            category: catDoc._id,
            categoryName: catDoc.name,
            categorySlug: catDoc.slug,
            subcategory: item.subcategory,
            productType: item.productType,
            collectionTag: item.isWinter ? 'winter' : item.gender,
            description: `Crafted for effortless style and lasting comfort, the ${item.name} features premium ${item.isWinter ? 'cold-weather insulation and brushed soft interior' : 'tailored finishing and breathable weave'} from ${item.brand}.`,
            specifications: {
                fabric: item.isWinter ? 'Heavyweight Merino / Brushed Fleece' : 'Premium Combed Cotton / Silk',
                material: item.isWinter ? 'Merino Wool / Fleece' : 'Cotton / Silk Blend',
                pattern: 'Solid / Tailored',
                fit: 'Modern Tailored Fit',
                care: 'Machine Wash Cold / Dry Clean',
                occasion: item.isWinter ? 'Winter & Layering' : 'Everyday & Smart Casual',
                season: item.isWinter ? 'Winter 2026' : 'All Season'
            },
            price: item.price,
            mrp: item.mrp,
            stock: item.stock,
            sizes: item.sizes || ['S', 'M', 'L', 'XL', 'XXL'],
            colors: item.colors || ['Navy', 'Charcoal'],
            images: gallery,
            rating: Number((4.4 + (i % 5) * 0.1).toFixed(1)),
            numReviews: 38 + (i % 20) * 5,
            isFeatured: Boolean(item.isFeatured),
            isTrending: Boolean(item.isTrending),
            isNewArrival: Boolean(item.isNewArrival),
            isBestSeller: Boolean(item.isBestSeller),
            isWinter: Boolean(item.isWinter),
            isPremium: Boolean(item.isPremium),
            isFestive: Boolean(item.isFestive),
            isDemoSeed: true,
            seedVersion: CURRENT_SEED_VERSION,
            active: true
        });

        await Inventory.create({
            product: product._id,
            action: 'initial_seed',
            delta: product.stock,
            previousStock: 0,
            newStock: product.stock,
            note: 'Expanded Collection Seed v4'
        });

        expandedCount++;
    }
    console.log(`[Seed] Seeded ${createdCount} legacy + ${expandedCount} expanded products (Seed v${CURRENT_SEED_VERSION})`);

    // 6. Seed Coupons
    for (const coupon of COUPON_SEED) {
        await Coupon.findOneAndUpdate(
            { code: coupon.code },
            { $setOnInsert: coupon },
            { upsert: true }
        );
    }
    console.log(`[Seed] Ensured ${COUPON_SEED.length} coupons`);
}

if (require.main === module) {
    runSeed()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error('[Seed Failed]', err);
            process.exit(1);
        });
}

module.exports = { runSeed, CURRENT_SEED_VERSION };
