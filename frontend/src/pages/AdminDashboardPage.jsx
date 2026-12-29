import React, { useEffect, useState } from 'react';
import {
    AlertTriangle,
    BarChart3,
    Box,
    CheckCircle2,
    Layers,
    Package,
    Plus,
    Settings,
    Tag,
    Trash2,
    Upload,
    Users
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR, optimizeCloudinaryUrl } from '../utils/format';

const ORDER_STATUSES = [
    'Placed',
    'Confirmed',
    'Processing',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
    'Return Requested',
    'Returned',
    'Refunded'
];

export default function AdminDashboardPage() {
    const { showToast } = useToast();
    const [tab, setTab] = useState('overview');

    const [dashboard, setDashboard] = useState(null);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [settings, setSettings] = useState(null);

    const [prodSearch, setProdSearch] = useState('');
    const [custSearch, setCustSearch] = useState('');
    const [uploading, setUploading] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [prodForm, setProdForm] = useState({
        name: '',
        brand: 'NV Couture',
        gender: 'unisex',
        categoryId: '',
        price: '',
        mrp: '',
        stock: '15',
        sizes: 'S, M, L, XL',
        colors: 'Navy, Ivory, Charcoal',
        description: '',
        images: [],
        imageUrlInput: '',
        isWinter: false,
        isNewArrival: true,
        isBestSeller: false,
        isTrending: false,
        isPremium: false,
        isFeatured: false
    });

    const [couponForm, setCouponForm] = useState({
        code: '',
        description: '',
        discountType: 'percent',
        discountValue: 10,
        minOrderValue: 0
    });

    const loadAllAdminData = async () => {
        try {
            const [dashRes, prodRes, catRes, ordRes, custRes, coupRes, invRes, setRes] =
                await Promise.all([
                    api.adminDashboard(),
                    api.adminGetProducts(),
                    api.adminGetCategories(),
                    api.adminGetOrders(),
                    api.adminGetCustomers(),
                    api.adminGetCoupons(),
                    api.adminGetInventory(),
                    api.adminGetSettings()
                ]);
            setDashboard(dashRes);
            setProducts(prodRes.products || []);
            const cats = catRes.categories || [];
            setCategories(cats);
            if (!prodForm.categoryId && cats[0]) {
                setProdForm((prev) => ({ ...prev, categoryId: cats[0]._id }));
            }
            setOrders(ordRes.orders || []);
            setCustomers(custRes.customers || []);
            setCoupons(coupRes.coupons || []);
            setInventory(invRes.logs || []);
            setSettings(setRes.settings || null);
        } catch (err) {
            showToast(err.message || 'Failed to load admin data', 'error');
        }
    };

    useEffect(() => {
        loadAllAdminData();
    }, []);

    const handleImageUpload = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;
        const formData = new FormData();
        Array.from(files).forEach((f) => formData.append('images', f));
        setUploading(true);
        try {
            const res = await api.adminUploadImages(formData);
            setProdForm((prev) => ({
                ...prev,
                images: [...prev.images, ...(res.images || [])]
            }));
            showToast(`Uploaded ${res.images?.length || 0} image(s) to Cloudinary`);
        } catch (err) {
            showToast(err.message || 'Cloudinary upload failed (check .env keys)', 'error');
        } finally {
            setUploading(false);
        }
    };

    const handleAddImageUrl = () => {
        const url = prodForm.imageUrlInput.trim();
        if (!url) return;
        setProdForm((prev) => ({
            ...prev,
            images: [...prev.images, { url, alt: prev.name || 'NV Product', label: 'Gallery View' }],
            imageUrlInput: ''
        }));
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        const payload = {
            name: prodForm.name,
            brand: prodForm.brand,
            gender: prodForm.gender,
            categoryId: prodForm.categoryId,
            price: Number(prodForm.price),
            mrp: Number(prodForm.mrp || Math.round(Number(prodForm.price) * 1.25)),
            stock: Number(prodForm.stock),
            sizes: prodForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
            colors: prodForm.colors.split(',').map((c) => c.trim()).filter(Boolean),
            description: prodForm.description,
            images: prodForm.images,
            isWinter: prodForm.isWinter,
            isNewArrival: prodForm.isNewArrival,
            isBestSeller: prodForm.isBestSeller,
            isTrending: prodForm.isTrending,
            isPremium: prodForm.isPremium,
            isFeatured: prodForm.isFeatured
        };

        try {
            if (editingId) {
                await api.adminUpdateProduct(editingId, payload);
                showToast('Product updated!');
            } else {
                await api.adminCreateProduct(payload);
                showToast('Product published to store!');
            }
            setEditingId(null);
            setProdForm((prev) => ({
                ...prev,
                name: '',
                price: '',
                mrp: '',
                stock: '15',
                description: '',
                images: []
            }));
            loadAllAdminData();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleEditProduct = (p) => {
        setEditingId(p._id);
        setProdForm({
            name: p.name,
            brand: p.brand || 'NV Couture',
            gender: p.gender || 'unisex',
            categoryId: p.category?._id || p.category || categories[0]?._id || '',
            price: String(p.price),
            mrp: String(p.mrp),
            stock: String(p.stock),
            sizes: (p.sizes || []).join(', '),
            colors: (p.colors || []).join(', '),
            description: p.description || '',
            images: p.images || [],
            imageUrlInput: '',
            isWinter: Boolean(p.isWinter),
            isNewArrival: Boolean(p.isNewArrival),
            isBestSeller: Boolean(p.isBestSeller),
            isTrending: Boolean(p.isTrending),
            isPremium: Boolean(p.isPremium),
            isFeatured: Boolean(p.isFeatured)
        });
        setTab('products');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteProduct = async (id) => {
        try {
            await api.adminDeleteProduct(id);
            setProducts((prev) => prev.filter((p) => p._id !== id));
            showToast('Product deleted');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleOrderStatusChange = async (orderId, status) => {
        try {
            const res = await api.adminUpdateOrderStatus(orderId, { status });
            setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
            showToast(`Order ${res.order.orderId} updated to ${status}`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleCollectCod = async (ord) => {
        try {
            const res = await api.adminUpdateOrderStatus(ord._id, {
                status: 'Delivered',
                codCollectedAmount: ord.totalAmount,
                note: `COD ₹${ord.totalAmount} collected on delivery`
            });
            setOrders((prev) => prev.map((o) => (o._id === ord._id ? res.order : o)));
            showToast(`COD payment marked collected for ${ord.orderId}`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleRefundOrder = async (ord) => {
        try {
            const res = await api.adminRefundOrder(ord._id, {
                amount: ord.totalAmount,
                reason: 'Admin processed refund'
            });
            setOrders((prev) => prev.map((o) => (o._id === ord._id ? res.order : o)));
            showToast(`Refund processed for ${ord.orderId}`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleCreateCoupon = async (e) => {
        e.preventDefault();
        try {
            const res = await api.adminCreateCoupon(couponForm);
            setCoupons((prev) => [res.coupon, ...prev]);
            setCouponForm({ code: '', description: '', discountType: 'percent', discountValue: 10, minOrderValue: 0 });
            showToast('Coupon created');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        try {
            const res = await api.adminUpdateSettings(settings);
            setSettings(res.settings);
            showToast('Store settings saved');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const navTabs = [
        { id: 'overview', label: 'Overview', icon: BarChart3 },
        { id: 'products', label: `Products (${products.length})`, icon: Box },
        { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
        { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
        { id: 'coupons', label: 'Coupons', icon: Tag },
        { id: 'inventory', label: 'Inventory Logs', icon: Layers },
        { id: 'settings', label: 'Store Settings', icon: Settings }
    ];

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
        p.categoryName.toLowerCase().includes(prodSearch.toLowerCase())
    );

    const filteredCustomers = customers.filter((c) =>
        c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
        c.email.toLowerCase().includes(custSearch.toLowerCase())
    );

    const kpis = dashboard?.kpis || {};
    const maxRev = Math.max(1, ...(dashboard?.monthlyRevenue || []).map((m) => m.revenue));

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
            <div className="bg-navy text-white rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                        NV Fashion Admin Suite
                    </p>
                    <h1 className="font-heading text-xl sm:text-2xl font-bold mt-0.5">
                        Store Management &amp; Analytics
                    </h1>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {navTabs.map((t) => {
                        const Icon = t.icon;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setTab(t.id)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                                    tab === t.id
                                        ? 'bg-rose text-white'
                                        : 'bg-white/10 text-gray-200 hover:bg-white/20'
                                }`}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                {t.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 1. OVERVIEW TAB */}
            {tab === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-border">
                            <p className="text-xs text-gray-500 font-medium">Total Revenue</p>
                            <p className="font-heading text-2xl font-bold text-navy mt-1">
                                {formatINR(kpis.totalRevenue || 0)}
                            </p>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-border">
                            <p className="text-xs text-gray-500 font-medium">Total Orders</p>
                            <p className="font-heading text-2xl font-bold text-rose mt-1">
                                {kpis.totalOrders || 0}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                {kpis.pendingOrders || 0} pending &bull; {kpis.deliveredOrders || 0} delivered
                            </p>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-border">
                            <p className="text-xs text-gray-500 font-medium">Customers</p>
                            <p className="font-heading text-2xl font-bold text-charcoal mt-1">
                                {kpis.totalCustomers || 0}
                            </p>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-border">
                            <p className="text-xs text-gray-500 font-medium">Catalog Products</p>
                            <p className="font-heading text-2xl font-bold text-gold mt-1">
                                {kpis.totalProducts || 0}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Monthly Revenue Chart */}
                        <div className="lg:col-span-7 bg-white rounded-2xl border border-border p-5 space-y-4">
                            <h2 className="font-heading font-bold text-base text-charcoal">
                                Monthly Revenue Overview
                            </h2>
                            {(dashboard?.monthlyRevenue || []).length === 0 ? (
                                <p className="text-xs text-gray-500 py-8 text-center">
                                    Revenue chart will populate as orders are placed.
                                </p>
                            ) : (
                                <div className="flex items-end gap-3 h-44 pt-4">
                                    {dashboard.monthlyRevenue.map((m, idx) => (
                                        <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                                            <span className="text-[10px] font-bold text-navy">
                                                {formatINR(m.revenue)}
                                            </span>
                                            <div
                                                className="w-full max-w-[42px] rounded-t-lg bg-rose transition-all"
                                                style={{ height: `${Math.max(12, Math.round((m.revenue / maxRev) * 100))}%` }}
                                            />
                                            <span className="text-[10px] text-gray-500">
                                                {m._id.month}/{String(m._id.year).slice(-2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Low Stock Alerts */}
                        <div className="lg:col-span-5 bg-white rounded-2xl border border-border p-5 space-y-3">
                            <h2 className="font-heading font-bold text-base text-charcoal flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-gold" /> Low Stock Alerts (&le; 5)
                            </h2>
                            {(dashboard?.lowStockProducts || []).length === 0 ? (
                                <p className="text-xs text-success flex items-center gap-1.5 py-6">
                                    <CheckCircle2 className="w-4 h-4" /> All active products have healthy stock!
                                </p>
                            ) : (
                                <div className="divide-y divide-border text-xs">
                                    {dashboard.lowStockProducts.map((p) => (
                                        <div key={p._id} className="py-2 flex items-center justify-between gap-2">
                                            <span className="font-medium truncate">{p.name}</span>
                                            <span className="px-2 py-0.5 rounded bg-red-50 text-danger font-bold shrink-0">
                                                {p.stock} left
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* 2. PRODUCTS TAB */}
            {tab === 'products' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 bg-white rounded-2xl border border-border p-5 space-y-4 h-fit">
                        <div className="flex items-center justify-between">
                            <h2 className="font-heading font-bold text-base text-charcoal">
                                {editingId ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="text-xs text-rose font-semibold"
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
                            <input
                                required
                                placeholder="Product Name *"
                                value={prodForm.name}
                                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl border border-border bg-ivory"
                            />
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    required
                                    placeholder="Brand (e.g. NV Couture)"
                                    value={prodForm.brand}
                                    onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <select
                                    value={prodForm.gender}
                                    onChange={(e) => setProdForm({ ...prodForm, gender: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                >
                                    <option value="men">Men&apos;s Collection</option>
                                    <option value="women">Women&apos;s Collection</option>
                                    <option value="unisex">Unisex</option>
                                </select>
                            </div>
                            <select
                                required
                                value={prodForm.categoryId}
                                onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl border border-border bg-ivory"
                            >
                                {categories.map((c) => (
                                    <option key={c._id} value={c._id}>
                                        {c.name} ({c.gender})
                                    </option>
                                ))}
                            </select>

                            <div className="grid grid-cols-3 gap-2">
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    placeholder="Price ₹ *"
                                    value={prodForm.price}
                                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="MRP ₹"
                                    value={prodForm.mrp}
                                    onChange={(e) => setProdForm({ ...prodForm, mrp: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    placeholder="Stock *"
                                    value={prodForm.stock}
                                    onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    placeholder="Sizes (S, M, L, XL)"
                                    value={prodForm.sizes}
                                    onChange={(e) => setProdForm({ ...prodForm, sizes: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <input
                                    placeholder="Colors (Navy, Ivory)"
                                    value={prodForm.colors}
                                    onChange={(e) => setProdForm({ ...prodForm, colors: e.target.value })}
                                    className="px-3 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                            </div>

                            <textarea
                                required
                                rows={2}
                                placeholder="Product description *"
                                value={prodForm.description}
                                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl border border-border bg-ivory"
                            />

                            {/* Collection Flags */}
                            <div className="grid grid-cols-3 gap-2 bg-ivory p-3 rounded-xl border border-border">
                                {[
                                    ['isWinter', 'Winter Edit'],
                                    ['isNewArrival', 'New Arrival'],
                                    ['isBestSeller', 'Best Seller'],
                                    ['isTrending', 'Trending'],
                                    ['isPremium', 'Premium'],
                                    ['isFeatured', 'Featured']
                                ].map(([key, label]) => (
                                    <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={prodForm[key]}
                                            onChange={(e) => setProdForm({ ...prodForm, [key]: e.target.checked })}
                                            className="accent-rose"
                                        />
                                        <span>{label}</span>
                                    </label>
                                ))}
                            </div>

                            {/* Multi-Image Upload (Cloudinary + URL) */}
                            <div className="space-y-2 bg-ivory p-3 rounded-xl border border-border">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold">Product Images ({prodForm.images.length})</span>
                                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy text-white cursor-pointer">
                                        <Upload className="w-3.5 h-3.5" />
                                        {uploading ? 'Uploading...' : 'Upload Files'}
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                <div className="flex gap-1.5">
                                    <input
                                        type="url"
                                        placeholder="Or paste image URL..."
                                        value={prodForm.imageUrlInput}
                                        onChange={(e) => setProdForm({ ...prodForm, imageUrlInput: e.target.value })}
                                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-border bg-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddImageUrl}
                                        className="px-3 py-1.5 rounded-lg bg-gold text-white font-semibold"
                                    >
                                        Add
                                    </button>
                                </div>
                                {prodForm.images.length > 0 && (
                                    <div className="flex gap-2 overflow-x-auto pt-1">
                                        {prodForm.images.map((img, i) => (
                                            <div key={i} className="relative w-14 h-16 shrink-0 rounded overflow-hidden border border-border">
                                                <img src={optimizeCloudinaryUrl(img.url, 150)} alt="" className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setProdForm((prev) => ({
                                                            ...prev,
                                                            images: prev.images.filter((_, idx) => idx !== i)
                                                        }))
                                                    }
                                                    className="absolute top-0 right-0 bg-danger text-white text-[10px] px-1"
                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 rounded-xl bg-rose hover:bg-rose-dark text-white font-semibold flex items-center justify-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                {editingId ? 'Update Product' : 'Publish Product'}
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-7 bg-white rounded-2xl border border-border overflow-hidden">
                        <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-heading font-bold text-base">Live Catalog</h2>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={prodSearch}
                                onChange={(e) => setProdSearch(e.target.value)}
                                className="px-3 py-1.5 rounded-lg border border-border bg-ivory text-xs"
                            />
                        </div>
                        <div className="overflow-x-auto max-h-[680px]">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead className="bg-ivory border-b border-border text-[10px] uppercase text-gray-500 sticky top-0">
                                    <tr>
                                        <th className="py-3 px-4">Product</th>
                                        <th className="py-3 px-4">Price</th>
                                        <th className="py-3 px-4">Stock</th>
                                        <th className="py-3 px-4">Tags</th>
                                        <th className="py-3 px-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredProducts.map((p) => (
                                        <tr key={p._id}>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <img
                                                        src={optimizeCloudinaryUrl(p.images?.[0]?.url, 100)}
                                                        alt=""
                                                        className="w-9 h-11 rounded object-cover bg-softgray shrink-0"
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-charcoal line-clamp-1">{p.name}</p>
                                                        <p className="text-[11px] text-gray-500">{p.categoryName}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 font-bold text-navy">{formatINR(p.price)}</td>
                                            <td className="py-3 px-4">{p.stock}</td>
                                            <td className="py-3 px-4 space-x-1">
                                                {p.isWinter && <span className="px-1.5 py-0.5 rounded bg-winter-cream text-winter-forest text-[10px] font-semibold">Winter</span>}
                                                {p.isBestSeller && <span className="px-1.5 py-0.5 rounded bg-gold-light text-gold text-[10px] font-semibold">Best</span>}
                                            </td>
                                            <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                                                <button onClick={() => handleEditProduct(p)} className="text-navy font-semibold hover:underline">
                                                    Edit
                                                </button>
                                                <button onClick={() => handleDeleteProduct(p._id)} className="text-danger font-semibold hover:underline">
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. ORDERS TAB */}
            {tab === 'orders' && (
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-heading font-bold text-base">Order &amp; Payment Management</h2>
                        <button
                            type="button"
                            onClick={() => {
                                const header = 'OrderID,Customer,City,PaymentMethod,PaymentStatus,OrderStatus,TotalINR,Date\n';
                                const rows = orders
                                    .map((o) =>
                                        [
                                            o.orderId,
                                            `"${o.shippingAddress?.fullName || ''}"`,
                                            `"${o.shippingAddress?.city || ''}"`,
                                            o.paymentMethod,
                                            o.paymentStatus,
                                            o.orderStatus,
                                            o.totalAmount,
                                            formatDate(o.createdAt)
                                        ].join(',')
                                    )
                                    .join('\n');
                                const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'nv-fashion-orders-report.csv';
                                a.click();
                                URL.revokeObjectURL(url);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:opacity-90"
                        >
                            Export CSV / Excel
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-ivory border-b border-border text-[10px] uppercase text-gray-500">
                                <tr>
                                    <th className="py-3 px-4">Order &amp; Dates</th>
                                    <th className="py-3 px-4">Customer &amp; Delivery Address</th>
                                    <th className="py-3 px-4">Ordered Items</th>
                                    <th className="py-3 px-4">Payment</th>
                                    <th className="py-3 px-4">Total</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {orders.map((ord) => (
                                    <tr key={ord._id}>
                                        <td className="py-3 px-4 font-mono font-bold text-navy align-top">
                                            {ord.orderId}
                                            <br />
                                            <span className="font-sans font-normal text-gray-400">
                                                Ordered: {formatDate(ord.createdAt)}
                                            </span>
                                            {ord.estimatedDelivery && (
                                                <>
                                                    <br />
                                                    <span className="font-sans font-semibold text-rose text-[11px]">
                                                        Deliver by: {formatDate(ord.estimatedDelivery)}
                                                    </span>
                                                </>
                                            )}
                                            <br />
                                            <span className="font-sans text-[10px] uppercase text-gray-500">
                                                {ord.shippingMethod || 'standard'} shipping
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 align-top max-w-[230px]">
                                            <strong>{ord.shippingAddress?.fullName}</strong>
                                            <br />
                                            <span className="text-navy font-medium">{ord.shippingAddress?.phone}</span>
                                            <br />
                                            <span className="text-gray-500">
                                                {ord.shippingAddress?.street}, {ord.shippingAddress?.city},{' '}
                                                {ord.shippingAddress?.state} - {ord.shippingAddress?.pincode}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 align-top max-w-[220px]">
                                            {(ord.items || []).map((it, idx) => (
                                                <div key={idx} className="text-[11px] text-charcoal">
                                                    &bull; {it.name} ({it.size} &times; {it.qty})
                                                </div>
                                            ))}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className="font-semibold">{ord.paymentMethod}</span>
                                            <br />
                                            <span className={`uppercase text-[10px] font-bold ${ord.paymentStatus === 'paid' ? 'text-success' : 'text-gold'}`}>
                                                {ord.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 font-bold">{formatINR(ord.totalAmount)}</td>
                                        <td className="py-3 px-4">
                                            <select
                                                value={ord.orderStatus}
                                                onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                                                className="px-2 py-1 rounded-lg border border-border bg-ivory font-semibold"
                                            >
                                                {ORDER_STATUSES.map((st) => (
                                                    <option key={st} value={st}>{st}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                                            {ord.paymentMethod === 'COD' && ord.paymentStatus !== 'paid' && ord.orderStatus !== 'Cancelled' && (
                                                <button
                                                    onClick={() => handleCollectCod(ord)}
                                                    className="px-2.5 py-1 rounded-lg bg-success text-white font-semibold"
                                                >
                                                    Mark COD Paid
                                                </button>
                                            )}
                                            {ord.paymentStatus === 'paid' && ord.orderStatus !== 'Refunded' && (
                                                <button
                                                    onClick={() => handleRefundOrder(ord)}
                                                    className="px-2.5 py-1 rounded-lg border border-danger text-danger font-semibold"
                                                >
                                                    Refund
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 4. CUSTOMERS TAB */}
            {tab === 'customers' && (
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="p-4 border-b border-border flex justify-between items-center">
                        <h2 className="font-heading font-bold text-base">Customer Directory</h2>
                        <input
                            type="text"
                            placeholder="Search name or email..."
                            value={custSearch}
                            onChange={(e) => setCustSearch(e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-border bg-ivory text-xs"
                        />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-ivory border-b border-border text-[10px] uppercase text-gray-500">
                                <tr>
                                    <th className="py-3 px-4">Name</th>
                                    <th className="py-3 px-4">Email &amp; Phone</th>
                                    <th className="py-3 px-4">Tier</th>
                                    <th className="py-3 px-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredCustomers.map((c) => (
                                    <tr key={c._id}>
                                        <td className="py-3 px-4 font-semibold">{c.name}</td>
                                        <td className="py-3 px-4">{c.email}<br /><span className="text-gray-500">{c.phone}</span></td>
                                        <td className="py-3 px-4">{c.tier}</td>
                                        <td className="py-3 px-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.isActive ? 'bg-success/10 text-success' : 'bg-red-50 text-danger'}`}>
                                                {c.isActive ? 'Active' : 'Suspended'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 5. COUPONS TAB */}
            {tab === 'coupons' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <form onSubmit={handleCreateCoupon} className="md:col-span-5 bg-white rounded-2xl border border-border p-5 space-y-3 text-xs h-fit">
                        <h2 className="font-heading font-bold text-base">Create Coupon</h2>
                        <input required placeholder="Code (e.g. FESTIVE25)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        <input placeholder="Description" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        <div className="grid grid-cols-2 gap-2">
                            <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-ivory">
                                <option value="percent">Percent (%)</option>
                                <option value="flat">Flat (₹)</option>
                            </select>
                            <input type="number" required min="1" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-border bg-ivory" />
                        </div>
                        <input type="number" min="0" placeholder="Min Order Value ₹" value={couponForm.minOrderValue} onChange={(e) => setCouponForm({ ...couponForm, minOrderValue: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        <button type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white font-semibold">Add Coupon</button>
                    </form>

                    <div className="md:col-span-7 bg-white rounded-2xl border border-border p-5 space-y-3">
                        <h2 className="font-heading font-bold text-base">Active Coupons</h2>
                        <div className="divide-y divide-border text-xs">
                            {coupons.map((cp) => (
                                <div key={cp._id} className="py-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-mono font-bold text-navy">{cp.code}</p>
                                        <p className="text-gray-500">{cp.description} &bull; Used {cp.usedCount}x</p>
                                    </div>
                                    <button onClick={() => api.adminDeleteCoupon(cp._id).then(() => setCoupons((prev) => prev.filter((x) => x._id !== cp._id)))} className="text-danger">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* 6. INVENTORY LOGS TAB */}
            {tab === 'inventory' && (
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="p-4 border-b border-border">
                        <h2 className="font-heading font-bold text-base">Inventory Audit Trail</h2>
                    </div>
                    <div className="overflow-x-auto max-h-[550px]">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-ivory border-b border-border text-[10px] uppercase text-gray-500">
                                <tr>
                                    <th className="py-3 px-4">Product</th>
                                    <th className="py-3 px-4">Action</th>
                                    <th className="py-3 px-4">Change</th>
                                    <th className="py-3 px-4">Stock</th>
                                    <th className="py-3 px-4">Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {inventory.map((log) => (
                                    <tr key={log._id}>
                                        <td className="py-2.5 px-4 font-medium">{log.product?.name || 'Deleted'}</td>
                                        <td className="py-2.5 px-4 uppercase text-[10px] font-semibold">{log.action}</td>
                                        <td className={`py-2.5 px-4 font-bold ${log.delta >= 0 ? 'text-success' : 'text-danger'}`}>
                                            {log.delta >= 0 ? `+${log.delta}` : log.delta}
                                        </td>
                                        <td className="py-2.5 px-4">{log.previousStock} &rarr; {log.newStock}</td>
                                        <td className="py-2.5 px-4 text-gray-500">{log.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 7. STORE SETTINGS TAB */}
            {tab === 'settings' && settings && (
                <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-border p-6 max-w-2xl space-y-4 text-xs">
                    <h2 className="font-heading font-bold text-base">Store &amp; COD Configuration</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block font-semibold mb-1">Store Name</label>
                            <input value={settings.storeName || ''} onChange={(e) => setSettings({ ...settings, storeName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Support Email</label>
                            <input value={settings.supportEmail || ''} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Free Shipping Threshold (₹)</label>
                            <input type="number" value={settings.freeShippingThreshold ?? 1999} onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        </div>
                        <div>
                            <label className="block font-semibold mb-1">Max COD Order Amount (₹)</label>
                            <input type="number" value={settings.codMaxOrderAmount ?? 15000} onChange={(e) => setSettings({ ...settings, codMaxOrderAmount: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-border bg-ivory" />
                        </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={Boolean(settings.codEnabled)} onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })} className="accent-rose" />
                        <span className="font-semibold">Enable Cash on Delivery (COD)</span>
                    </label>
                    <button type="submit" className="px-6 py-2.5 rounded-xl bg-navy text-white font-semibold">
                        Save Store Settings
                    </button>
                </form>
            )}
        </div>
    );
}
