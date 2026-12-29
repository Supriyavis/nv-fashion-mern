import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Snowflake,
    Sparkles,
    Star,
    Tag
} from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { useToast } from '../context/ToastContext';
import { optimizeCloudinaryUrl } from '../utils/format';

function ProductSection({ title, subtitle, products, viewAllTo, onQuickView, accent = 'navy', bgClass = '' }) {
    if (!products || products.length === 0) return null;

    return (
        <section className={`py-8 sm:py-10 ${bgClass}`}>
            <div className="w-full px-3 sm:px-6 lg:px-10">
                <div className="flex items-end justify-between gap-4 mb-5">
                    <div>
                        {subtitle && (
                            <p className={`text-[11px] font-bold uppercase tracking-widest ${accent === 'winter' ? 'text-winter-burgundy' : 'text-gold'}`}>
                                {subtitle}
                            </p>
                        )}
                        <h2 className="font-heading text-xl sm:text-2xl font-bold text-charcoal mt-0.5">
                            {title}
                        </h2>
                    </div>
                    <Link
                        to={viewAllTo}
                        className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-white border border-border hover:border-rose text-xs sm:text-sm font-semibold text-rose transition shrink-0"
                    >
                        View All <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {products.slice(0, 10).map((p) => (
                        <ProductCard key={p._id} product={p} onQuickView={onQuickView} />
                    ))}
                </div>
            </div>
        </section>
    );
}

const HERO_SLIDES = [
    {
        badge: 'Season 2026 • New Drops Live',
        title: 'Refined Wardrobe for Every Season.',
        desc: "Explore 250+ curated styles across Men's Casual & Formal Shirts, Women's Sarees, Kurtis, Dresses & Winter Wear.",
        ctaPrimary: { label: 'Shop All Collections', to: '/shop' },
        ctaSecondary: { label: 'Explore Winter Edit', to: '/winter-collection' },
        bg: 'bg-navy',
        img1: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=650&q=80',
        img2: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=650&q=80',
        tag1: 'Women • Sarees & Kurtis',
        tag2: 'Men • Shirts & Trousers'
    },
    {
        badge: 'Winter 2026 • Flat 20% Off (WINTER20)',
        title: 'The Winter Collection is Here.',
        desc: 'Merino sweaters, fleece-lined hoodies, quilted puffer jackets, and wool-blend trench coats crafted for warmth.',
        ctaPrimary: { label: 'Shop Winter Collection', to: '/winter-collection' },
        ctaSecondary: { label: "Men's Winter Wear", to: '/winter-collection?gender=men' },
        bg: 'bg-winter-forest',
        img1: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=650&q=80',
        img2: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=650&q=80',
        tag1: 'Puffers & Overcoats',
        tag2: 'Hoodies & Sweaters'
    },
    {
        badge: 'Heritage Couture • Up to 40% Off',
        title: 'Silk Sarees & Festive Elegance.',
        desc: 'Handloom Banarasi Katan Silk, Kanjeevaram Zari, and Pastel Organza sarees paired with tailored ethnic sets.',
        ctaPrimary: { label: 'Shop Sarees', to: '/shop?category=Sarees' },
        ctaSecondary: { label: 'Shop Dresses & Kurtis', to: '/shop?gender=women' },
        bg: 'bg-rose-dark',
        img1: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=650&q=80',
        img2: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=650&q=80',
        tag1: 'Banarasi & Kanjeevaram',
        tag2: 'Evening Dresses'
    }
];

export default function HomePage() {
    const { showToast } = useToast();
    const [slideIdx, setSlideIdx] = useState(0);
    const [categories, setCategories] = useState([]);
    const [menProducts, setMenProducts] = useState([]);
    const [womenProducts, setWomenProducts] = useState([]);
    const [menTrending, setMenTrending] = useState([]);
    const [womenTrending, setWomenTrending] = useState([]);
    const [kurtaPajama, setKurtaPajama] = useState([]);
    const [sareeProducts, setSareeProducts] = useState([]);
    const [winterProducts, setWinterProducts] = useState([]);
    const [newArrivals, setNewArrivals] = useState([]);
    const [trending, setTrending] = useState([]);
    const [bestSellers, setBestSellers] = useState([]);
    const [premium, setPremium] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const [newsletterEmail, setNewsletterEmail] = useState('');

    useEffect(() => {
        const timer = setInterval(() => {
            setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let mounted = true;
        async function loadHomeData() {
            try {
                // Fetch distinct category/collection slices first so no section repeats the same clothes
                const [catRes, menRes, womenRes, sareeRes, kpRes, winterRes] = await Promise.all([
                    api.getCategories(),
                    api.getProducts({ gender: 'men', category: 'Casual Shirts', limit: 10 }),
                    api.getProducts({ gender: 'women', category: 'Dresses', limit: 10 }),
                    api.getProducts({ category: 'Sarees', limit: 10 }),
                    api.getProducts({ category: 'Kurta Pajama', limit: 10 }),
                    api.getProducts({ winter: 'true', limit: 10 })
                ]);

                const usedIds = [
                    ...(menRes.products || []),
                    ...(womenRes.products || []),
                    ...(sareeRes.products || []),
                    ...(kpRes.products || []),
                    ...(winterRes.products || [])
                ].map((p) => p._id);

                const [menTrendRes, womenTrendRes, newRes, trendRes, bestRes, premRes] = await Promise.all([
                    api.getProducts({ gender: 'men', trending: 'true', exclude: usedIds.join(','), limit: 10 }),
                    api.getProducts({ gender: 'women', trending: 'true', exclude: usedIds.join(','), limit: 10 }),
                    api.getProducts({ newArrival: 'true', exclude: usedIds.join(','), limit: 10 }),
                    api.getProducts({ trending: 'true', sort: 'rating', exclude: usedIds.join(','), limit: 10 }),
                    api.getProducts({ bestseller: 'true', exclude: usedIds.join(','), limit: 10 }),
                    api.getProducts({ premium: 'true', sort: 'price_desc', exclude: usedIds.join(','), limit: 10 })
                ]);

                if (!mounted) return;
                setCategories(catRes.categories || []);
                setMenProducts(menRes.products || []);
                setWomenProducts(womenRes.products || []);
                setMenTrending(menTrendRes.products || []);
                setWomenTrending(womenTrendRes.products || []);
                setKurtaPajama(kpRes.products || []);
                setSareeProducts(sareeRes.products || []);
                setWinterProducts(winterRes.products || []);
                setNewArrivals(newRes.products || []);
                setTrending(trendRes.products || []);
                setBestSellers(bestRes.products || []);
                setPremium(premRes.products || []);
            } catch {
                // ignore
            } finally {
                if (mounted) setLoading(false);
            }
        }
        loadHomeData();
        return () => {
            mounted = false;
        };
    }, []);

    const handleNewsletter = (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        showToast('Subscribed to NV Fashion exclusive drops & offers!');
        setNewsletterEmail('');
    };

    const slide = HERO_SLIDES[slideIdx];

    const customerReviews = [
        { name: 'Ananya Sharma', city: 'Mumbai', rating: 5, text: 'The Banarasi Katan Silk Saree and packaging felt truly luxury. Delivery arrived in 2 days!' },
        { name: 'Rohan Malhotra', city: 'New Delhi', rating: 5, text: 'Bought the Forest Green Puffer Jacket and Formal Shirts. Great fabric weight and clean tailoring.' },
        { name: 'Priya Nair', city: 'Bengaluru', rating: 5, text: 'Smooth Razorpay UPI checkout and easy size exchange. My go-to store for winter cardigans.' }
    ];

    return (
        <div className="w-full">
            {/* 4. Full-Width Interactive 3-Slide Hero Carousel */}
            <section className={`${slide.bg} text-white transition-colors duration-500 relative`}>
                <div className="w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 space-y-5">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 text-gold text-xs font-bold uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5" /> {slide.badge}
                        </span>
                        <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight">
                            {slide.title}
                        </h1>
                        <p className="text-sm sm:text-base text-gray-200 max-w-2xl leading-relaxed">
                            {slide.desc}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1">
                            <Link
                                to={slide.ctaPrimary.to}
                                className="px-6 py-3 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-bold shadow-md hover:scale-[1.02] transition"
                            >
                                {slide.ctaPrimary.label}
                            </Link>
                            <Link
                                to={slide.ctaSecondary.to}
                                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold flex items-center gap-2 transition"
                            >
                                {slide.ctaSecondary.label}
                            </Link>
                        </div>

                        {/* Carousel Dots */}
                        <div className="flex items-center gap-2 pt-2">
                            {HERO_SLIDES.map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setSlideIdx(i)}
                                    aria-label={`Slide ${i + 1}`}
                                    className={`h-2 rounded-full transition-all ${
                                        slideIdx === i ? 'w-8 bg-gold' : 'w-2 bg-white/40'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
                        <Link
                            to={slide.ctaPrimary.to}
                            className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-white/10 shadow-xl"
                        >
                            <img
                                src={slide.img1}
                                alt={slide.tag1}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 p-3">
                                <p className="text-xs font-bold text-white">{slide.tag1}</p>
                            </div>
                        </Link>
                        <Link
                            to={slide.ctaSecondary.to}
                            className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-white/10 shadow-xl mt-4"
                        >
                            <img
                                src={slide.img2}
                                alt={slide.tag2}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 p-3">
                                <p className="text-xs font-bold text-white">{slide.tag2}</p>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Prev / Next Arrows */}
                <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                    aria-label="Previous slide"
                    className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 text-white items-center justify-center transition"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                    aria-label="Next slide"
                    className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 text-white items-center justify-center transition"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </section>

            {/* Shop by Gender Banner Strip */}
            <section className="py-8 bg-ivory border-b border-border">
                <div className="w-full px-3 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link
                        to="/shop?gender=men"
                        className="group relative h-44 rounded-2xl overflow-hidden bg-navy text-white p-6 flex flex-col justify-end shadow-sm hover:shadow-lg transition"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80"
                            alt="Men's Fashion"
                            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition duration-500"
                        />
                        <div className="relative z-10">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gold">140+ Styles</span>
                            <h3 className="font-heading text-xl font-bold">Men&apos;s Fashion</h3>
                            <p className="text-xs text-gray-200 mt-0.5">Shirts, T-Shirts, Jeans, Kurtas &amp; Jackets &rarr;</p>
                        </div>
                    </Link>

                    <Link
                        to="/shop?gender=women"
                        className="group relative h-44 rounded-2xl overflow-hidden bg-rose-dark text-white p-6 flex flex-col justify-end shadow-sm hover:shadow-lg transition"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=700&q=80"
                            alt="Women's Fashion"
                            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition duration-500"
                        />
                        <div className="relative z-10">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gold">150+ Styles</span>
                            <h3 className="font-heading text-xl font-bold">Women&apos;s Fashion</h3>
                            <p className="text-xs text-gray-200 mt-0.5">Sarees, Kurtis, Dresses, Tops &amp; Co-ords &rarr;</p>
                        </div>
                    </Link>

                    <Link
                        to="/winter-collection"
                        className="group relative h-44 rounded-2xl overflow-hidden bg-winter-forest text-white p-6 flex flex-col justify-end shadow-sm hover:shadow-lg transition"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80"
                            alt="Winter Collection"
                            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition duration-500"
                        />
                        <div className="relative z-10">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-winter-beige">Flat 20% Off (WINTER20)</span>
                            <h3 className="font-heading text-xl font-bold">Winter Collection</h3>
                            <p className="text-xs text-winter-cream mt-0.5">Hoodies, Sweaters, Cardigans &amp; Coats &rarr;</p>
                        </div>
                    </Link>
                </div>
            </section>

            {/* 5. Full-Width Flipkart-Style Category Strip */}
            <section className="py-6 border-b border-border bg-white shadow-2xs">
                <div className="w-full px-3 sm:px-6 lg:px-10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-heading text-lg sm:text-xl font-bold text-charcoal">
                            Shop by Category
                        </h2>
                        <Link to="/shop" className="text-xs sm:text-sm font-semibold text-rose hover:underline">
                            All Categories &rarr;
                        </Link>
                    </div>

                    <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                        {categories.map((cat) => (
                            <Link
                                key={cat._id}
                                to={
                                    cat.isWinter
                                        ? `/winter-collection?category=${encodeURIComponent(cat.name)}`
                                        : `/shop?category=${encodeURIComponent(cat.name)}`
                                }
                                className="min-w-[92px] sm:min-w-[108px] group flex flex-col items-center text-center gap-2"
                            >
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-border bg-ivory shadow-xs group-hover:border-rose group-hover:-translate-y-1 transition-all duration-300">
                                    <img
                                        src={optimizeCloudinaryUrl(cat.image, 240)}
                                        alt={cat.name}
                                        loading="lazy"
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-charcoal group-hover:text-rose line-clamp-1">
                                        {cat.name}
                                    </p>
                                    {cat.badge && (
                                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-ivory text-[10px] font-semibold text-gold">
                                            {cat.badge}
                                        </span>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {loading ? (
                <div className="w-full px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <div key={n} className="aspect-[3/4] rounded-2xl bg-softgray animate-pulse" />
                    ))}
                </div>
            ) : (
                <>
                    {/* 6. Men's Collection */}
                    <ProductSection
                        title="Men's Collection"
                        subtitle="Casual Shirts, Formal Shirts, Jeans, Trousers & Jackets"
                        products={menProducts}
                        viewAllTo="/shop?gender=men"
                        onQuickView={setQuickViewProduct}
                    />

                    {/* 7. Women's Collection */}
                    <ProductSection
                        title="Women's Collection"
                        subtitle="Tops, Kurtis, Dresses, Co-ord Sets & Trousers"
                        products={womenProducts}
                        viewAllTo="/shop?gender=women"
                        onQuickView={setQuickViewProduct}
                        bgClass="bg-white border-y border-border"
                    />

                    {/* Sarees & Heritage Showcase */}
                    <ProductSection
                        title="Signature Sarees & Heritage Drapes"
                        subtitle="Banarasi Katan, Kanjeevaram, Organza & Paithani"
                        products={sareeProducts}
                        viewAllTo="/shop?category=Sarees"
                        onQuickView={setQuickViewProduct}
                    />

                    {/* Women's Kurta Pajama & Festive Sets */}
                    <ProductSection
                        title="Women's Kurta Pajama & Festive Sets"
                        subtitle="Embroidered Kurta Pajamas & Palazzo Sets"
                        products={kurtaPajama}
                        viewAllTo="/shop?gender=women&category=Kurta+Pajama"
                        onQuickView={setQuickViewProduct}
                        bgClass="bg-white border-y border-border"
                    />

                    {/* Men's Trending Cloth */}
                    <ProductSection
                        title="Men's Trending"
                        subtitle="Most Popular Men's Shirts, Jeans, Kurtas & Jackets"
                        products={menTrending}
                        viewAllTo="/shop?gender=men&trending=true"
                        onQuickView={setQuickViewProduct}
                    />

                    {/* Women's Trending Cloth */}
                    <ProductSection
                        title="Women's Trending"
                        subtitle="Most Popular Women's Tops, Dresses, Kurtis & Sarees"
                        products={womenTrending}
                        viewAllTo="/shop?gender=women&trending=true"
                        onQuickView={setQuickViewProduct}
                        bgClass="bg-white border-y border-border"
                    />

                    {/* 8. Dedicated Winter Collection Section */}
                    <section className="bg-winter-cream border-y border-winter-beige/70 py-10">
                        <div className="w-full px-3 sm:px-6 lg:px-10 space-y-8">
                            <div className="rounded-2xl bg-winter-forest text-winter-cream p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-md">
                                <div className="md:col-span-8 space-y-3">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-winter-burgundy text-winter-beige text-xs font-bold uppercase tracking-wider">
                                        <Snowflake className="w-3.5 h-3.5" /> Winter 2026 Edit
                                    </span>
                                    <h2 className="font-heading text-2xl sm:text-4xl font-bold">
                                        The Winter Collection
                                    </h2>
                                    <p className="text-xs sm:text-sm text-winter-beige max-w-2xl leading-relaxed">
                                        Merino sweaters, fleece-lined hoodies, quilted puffer jackets, and wool-blend
                                        overcoats designed for crisp mornings and cold evenings. Use code{' '}
                                        <strong className="text-white">WINTER20</strong> for 20% off.
                                    </p>
                                    <div className="flex flex-wrap gap-3 pt-1">
                                        <Link
                                            to="/winter-collection"
                                            className="px-5 py-2.5 rounded-xl bg-winter-burgundy hover:opacity-90 text-white text-xs sm:text-sm font-bold transition"
                                        >
                                            Shop Winter Collection
                                        </Link>
                                        <Link
                                            to="/winter-collection?gender=men"
                                            className="px-4 py-2.5 rounded-xl border border-winter-beige/40 text-winter-cream hover:bg-white/10 text-xs sm:text-sm font-medium transition"
                                        >
                                            Men&apos;s Winter
                                        </Link>
                                        <Link
                                            to="/winter-collection?gender=women"
                                            className="px-4 py-2.5 rounded-xl border border-winter-beige/40 text-winter-cream hover:bg-white/10 text-xs sm:text-sm font-medium transition"
                                        >
                                            Women&apos;s Winter
                                        </Link>
                                    </div>
                                </div>
                                <div className="md:col-span-4 hidden md:block">
                                    <img
                                        src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=650&q=80"
                                        alt="Winter Jackets & Sweaters"
                                        className="w-full h-56 object-cover rounded-xl border border-winter-beige/30"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                {winterProducts.slice(0, 10).map((p) => (
                                    <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 9. New Arrivals */}
                    <ProductSection
                        title="New Arrivals"
                        subtitle="Freshly Added to Store"
                        products={newArrivals}
                        viewAllTo="/shop?newArrival=true"
                        onQuickView={setQuickViewProduct}
                    />

                    {/* 10. Trending Now */}
                    <ProductSection
                        title="Trending Now"
                        subtitle="Most Wishlisted This Week"
                        products={trending}
                        viewAllTo="/shop?trending=true"
                        onQuickView={setQuickViewProduct}
                        bgClass="bg-white border-y border-border"
                    />

                    {/* 11. Best Sellers */}
                    <ProductSection
                        title="Best Sellers"
                        subtitle="Customer Favorites"
                        products={bestSellers}
                        viewAllTo="/shop?bestseller=true"
                        onQuickView={setQuickViewProduct}
                    />

                    {/* 12. Exclusive Discounts & Shop by Price */}
                    <section className="py-10 bg-navy text-white">
                        <div className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-gold">
                                        Exclusive Discounts
                                    </p>
                                    <h2 className="font-heading text-2xl font-bold mt-0.5">
                                        Shop by Price &amp; Active Offers
                                    </h2>
                                </div>
                                <Link
                                    to="/shop?sort=discount"
                                    className="px-5 py-2.5 rounded-xl bg-rose text-white text-xs font-bold hover:bg-rose-dark transition"
                                >
                                    View All Deals
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
                                {[
                                    { label: 'Under ₹1,499', max: 1499, tag: 'Everyday Value' },
                                    { label: 'Under ₹2,499', max: 2499, tag: 'Smart Casual' },
                                    { label: 'Under ₹4,999', max: 4999, tag: 'Winter & Ethnic' },
                                    { label: '25%+ Off Sale', discount: 25, tag: 'Limited Time' }
                                ].map((box, idx) => (
                                    <Link
                                        key={idx}
                                        to={box.discount ? `/shop?minDiscount=${box.discount}` : `/shop?maxPrice=${box.max}`}
                                        className="p-5 rounded-2xl bg-white/10 border border-white/15 hover:border-gold hover:-translate-y-1 transition-all flex flex-col justify-between gap-2"
                                    >
                                        <span className="inline-flex items-center gap-1 text-[11px] text-gold font-bold">
                                            <Tag className="w-3.5 h-3.5" /> {box.tag}
                                        </span>
                                        <p className="font-heading text-xl sm:text-2xl font-bold">{box.label}</p>
                                        <span className="text-xs text-gray-300">Shop Now &rarr;</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 13. Premium Collection */}
                    <ProductSection
                        title="Premium Collection"
                        subtitle="Couture Silks, Wool Coats & Tailored Pieces"
                        products={premium}
                        viewAllTo="/shop?premium=true"
                        onQuickView={setQuickViewProduct}
                    />
                </>
            )}

            {/* 14. Customer Reviews */}
            <section className="py-12 bg-white border-y border-border">
                <div className="w-full px-4 sm:px-6 lg:px-10">
                    <div className="text-center max-w-xl mx-auto mb-8">
                        <p className="text-xs font-bold uppercase tracking-widest text-gold">
                            Verified Buyers
                        </p>
                        <h2 className="font-heading text-2xl font-bold text-charcoal mt-1">
                            Loved Across India
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {customerReviews.map((rev, idx) => (
                            <div
                                key={idx}
                                className="p-6 rounded-2xl bg-ivory border border-border hover:border-gold transition flex flex-col justify-between gap-4"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1 text-gold">
                                        {Array.from({ length: rev.rating }).map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-gold" />
                                        ))}
                                    </div>
                                    <p className="text-xs sm:text-sm text-charcoal leading-relaxed">
                                        &ldquo;{rev.text}&rdquo;
                                    </p>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-border">
                                    <span className="font-bold text-charcoal">{rev.name}</span>
                                    <span className="inline-flex items-center gap-1 text-success font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> {rev.city}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 15. Newsletter Subscription */}
            <section className="py-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-charcoal">
                        Join the NV Fashion Style List
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600">
                        Get early access to seasonal Winter drops, festive edits, and member-only coupon codes.
                    </p>
                    <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
                        <input
                            type="email"
                            required
                            value={newsletterEmail}
                            onChange={(e) => setNewsletterEmail(e.target.value)}
                            placeholder="Enter your email address"
                            className="flex-1 h-11 px-4 rounded-xl bg-white border border-border text-sm focus:outline-none focus:border-navy"
                        />
                        <button
                            type="submit"
                            className="h-11 px-6 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-bold transition"
                        >
                            Subscribe
                        </button>
                    </form>
                </div>
            </section>

            {quickViewProduct && (
                <QuickViewModal
                    product={quickViewProduct}
                    onClose={() => setQuickViewProduct(null)}
                />
            )}
        </div>
    );
}
