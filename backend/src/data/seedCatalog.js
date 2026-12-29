const legacyCatalog = require('../../../backend/db/catalogSeed');

const BRAND_BY_SUBCATEGORY = {
    Sarees: ['NV Heritage Silk', 'Banaras Loom', 'Kanchi Royal', 'Vastra Kala'],
    Kurtas: ['NV Ethnic', 'Aurelia Loom', 'Manyavar Craft', 'FabWeave'],
    Shirts: ['NV Sartorial', 'Raymond Urban', 'Louis Stitch', 'linenHouse'],
    'T-Shirts': ['NV Street', 'Supima Co.', 'Roadster Club', 'Urban Thread'],
    Tops: ['NV Studio', 'Vero Moda Luxe', 'Zaraa Edit', 'Blush Atelier'],
    'Pants & Jeans': ['NV Denim Co.', 'Leviath Craft', 'Chino Works', 'Kore Fit'],
    'Ethnic & Fusion': ['NV Couture', 'Sabyasachi Studio', 'Ritu Heritage', 'NV Royal'],
    Accessories: ['NV Atelier', 'Hidesign Craft', 'Kundan Vault', 'Chronos India']
};

function mapLegacyCategory(item) {
    const nameLower = item.name.toLowerCase();
    if (item.category === 'Sarees' || item.category === 'Tops') {
        return "Women's Fashion";
    }
    if (item.category === 'Shirts' || item.category === 'T-Shirts') {
        return "Men's Fashion";
    }
    if (item.category === 'Kurtas' || item.category === 'Ethnic & Fusion') {
        if (
            nameLower.includes('men') ||
            nameLower.includes('pathani') ||
            nameLower.includes('bandhgala') ||
            nameLower.includes('nehru') ||
            nameLower.includes('sherwani')
        ) {
            return "Men's Fashion";
        }
        return "Women's Fashion";
    }
    if (item.category === 'Pants & Jeans') {
        if (nameLower.includes('palazzo') || nameLower.includes('mom fit')) {
            return "Women's Fashion";
        }
        return "Men's Fashion";
    }
    if (item.category === 'Accessories') {
        if (nameLower.includes('jutti') || nameLower.includes('mojari')) {
            return 'Footwear';
        }
        return 'Accessories';
    }
    return "Women's Fashion";
}

function buildMigratedProducts() {
    const migrated = legacyCatalog.map((item, idx) => {
        const mappedCategory = mapLegacyCategory(item);
        const brands = BRAND_BY_SUBCATEGORY[item.category] || ['NV Fashion'];
        const brand = brands[idx % brands.length];
        const originalPrice = Number(item.mrp || Math.round(item.price * 1.35));
        const discountedPrice = Number(item.price);
        const discountPercentage = originalPrice > discountedPrice
            ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
            : 0;

        return {
            id: item.id,
            name: item.name,
            brand,
            category: mappedCategory,
            subCategory: item.category,
            originalPrice,
            discountedPrice,
            discountPercentage,
            rating: Number(item.rating || 4.6),
            reviewsCount: Number(item.reviews || 180),
            stock: Number(item.stock || 15),
            sizes: Array.isArray(item.sizes) && item.sizes.length ? item.sizes : ['Free Size'],
            image: item.image,
            description: item.description,
            isTrending: idx % 4 === 0,
            isBestSeller: Number(item.reviews || 0) >= 240 || idx % 5 === 1,
            isNewArrival: idx % 3 === 0,
            isTopDeal: discountPercentage >= 28,
            isFeatured: idx < 12,
            active: item.active !== false
        };
    });

    const stage1Additions = [
        // ==================== FOOTWEAR ====================
        {
            id: 'nv-fw-1',
            name: 'Tan Full-Grain Penny Loafers',
            brand: 'NV Walk',
            category: 'Footwear',
            subCategory: 'Formal Shoes',
            originalPrice: 4499,
            discountedPrice: 2899,
            discountPercentage: 36,
            rating: 4.8,
            reviewsCount: 318,
            stock: 20,
            sizes: ['40', '41', '42', '43', '44'],
            image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
            description: 'Hand-burnished leather penny loafers with cushioned memory foam insole and anti-slip sole.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-fw-2',
            name: 'CloudKnit White Running Sneakers',
            brand: 'AeroStride',
            category: 'Footwear',
            subCategory: 'Sneakers',
            originalPrice: 3999,
            discountedPrice: 2499,
            discountPercentage: 38,
            rating: 4.7,
            reviewsCount: 452,
            stock: 28,
            sizes: ['39', '40', '41', '42', '43', '44'],
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
            description: 'Ultra-lightweight breathable knit sneakers engineered for daily runs and athleisure.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-fw-3',
            name: 'Rose Gold Metallic Block Heels',
            brand: 'NV Studio',
            category: 'Footwear',
            subCategory: 'Heels',
            originalPrice: 3299,
            discountedPrice: 2199,
            discountPercentage: 33,
            rating: 4.8,
            reviewsCount: 214,
            stock: 18,
            sizes: ['36', '37', '38', '39', '40'],
            image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
            description: 'Festive rose-gold strappy block heels crafted for all-night wedding comfort.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },
        {
            id: 'nv-fw-4',
            name: 'Suede Chelsea Ankle Boots',
            brand: 'TimberLuxe',
            category: 'Footwear',
            subCategory: 'Boots',
            originalPrice: 5499,
            discountedPrice: 3699,
            discountPercentage: 33,
            rating: 4.9,
            reviewsCount: 186,
            stock: 14,
            sizes: ['40', '41', '42', '43', '44'],
            image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
            description: 'Classic espresso suede Chelsea boots with elastic side gussets and Goodyear welt.',
            isTrending: true,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: false,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-fw-5',
            name: 'Minimalist Court Leather Sneakers',
            brand: 'NV Street',
            category: 'Footwear',
            subCategory: 'Sneakers',
            originalPrice: 3499,
            discountedPrice: 2399,
            discountPercentage: 31,
            rating: 4.6,
            reviewsCount: 279,
            stock: 25,
            sizes: ['38', '39', '40', '41', '42', '43'],
            image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
            description: 'Clean low-top court sneakers in crisp white leather with navy heel tab.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },

        // ==================== BEAUTY ====================
        {
            id: 'nv-bt-1',
            name: 'Vitamin C + Niacinamide Glow Serum',
            brand: 'NV Botanics',
            category: 'Beauty',
            subCategory: 'Skincare',
            originalPrice: 1499,
            discountedPrice: 999,
            discountPercentage: 33,
            rating: 4.8,
            reviewsCount: 520,
            stock: 40,
            sizes: ['30 ml'],
            image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
            description: 'Dermatologically tested 15% Vitamin C brightening serum for radiant, even-toned skin.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-bt-2',
            name: 'Velvet Matte Luxe Lipstick Trio',
            brand: 'Aurelia Beauty',
            category: 'Beauty',
            subCategory: 'Makeup',
            originalPrice: 2199,
            discountedPrice: 1399,
            discountPercentage: 36,
            rating: 4.7,
            reviewsCount: 345,
            stock: 32,
            sizes: ['3 x 4.2g'],
            image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
            description: 'Long-wear transfer-proof matte lipsticks enriched with jojoba oil in Coral, Berry & Rose.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-bt-3',
            name: 'Oud & Amber Eau De Parfum (100ml)',
            brand: 'NV Atelier',
            category: 'Beauty',
            subCategory: 'Fragrance',
            originalPrice: 3999,
            discountedPrice: 2599,
            discountPercentage: 35,
            rating: 4.9,
            reviewsCount: 289,
            stock: 22,
            sizes: ['100 ml'],
            image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
            description: 'Warm, long-lasting woody-amber luxury fragrance crafted with saffron and smoky oud.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-bt-4',
            name: 'Hyaluronic Aqua Gel Moisturizer',
            brand: 'NV Botanics',
            category: 'Beauty',
            subCategory: 'Skincare',
            originalPrice: 1299,
            discountedPrice: 899,
            discountPercentage: 31,
            rating: 4.6,
            reviewsCount: 410,
            stock: 38,
            sizes: ['50 g'],
            image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
            description: 'Oil-free 72-hour deep hydration water gel moisturizer suitable for all Indian skin types.',
            isTrending: false,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: false,
            isFeatured: false,
            active: true
        },
        {
            id: 'nv-bt-5',
            name: '24K Saffron & Rose Bridal Facial Kit',
            brand: 'Vedic Glow',
            category: 'Beauty',
            subCategory: 'Skincare',
            originalPrice: 2499,
            discountedPrice: 1699,
            discountPercentage: 32,
            rating: 4.8,
            reviewsCount: 194,
            stock: 24,
            sizes: ['5-Step Kit'],
            image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
            description: 'Salon-grade Kashmiri saffron & Damask rose glow ritual kit for festive radiance.',
            isTrending: true,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },

        // ==================== ELECTRONICS ====================
        {
            id: 'nv-el-1',
            name: 'NV Pulse AMOLED Calling Smartwatch',
            brand: 'NV Tech',
            category: 'Electronics',
            subCategory: 'Wearables',
            originalPrice: 5999,
            discountedPrice: 3499,
            discountPercentage: 42,
            rating: 4.7,
            reviewsCount: 640,
            stock: 30,
            sizes: ['44mm Navy'],
            image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
            description: '1.43-inch AMOLED display smartwatch with Bluetooth calling, SpO2 monitor & 7-day battery.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-el-2',
            name: 'Studio ANC Wireless Over-Ear Headphones',
            brand: 'SonicWave',
            category: 'Electronics',
            subCategory: 'Audio',
            originalPrice: 7999,
            discountedPrice: 4999,
            discountPercentage: 38,
            rating: 4.8,
            reviewsCount: 492,
            stock: 19,
            sizes: ['Matte Navy'],
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
            description: '40dB Hybrid Active Noise Cancellation headphones with 45-hour playtime and fast USB-C charge.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-el-3',
            name: 'ProBuds ENC True Wireless Earbuds',
            brand: 'SonicWave',
            category: 'Electronics',
            subCategory: 'Audio',
            originalPrice: 2999,
            discountedPrice: 1799,
            discountPercentage: 40,
            rating: 4.6,
            reviewsCount: 518,
            stock: 42,
            sizes: ['Glacier White'],
            image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
            description: 'Quad-mic clear calling earbuds with 13mm bass drivers and IPX5 sweat resistance.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },
        {
            id: 'nv-el-4',
            name: '20000mAh PD 30W Slim Power Bank',
            brand: 'NV Tech',
            category: 'Electronics',
            subCategory: 'Power',
            originalPrice: 2499,
            discountedPrice: 1599,
            discountPercentage: 36,
            rating: 4.7,
            reviewsCount: 376,
            stock: 35,
            sizes: ['20000mAh'],
            image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
            description: 'Aluminum-body dual USB-C fast charging power bank compatible with phones and tablets.',
            isTrending: false,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },
        {
            id: 'nv-el-5',
            name: 'Portable 360° Waterproof Bluetooth Speaker',
            brand: 'EchoBeat',
            category: 'Electronics',
            subCategory: 'Audio',
            originalPrice: 3499,
            discountedPrice: 2299,
            discountPercentage: 34,
            rating: 4.8,
            reviewsCount: 284,
            stock: 21,
            sizes: ['20W Coral'],
            image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
            description: 'Punchy 20W stereo outdoor speaker with IP67 waterproof rating and 16-hour battery.',
            isTrending: true,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: false,
            isFeatured: true,
            active: true
        },

        // ==================== HOME & LIVING ====================
        {
            id: 'nv-hl-1',
            name: '300TC Egyptian Cotton Sateen Bedsheet Set',
            brand: 'NV Home',
            category: 'Home & Living',
            subCategory: 'Bedding',
            originalPrice: 3999,
            discountedPrice: 2499,
            discountPercentage: 38,
            rating: 4.8,
            reviewsCount: 312,
            stock: 24,
            sizes: ['King Size', 'Queen Size'],
            image: 'https://images.unsplash.com/photo-1616627561950-9f746e33018f?auto=format&fit=crop&w=800&q=80',
            description: 'Silky-soft breathable 300 thread-count 100% cotton king bedsheet with 2 pillow covers.',
            isTrending: true,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-hl-2',
            name: 'Handcrafted Ceramic Diffuser & Soy Candle',
            brand: 'Casa Aura',
            category: 'Home & Living',
            subCategory: 'Decor',
            originalPrice: 1799,
            discountedPrice: 1199,
            discountPercentage: 33,
            rating: 4.9,
            reviewsCount: 228,
            stock: 30,
            sizes: ['250g Set'],
            image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=800&q=80',
            description: 'Hand-poured vanilla & sandalwood soy wax candle paired with ceramic reed diffuser.',
            isTrending: true,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-hl-3',
            name: 'Nordic Brass & Linen Table Lamp',
            brand: 'NV Home',
            category: 'Home & Living',
            subCategory: 'Lighting',
            originalPrice: 3499,
            discountedPrice: 2299,
            discountPercentage: 34,
            rating: 4.7,
            reviewsCount: 174,
            stock: 15,
            sizes: ['16 Inch'],
            image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
            description: 'Warm ambient bedside table lamp with brushed antique brass base and woven linen shade.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: true,
            isTopDeal: false,
            isFeatured: true,
            active: true
        },
        {
            id: 'nv-hl-4',
            name: 'Hand-Tufted Cotton Geometric Cushion Covers (Set of 4)',
            brand: 'Jaipur Loom',
            category: 'Home & Living',
            subCategory: 'Decor',
            originalPrice: 1999,
            discountedPrice: 1299,
            discountPercentage: 35,
            rating: 4.6,
            reviewsCount: 265,
            stock: 28,
            sizes: ['16x16 Inch'],
            image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
            description: 'Boho-chic navy & ivory textured cotton tufted throw pillow covers with concealed zippers.',
            isTrending: false,
            isBestSeller: true,
            isNewArrival: false,
            isTopDeal: true,
            isFeatured: false,
            active: true
        },
        {
            id: 'nv-hl-5',
            name: 'Matte Navy Insulated Coffee Mug & Flask Set',
            brand: 'Casa Aura',
            category: 'Home & Living',
            subCategory: 'Dining',
            originalPrice: 1699,
            discountedPrice: 1099,
            discountPercentage: 35,
            rating: 4.8,
            reviewsCount: 341,
            stock: 36,
            sizes: ['500ml + 350ml'],
            image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
            description: 'Double-wall 304 stainless steel vacuum flask and desk mug that keep beverages hot for 12 hrs.',
            isTrending: true,
            isBestSeller: false,
            isNewArrival: true,
            isTopDeal: true,
            isFeatured: false,
            active: true
        }
    ];

    return [...migrated, ...stage1Additions];
}

module.exports = buildMigratedProducts;
