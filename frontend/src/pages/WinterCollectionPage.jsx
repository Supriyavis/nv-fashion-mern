import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Snowflake, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

export default function WinterCollectionPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quickViewProduct, setQuickViewProduct] = useState(null);

    const gender = searchParams.get('gender') || '';
    const category = searchParams.get('category') || '';
    const size = searchParams.get('size') || '';
    const maxPrice = searchParams.get('maxPrice') || '';
    const sort = searchParams.get('sort') || 'featured';
    const inStock = searchParams.get('inStock') || '';

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        api.getProducts({
            winter: 'true',
            gender: gender || undefined,
            category: category || undefined,
            size: size || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            inStock: inStock || undefined,
            limit: 40
        })
            .then((res) => {
                if (mounted) setProducts(res.products || []);
            })
            .catch(() => {})
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, [gender, category, size, maxPrice, sort, inStock]);

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next);
    };

    const winterCategories = [
        'All',
        'Hoodies',
        'Sweatshirts',
        'Sweaters',
        'Cardigans',
        'Winter Jackets',
        'Thermal Wear'
    ];

    return (
        <div className="bg-winter-cream min-h-screen pb-12">
            {/* Winter Promotional Banner */}
            <section className="bg-winter-forest text-winter-cream border-b border-winter-beige/30">
                <div className="w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-8 space-y-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-winter-burgundy text-winter-beige text-xs font-semibold uppercase tracking-wider">
                            <Snowflake className="w-3.5 h-3.5" /> Winter Collection 2026
                        </span>
                        <h1 className="font-heading text-3xl sm:text-4xl font-bold">
                            Warmth Meets Tailored Elegance
                        </h1>
                        <p className="text-xs sm:text-sm text-winter-beige max-w-xl leading-relaxed">
                            Shop Men&apos;s &amp; Women&apos;s Hoodies, Sweatshirts, Merino Sweaters, Cardigans,
                            Puffer Jackets, Coats &amp; Thermal Wear. Use <strong className="text-white">WINTER20</strong> for 20% off.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {[
                                { label: 'All Winter', val: '' },
                                { label: "Men's Winter Wear", val: 'men' },
                                { label: "Women's Winter Wear", val: 'women' }
                            ].map((tab) => (
                                <button
                                    key={tab.label}
                                    onClick={() => updateParam('gender', tab.val)}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                        gender === tab.val
                                            ? 'bg-winter-burgundy text-white'
                                            : 'bg-white/10 text-winter-cream hover:bg-white/20'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="md:col-span-4 hidden md:block">
                        <img
                            src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80"
                            alt="Winter Hoodies and Jackets"
                            className="w-full h-52 object-cover rounded-2xl border border-winter-beige/30"
                        />
                    </div>
                </div>
            </section>

            {/* Category Pills & Filters */}
            <div className="w-full px-3 sm:px-6 lg:px-10 pt-6 space-y-5">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {winterCategories.map((cat) => {
                        const active = (cat === 'All' && !category) || category === cat;
                        return (
                            <button
                                key={cat}
                                onClick={() => updateParam('category', cat === 'All' ? '' : cat)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                                    active
                                        ? 'bg-winter-forest text-white'
                                        : 'bg-white border border-winter-beige text-winter-brown hover:border-winter-forest'
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>

                {/* Filter Bar */}
                <div className="bg-white rounded-xl border border-winter-beige p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-winter-brown">
                            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
                        </span>

                        <select
                            value={size}
                            onChange={(e) => updateParam('size', e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-border bg-ivory"
                        >
                            <option value="">All Sizes</option>
                            {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                                <option key={s} value={s}>Size {s}</option>
                            ))}
                        </select>

                        <select
                            value={maxPrice}
                            onChange={(e) => updateParam('maxPrice', e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-border bg-ivory"
                        >
                            <option value="">Any Price</option>
                            <option value="1500">Under ₹1,500</option>
                            <option value="2500">Under ₹2,500</option>
                            <option value="4000">Under ₹4,000</option>
                            <option value="6000">Under ₹6,000</option>
                        </select>

                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={inStock === 'true'}
                                onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                                className="accent-winter-forest"
                            />
                            <span>In Stock Only</span>
                        </label>
                    </div>

                    <select
                        value={sort}
                        onChange={(e) => updateParam('sort', e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-ivory font-medium"
                    >
                        <option value="featured">Sort: Featured</option>
                        <option value="newest">Newest Arrivals</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="discount">Best Discount</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>

                {/* Product Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <div key={n} className="aspect-[3/4] rounded-xl bg-white/70 animate-pulse" />
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-winter-beige p-12 text-center space-y-2">
                        <p className="font-heading text-lg font-bold text-winter-brown">
                            No winter items matched your filters
                        </p>
                        <button
                            onClick={() => setSearchParams({})}
                            className="px-4 py-2 rounded-lg bg-winter-forest text-white text-xs font-semibold"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
                        {products.map((p) => (
                            <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />
                        ))}
                    </div>
                )}
            </div>

            {quickViewProduct && (
                <QuickViewModal
                    product={quickViewProduct}
                    onClose={() => setQuickViewProduct(null)}
                />
            )}
        </div>
    );
}
