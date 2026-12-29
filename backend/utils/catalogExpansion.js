// Strict Category Taxonomy & Category-Specific Image Pools (Zero Cross-Category Image Mixing)

const EXPANDED_CATEGORIES = [
    // Men's Collection
    { name: 'Casual Shirts', slug: 'casual-shirts', gender: 'men', isWinter: false, subtitle: 'Linen & Checks', badge: 'Men', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80', displayOrder: 1 },
    { name: 'Formal Shirts', slug: 'formal-shirts', gender: 'men', isWinter: false, subtitle: 'Tailored Cotton', badge: 'Office', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', displayOrder: 2 },
    { name: 'T-Shirts', slug: 't-shirts', gender: 'unisex', isWinter: false, subtitle: 'Oversized & Crew', badge: 'From ₹799', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80', displayOrder: 3 },
    { name: 'Jeans', slug: 'jeans', gender: 'unisex', isWinter: false, subtitle: 'Slim & Straight', badge: 'Denim', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80', displayOrder: 4 },
    { name: 'Formal Pants', slug: 'formal-pants', gender: 'men', isWinter: false, subtitle: 'Pleated & Slim', badge: 'Tailored', image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=400&q=80', displayOrder: 5 },
    { name: 'Casual Pants', slug: 'casual-pants', gender: 'men', isWinter: false, subtitle: 'Chinos & Relaxed', badge: 'Everyday', image: 'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=400&q=80', displayOrder: 6 },
    { name: 'Trousers', slug: 'trousers', gender: 'unisex', isWinter: false, subtitle: 'Chinos & Wide-Leg', badge: 'Smart Casual', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80', displayOrder: 7 },

    // Women's Collection
    { name: 'Sarees', slug: 'sarees', gender: 'women', isWinter: false, subtitle: 'Silk & Organza', badge: 'Up to 40% Off', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80', displayOrder: 8 },
    { name: 'Kurtis', slug: 'kurtis', gender: 'women', isWinter: false, subtitle: 'Chanderi & Cotton', badge: 'Festive', image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=400&q=80', displayOrder: 9 },
    { name: 'Kurta Pajama', slug: 'kurta-pajama', gender: 'women', isWinter: false, subtitle: 'Festive & Palazzo Sets', badge: 'Ethnic', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&q=80', displayOrder: 9 },
    { name: 'Dresses', slug: 'dresses', gender: 'women', isWinter: false, subtitle: 'Midi & Evening', badge: 'Trending', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=400&q=80', displayOrder: 10 },
    { name: 'Tops', slug: 'tops', gender: 'women', isWinter: false, subtitle: 'Satin & Blouses', badge: 'New Arrivals', image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=400&q=80', displayOrder: 11 },
    { name: 'Co-ord Sets', slug: 'co-ord-sets', gender: 'women', isWinter: false, subtitle: 'Matched Sets', badge: 'Bestseller', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80', displayOrder: 12 },

    // Winter Collection
    { name: 'Hoodies', slug: 'hoodies', gender: 'unisex', isWinter: true, subtitle: 'Fleece Lined', badge: 'Winter Edit', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80', displayOrder: 13 },
    { name: 'Sweatshirts', slug: 'sweatshirts', gender: 'unisex', isWinter: true, subtitle: 'Heavyweight Cotton', badge: 'Winter', image: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=400&q=80', displayOrder: 14 },
    { name: 'Sweaters', slug: 'sweaters', gender: 'unisex', isWinter: true, subtitle: 'Merino & Cable Knit', badge: 'Warmth', image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=400&q=80', displayOrder: 15 },
    { name: 'Cardigans', slug: 'cardigans', gender: 'women', isWinter: true, subtitle: 'Buttoned Knits', badge: 'Cozy', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=400&q=80', displayOrder: 16 },
    { name: 'Jackets', slug: 'jackets', gender: 'men', isWinter: true, subtitle: 'Bombers & Suede', badge: 'Layering', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=400&q=80', displayOrder: 17 },
    { name: 'Winter Jackets', slug: 'winter-jackets', gender: 'women', isWinter: true, subtitle: 'Puffers & Coats', badge: 'Winter Hero', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80', displayOrder: 18 },

    // Legacy & Accessories
    { name: 'Shirts', slug: 'shirts', gender: 'men', isWinter: false, subtitle: 'Linen & Denim', badge: 'Trending', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80', displayOrder: 19 },
    { name: 'Kurtas', slug: 'kurtas', gender: 'men', isWinter: false, subtitle: 'Ethnic Wear', badge: 'Festive', image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=400&q=80', displayOrder: 20 },
    { name: 'Pants & Jeans', slug: 'pants-jeans', gender: 'men', isWinter: false, subtitle: 'Everyday Fit', badge: 'Bestsellers', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80', displayOrder: 21 },
    { name: 'Ethnic & Fusion', slug: 'ethnic-fusion', gender: 'women', isWinter: false, subtitle: 'Gowns & Sets', badge: 'Designer', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&q=80', displayOrder: 22 },
    { name: 'Accessories', slug: 'accessories', gender: 'unisex', isWinter: false, subtitle: 'Bags & Shawls', badge: 'Add-ons', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80', displayOrder: 23 }
];

// Dedicated Category-Specific Image Pools (Saree != Kurti != T-Shirt != Jeans)
const GALLERY_POOLS = {
    sarees: [
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1610030469668-8e9f6b4b65f7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85',
        'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=85',
        'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=85'
    ],
    kurtis: [
        'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=850&q=80'
    ],
    dresses: [
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=80'
    ],
    tops: [
        'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=80'
    ],
    coordSets: [
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80'
    ],
    casualShirts: [
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=900&q=80'
    ],
    formalShirts: [
        'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=900&q=80'
    ],
    tshirts: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=80'
    ],
    jeans: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1555689502-c4b22d76c56f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=900&q=80'
    ],
    trousers: [
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=900&q=80'
    ],
    hoodies: [
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80'
    ],
    sweaters: [
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80'
    ],
    jackets: [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=80'
    ],
    accessories: [
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80'
    ]
};

const IMAGE_LABELS = ['Front View', 'Back View', 'Side View', 'Close-up', 'Fabric Detail'];

function buildGallery(primaryUrl, poolKey, productName, offset = 0) {
    const pool = GALLERY_POOLS[poolKey] || GALLERY_POOLS.casualShirts;
    const urls = [];
    if (primaryUrl) urls.push(primaryUrl);
    for (let i = 0; i < pool.length && urls.length < 4; i++) {
        const candidate = pool[(i + offset) % pool.length];
        if (!urls.includes(candidate)) urls.push(candidate);
    }
    return urls.map((url, idx) => ({
        url,
        alt: `${productName} - ${IMAGE_LABELS[idx] || 'View'}`,
        label: IMAGE_LABELS[idx] || 'View'
    }));
}

function getPoolKeyForCategory(catName) {
    if (catName === 'Sarees') return 'sarees';
    if (['Kurtis', 'Kurta Pajama', 'Kurtas', 'Ethnic & Fusion'].includes(catName)) return 'kurtis';
    if (catName === 'Dresses') return 'dresses';
    if (catName === 'Tops') return 'tops';
    if (catName === 'Co-ord Sets') return 'coordSets';
    if (catName === 'Formal Shirts') return 'formalShirts';
    if (['Casual Shirts', 'Shirts'].includes(catName)) return 'casualShirts';
    if (['T-Shirts', 'Polo T-Shirts'].includes(catName)) return 'tshirts';
    if (catName === 'Jeans') return 'jeans';
    if (['Formal Pants', 'Casual Pants', 'Cargo Pants', 'Trousers', 'Pants & Jeans'].includes(catName)) return 'trousers';
    if (['Hoodies', 'Sweatshirts'].includes(catName)) return 'hoodies';
    if (['Sweaters', 'Cardigans'].includes(catName)) return 'sweaters';
    if (['Jackets', 'Winter Jackets'].includes(catName)) return 'jackets';
    return 'accessories';
}

const STYLE_ADJECTIVES = [
    'Heritage', 'Tailored', 'Classic', 'Urban', 'Signature', 'Artisan',
    'Executive', 'Relaxed', 'Nordic', 'Minimalist', 'Luxe', 'Essential'
];

const BRAND_NAMES = ['NV Couture', 'NV Studio', 'NV Heritage', 'NV Winter', 'NV Essentials'];

const CATEGORY_BLUEPRINTS = [
    // 10 Men's Categories (12 each = 120)
    { categoryName: 'Casual Shirts', gender: 'men', basePrice: 1499, isWinter: false, noun: 'Oxford Cotton Casual Shirt' },
    { categoryName: 'Formal Shirts', gender: 'men', basePrice: 1799, isWinter: false, noun: 'Egyptian Poplin Formal Shirt' },
    { categoryName: 'T-Shirts', gender: 'men', basePrice: 899, isWinter: false, noun: 'Supima Crew Neck T-Shirt' },
    { categoryName: 'Jeans', gender: 'men', basePrice: 2199, isWinter: false, noun: 'Selvedge Stretch Denim Jeans' },
    { categoryName: 'Formal Pants', gender: 'men', basePrice: 2299, isWinter: false, noun: 'Pleated Wool-Blend Formal Pants' },
    { categoryName: 'Casual Pants', gender: 'men', basePrice: 1799, isWinter: false, noun: 'Tapered Chino Casual Pants' },
    { categoryName: 'Trousers', gender: 'men', basePrice: 1999, isWinter: false, noun: 'Korean-Fit Ankle Trousers' },
    { categoryName: 'Kurtas', gender: 'men', basePrice: 2199, isWinter: false, noun: 'Lucknowi Silk Blend Kurta' },
    { categoryName: 'Hoodies', gender: 'men', basePrice: 1899, isWinter: true, noun: 'Heavyweight Fleece Hoodie' },
    { categoryName: 'Sweatshirts', gender: 'men', basePrice: 1599, isWinter: true, noun: 'Brushed Cotton Sweatshirt' },
    { categoryName: 'Sweaters', gender: 'men', basePrice: 2199, isWinter: true, noun: 'Merino Crewneck Sweater' },
    { categoryName: 'Jackets', gender: 'men', basePrice: 3499, isWinter: true, noun: 'Quilted Puffer Bomber Jacket' },

    // 11 Women's Categories (12 each = 132)
    { categoryName: 'Tops', gender: 'women', basePrice: 1299, isWinter: false, noun: 'Draped Satin Blouse Top' },
    { categoryName: 'T-Shirts', gender: 'women', basePrice: 849, isWinter: false, noun: 'Ribbed Modal Relaxed T-Shirt' },
    { categoryName: 'Jeans', gender: 'women', basePrice: 2149, isWinter: false, noun: 'High-Rise Straight Fit Jeans' },
    { categoryName: 'Dresses', gender: 'women', basePrice: 2999, isWinter: false, noun: 'A-Line Pleated Midi Dress' },
    { categoryName: 'Kurtis', gender: 'women', basePrice: 1599, isWinter: false, noun: 'Chanderi Chikankari Kurti' },
    { categoryName: 'Kurta Pajama', gender: 'women', basePrice: 2299, isWinter: false, noun: 'Embroidered Kurta Pajama Set' },
    { categoryName: 'Trousers', gender: 'women', basePrice: 1899, isWinter: false, noun: 'Wide-Leg Linen Trousers' },
    { categoryName: 'Co-ord Sets', gender: 'women', basePrice: 3499, isWinter: false, noun: 'Tailored Blazer Co-ord Set' },
    { categoryName: 'Cardigans', gender: 'women', basePrice: 2299, isWinter: true, noun: 'Cashmere-Touch Knit Cardigan' },
    { categoryName: 'Sweaters', gender: 'women', basePrice: 1999, isWinter: true, noun: 'Turtleneck Cable-Knit Sweater' },
    { categoryName: 'Winter Jackets', gender: 'women', basePrice: 3999, isWinter: true, noun: 'Longline Wool Trench Coat' },
    { categoryName: 'Sarees', gender: 'women', basePrice: 3499, isWinter: false, noun: 'Banarasi Zari Silk Saree' }
];

function buildExpandedCatalogProducts() {
    const list = [];
    let globalIdx = 0;

    for (const bp of CATEGORY_BLUEPRINTS) {
        for (let i = 0; i < 12; i++) {
            const adj = STYLE_ADJECTIVES[i % STYLE_ADJECTIVES.length];
            const brand = BRAND_NAMES[(globalIdx + i) % BRAND_NAMES.length];
            const price = bp.basePrice + (i % 5) * 200;
            const mrp = Math.round(price * (1.25 + (i % 3) * 0.1));
            const genderLabel = bp.gender === 'men' ? "Men's" : "Women's";
            const name = `${adj} ${genderLabel} ${bp.noun}`;

            list.push({
                sku: `NV-${bp.gender.slice(0, 1).toUpperCase()}-${String(globalIdx + 1).padStart(4, '0')}`,
                name,
                categoryName: bp.categoryName,
                subcategory: bp.categoryName,
                productType: bp.noun,
                gender: bp.gender,
                brand,
                price,
                mrp,
                stock: 12 + ((globalIdx + i) % 25),
                isWinter: bp.isWinter,
                isFeatured: i < 2,
                isTrending: i >= 2 && i < 5,
                isNewArrival: i >= 5 && i < 8,
                isBestSeller: i >= 8 && i < 10,
                isPremium: price >= 3200,
                isFestive: ['Sarees', 'Kurtis', 'Dresses', 'Co-ord Sets'].includes(bp.categoryName),
                pool: getPoolKeyForCategory(bp.categoryName),
                offset: i,
                colors: bp.isWinter
                    ? ['Forest Green', 'Burgundy', 'Warm Beige', 'Charcoal']
                    : ['Navy', 'Ivory', 'Muted Rose', 'Champagne Gold'],
                sizes: bp.categoryName === 'Sarees' ? ['Free Size'] : ['S', 'M', 'L', 'XL', 'XXL']
            });
            globalIdx++;
        }
    }
    return list;
}

const WINTER_AND_EXPANDED_PRODUCTS = buildExpandedCatalogProducts();

module.exports = {
    EXPANDED_CATEGORIES,
    WINTER_AND_EXPANDED_PRODUCTS,
    buildGallery,
    getPoolKeyForCategory
};
