import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X } from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

export default function ShopPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
    const [loading, setLoading] = useState(true);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
    const [quickViewProduct, setQuickViewProduct] = useState(null);

    const category = searchParams.get('category') || '';
    const gender = searchParams.get('gender') || '';
    const brand = searchParams.get('brand') || '';
    const size = searchParams.get('size') || '';
    const color = searchParams.get('color') || '';
    const maxPrice = searchParams.get('maxPrice') || '';
    const minRating = searchParams.get('minRating') || '';
    const minDiscount = searchParams.get('minDiscount') || '';
    const inStock = searchParams.get('inStock') || '';
    const search = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || 'featured';
    const page = Number(searchParams.get('page') || 1);
    const newArrival = searchParams.get('newArrival') || '';
    const bestseller = searchParams.get('bestseller') || '';
    const trending = searchParams.get('trending') || '';
    const premium = searchParams.get('premium') || '';

    useEffect(() => {
        api.getCategories().then((res) => setCategories(res.categories || [])).catch(() => {});
    }, []);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        api.getProducts({
            category: category || undefined,
            gender: gender || undefined,
            brand: brand || undefined,
            size: size || undefined,
            color: color || undefined,
            maxPrice: maxPrice || undefined,
            minRating: minRating || undefined,
            minDiscount: minDiscount || undefined,
            inStock: inStock || undefined,
            search: search || undefined,
            sort,
            page,
            limit: 16,
            newArrival: newArrival || undefined,
            bestseller: bestseller || undefined,
            trending: trending || undefined,
            premium: premium || undefined
        })
            .then((res) => {
                if (!mounted) return;
                setProducts(res.products || []);
                setBrands(res.brands || []);
                setPagination(res.pagination || { total: 0, page: 1, pages: 1 });
            })
            .catch(() => {})
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, [
        category,
        gender,
        brand,
        size,
        color,
        maxPrice,
        minRating,
        minDiscount,
        inStock,
        search,
        sort,
        page,
        newArrival,
        bestseller,
        trending,
        premium
    ]);

    const updateFilter = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key === 'category' || key === 'gender') {
            next.delete('size');
            next.delete('color');
            next.delete('brand');
        }
        if (key !== 'page') next.delete('page');
        setSearchParams(next);
    };

    const clearAllFilters = () => {
        setSearchParams({});
    };

    const FilterSidebarContent = () => (
        <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
                <h3 className="font-heading font-bold text-sm text-charcoal">Filters</h3>
                <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-rose font-semibold hover:underline"
                >
                    Clear All
                </button>
            </div>

            {/* Gender */}
            <div>
                <p className="font-semibold text-charcoal mb-2">Collection</p>
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { label: 'All', val: '' },
                        { label: 'Men', val: 'men' },
                        { label: 'Women', val: 'women' }
                    ].map((g) => (
                        <button
                            key={g.label}
                            type="button"
                            onClick={() => updateFilter('gender', g.val)}
                            className={`px-3 py-1.5 rounded-lg border font-medium ${
                                gender === g.val
                                    ? 'bg-navy text-white border-navy'
                                    : 'bg-ivory border-border text-charcoal'
                            }`}
                        >
                            {g.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Categories */}
            <div>
                <p className="font-semibold text-charcoal mb-2">Category</p>
                <select
                    value={category}
                    onChange={(e) => updateFilter('category', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ivory"
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                        <option key={c._id} value={c.name}>
                            {c.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Brands */}
            {brands.length > 0 && (
                <div>
                    <p className="font-semibold text-charcoal mb-2">Brand</p>
                    <select
                        value={brand}
                        onChange={(e) => updateFilter('brand', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-ivory"
                    >
                        <option value="">All Brands</option>
                        {brands.map((b) => (
                            <option key={b} value={b}>
                                {b}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Price Range */}
            <div>
                <div className="flex justify-between mb-1.5">
                    <span className="font-semibold text-charcoal">Max Price</span>
                    <span className="font-bold text-navy">
                        {maxPrice ? `₹${Number(maxPrice).toLocaleString('en-IN')}` : 'Any'}
                    </span>
                </div>
                <input
                    type="range"
                    min="500"
                    max="15000"
                    step="500"
                    value={maxPrice || 15000}
                    onChange={(e) =>
                        updateFilter('maxPrice', Number(e.target.value) >= 15000 ? '' : e.target.value)
                    }
                    className="w-full accent-rose"
                />
            </div>

            {/* Size */}
            <div>
                <p className="font-semibold text-charcoal mb-2">Size</p>
                <div className="flex flex-wrap gap-1.5">
                    {['S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((sz) => (
                        <button
                            key={sz}
                            type="button"
                            onClick={() => updateFilter('size', size === sz ? '' : sz)}
                            className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${
                                size === sz
                                    ? 'bg-rose text-white border-rose'
                                    : 'bg-ivory border-border text-charcoal'
                            }`}
                        >
                            {sz}
                        </button>
                    ))}
                </div>
            </div>

            {/* Color */}
            <div>
                <p className="font-semibold text-charcoal mb-2">Color</p>
                <select
                    value={color}
                    onChange={(e) => updateFilter('color', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ivory"
                >
                    <option value="">All Colors</option>
                    {['Navy', 'Ivory', 'Cream', 'Charcoal', 'Burgundy', 'Forest Green', 'Muted Rose', 'Warm Beige', 'White', 'Black'].map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>
            </div>

            {/* Rating */}
            <div>
                <p className="font-semibold text-charcoal mb-2">Customer Rating</p>
                <select
                    value={minRating}
                    onChange={(e) => updateFilter('minRating', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ivory"
                >
                    <option value="">Any Rating</option>
                    <option value="4">4★ &amp; Above</option>
                    <option value="4.5">4.5★ &amp; Above</option>
                </select>
            </div>

            {/* Availability */}
            <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                    type="checkbox"
                    checked={inStock === 'true'}
                    onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : '')}
                    className="accent-rose"
                />
                <span className="font-medium text-charcoal">In Stock Only</span>
            </label>
        </div>
    );

    return (
        <div className="w-full px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                    <h1 className="font-heading text-xl sm:text-2xl font-bold text-charcoal">
                        {search
                            ? `Search results for "${search}"`
                            : category || (gender ? `${gender === 'men' ? "Men's" : "Women's"} Collection` : 'All Collections')}
                    </h1>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Showing {products.length} of {pagination.total} products
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setMobileFilterOpen(true)}
                        className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-border text-xs font-semibold"
                    >
                        <Filter className="w-3.5 h-3.5" /> Filters
                    </button>

                    <select
                        value={sort}
                        onChange={(e) => updateFilter('sort', e.target.value)}
                        className="px-3 py-2 rounded-lg bg-white border border-border text-xs font-semibold"
                    >
                        <option value="featured">Sort: Featured</option>
                        <option value="popularity">Popularity</option>
                        <option value="newest">Newest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="rating">Highest Rated</option>
                        <option value="discount">Biggest Discount</option>
                    </select>
                </div>
            </div>

            {/* Interactive Category Quick-Switch Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-2">
                <button
                    type="button"
                    onClick={() => updateFilter('category', '')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        !category
                            ? 'bg-navy text-white border-navy'
                            : 'bg-white text-charcoal border-border hover:border-rose'
                    }`}
                >
                    All {gender ? (gender === 'men' ? "Men's" : "Women's") : 'Items'}
                </button>
                {categories
                    .filter((c) => !gender || c.gender === gender || c.gender === 'unisex')
                    .map((c) => (
                        <button
                            key={c._id}
                            type="button"
                            onClick={() => updateFilter('category', c.name)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                                category.toLowerCase() === c.name.toLowerCase()
                                    ? 'bg-rose text-white border-rose'
                                    : 'bg-white text-charcoal border-border hover:border-rose'
                            }`}
                        >
                            {c.name}
                        </button>
                    ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Desktop Filter Sidebar */}
                <aside className="hidden lg:block lg:col-span-3">
                    <div className="bg-white rounded-2xl border border-border p-5 sticky top-28">
                        <FilterSidebarContent />
                    </div>
                </aside>

                {/* Product Grid */}
                <div className="lg:col-span-9 space-y-6">
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <div key={n} className="aspect-[3/4] rounded-xl bg-softgray animate-pulse" />
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-border p-12 text-center space-y-3">
                            <p className="font-heading text-lg font-bold text-charcoal">
                                No matching products found
                            </p>
                            <p className="text-xs text-gray-500">
                                Try clearing some filters or searching with another keyword.
                            </p>
                            <button
                                onClick={clearAllFilters}
                                className="px-5 py-2.5 rounded-xl bg-rose text-white text-xs font-semibold"
                            >
                                Reset All Filters
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                                {products.map((p) => (
                                    <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />
                                ))}
                            </div>

                            {pagination.pages > 1 && (
                                <div className="flex items-center justify-center gap-2 pt-4">
                                    {Array.from({ length: pagination.pages }).map((_, idx) => {
                                        const pNum = idx + 1;
                                        return (
                                            <button
                                                key={pNum}
                                                onClick={() => updateFilter('page', String(pNum))}
                                                className={`w-9 h-9 rounded-lg text-xs font-bold border transition ${
                                                    pagination.page === pNum
                                                        ? 'bg-navy text-white border-navy'
                                                        : 'bg-white text-charcoal border-border hover:border-navy'
                                                }`}
                                            >
                                                {pNum}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFilterOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/50"
                        onClick={() => setMobileFilterOpen(false)}
                    />
                    <div className="relative w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto z-10">
                        <div className="flex items-center justify-between mb-4">
                            <span className="font-heading font-bold text-base">Filter Products</span>
                            <button onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <FilterSidebarContent />
                    </div>
                </div>
            )}

            {quickViewProduct && (
                <QuickViewModal
                    product={quickViewProduct}
                    onClose={() => setQuickViewProduct(null)}
                />
            )}
        </div>
    );
}
