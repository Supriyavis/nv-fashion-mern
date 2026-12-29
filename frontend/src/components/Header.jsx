import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Bell,
    ChevronDown,
    ChevronRight,
    GitCompare,
    Heart,
    Menu,
    Search,
    ShieldCheck,
    ShoppingBag,
    Snowflake,
    User,
    X
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatDate, formatINR, optimizeCloudinaryUrl } from '../utils/format';

const MEN_SUBCATEGORIES = [
    'Casual Shirts',
    'Formal Shirts',
    'T-Shirts',
    'Jeans',
    'Formal Pants',
    'Casual Pants',
    'Trousers',
    'Kurtas',
    'Hoodies',
    'Sweatshirts',
    'Sweaters',
    'Jackets'
];

const WOMEN_SUBCATEGORIES = [
    'Tops',
    'T-Shirts',
    'Jeans',
    'Dresses',
    'Kurtis',
    'Kurta Pajama',
    'Sarees',
    'Trousers',
    'Co-ord Sets',
    'Cardigans',
    'Sweaters',
    'Winter Jackets'
];

export default function Header() {
    const navigate = useNavigate();
    const { user, isAuthenticated, isAdmin } = useAuth();
    const { summary, wishlist, compareList, storeConfig } = useCart();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
    const [showSuggest, setShowSuggest] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null); // 'men' | 'women' | 'notif' | null

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const searchRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        if (!isAuthenticated) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }
        api.getNotifications()
            .then((res) => {
                setNotifications(res.notifications || []);
                setUnreadCount(res.unreadCount || 0);
            })
            .catch(() => {});
    }, [isAuthenticated]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowSuggest(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target) && openDropdown === 'notif') {
                setOpenDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [openDropdown]);

    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed.length < 2) {
            setSuggestions({ products: [], categories: [] });
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await api.searchSuggestions(trimmed);
                setSuggestions({
                    products: res.products || [],
                    categories: res.categories || []
                });
                setShowSuggest(true);
            } catch {
                // ignore
            }
        }, 250);
        return () => clearTimeout(timer);
    }, [query]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setShowSuggest(false);
        setMobileSearchOpen(false);
        navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    };

    const handleMarkAllRead = async () => {
        await api.markAllNotificationsRead().catch(() => {});
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
    };

    const mobileLinks = [
        { label: 'Home', to: '/' },
        { label: "Men's Fashion", to: '/shop?gender=men' },
        { label: "Women's Fashion", to: '/shop?gender=women' },
        { label: 'Winter Collection', to: '/winter-collection', isWinter: true },
        { label: 'New Arrivals', to: '/shop?newArrival=true' },
        { label: 'Trending Now', to: '/shop?trending=true' },
        { label: 'Best Sellers', to: '/shop?bestseller=true' },
        { label: 'Casual Wear', to: '/shop?category=Casual+Shirts' },
        { label: 'Formal Wear', to: '/shop?category=Formal+Shirts' },
        { label: 'Premium Collection', to: '/shop?premium=true' },
        { label: 'Sale & Offers', to: '/shop?sort=discount' },
        { label: 'About Us', to: '/about' },
        { label: 'Contact Us', to: '/contact' }
    ];

    return (
        <header className="sticky top-0 z-40 shadow-sm">
            {/* 1. Announcement Bar */}
            <div className="bg-rose text-white text-[11px] sm:text-xs py-1.5 px-3 text-center font-medium tracking-wide">
                Free Express Delivery above {formatINR(storeConfig.freeShippingThreshold || 1999)} &bull; Use{' '}
                <span className="font-bold underline">NV10</span> (10% Off) or{' '}
                <span className="font-bold underline">WINTER20</span> (20% Off Winter Wear)
            </div>

            {/* 2. Main Navy Header */}
            <div className="bg-navy text-white border-b border-white/10">
                <div className="w-full px-3 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
                    {/* Left: Mobile Hamburger + Brand Logo */}
                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition"
                            aria-label="Open navigation menu"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <Link to="/" className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-rose flex items-center justify-center font-heading font-bold text-base tracking-tight text-white shadow-sm">
                                NV
                            </div>
                            <div className="leading-tight">
                                <span className="font-heading font-bold text-base sm:text-lg tracking-tight block">
                                    NV FASHION
                                </span>
                                <span className="hidden sm:block text-[10px] text-gold uppercase tracking-widest">
                                    Premium Apparel
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* 3. Desktop Search Bar with Live Suggestions */}
                    <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onFocus={() => {
                                    if (suggestions.products.length || suggestions.categories.length) {
                                        setShowSuggest(true);
                                    }
                                }}
                                placeholder="Search shirts, sarees, winter jackets, hoodies, brands..."
                                className="w-full h-10 pl-4 pr-11 rounded-lg bg-white text-charcoal text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gold"
                            />
                            <button
                                type="submit"
                                aria-label="Search"
                                className="absolute right-0 top-0 h-10 px-3.5 text-navy hover:text-rose transition"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                        </form>

                        {showSuggest && (suggestions.products.length > 0 || suggestions.categories.length > 0) && (
                            <div className="absolute left-0 right-0 top-11 bg-white text-charcoal rounded-xl shadow-xl border border-border overflow-hidden z-50">
                                {suggestions.categories.length > 0 && (
                                    <div className="p-2 border-b border-border bg-ivory">
                                        <p className="text-[10px] font-semibold uppercase text-gray-500 px-2 pb-1">
                                            Categories
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                                            {suggestions.categories.map((cat) => (
                                                <button
                                                    key={cat._id}
                                                    type="button"
                                                    onClick={() => {
                                                        setShowSuggest(false);
                                                        navigate(`/shop?category=${encodeURIComponent(cat.name)}`);
                                                    }}
                                                    className="px-2.5 py-1 rounded-full bg-white border border-border text-xs font-medium hover:border-rose hover:text-rose"
                                                >
                                                    {cat.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div className="divide-y divide-border max-h-72 overflow-y-auto">
                                    {suggestions.products.map((p) => (
                                        <button
                                            key={p._id}
                                            type="button"
                                            onClick={() => {
                                                setShowSuggest(false);
                                                navigate(`/product/${p.slug || p._id}`);
                                            }}
                                            className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-ivory text-left transition"
                                        >
                                            <img
                                                src={optimizeCloudinaryUrl(p.images?.[0]?.url, 120)}
                                                alt={p.name}
                                                className="w-10 h-12 object-cover rounded bg-softgray shrink-0"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-semibold text-charcoal truncate">{p.name}</p>
                                                <p className="text-[11px] text-gray-500">
                                                    {p.brand} &bull; {p.categoryName}
                                                </p>
                                            </div>
                                            <span className="text-xs font-bold text-navy shrink-0">
                                                {formatINR(p.price)}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition"
                            aria-label="Toggle search"
                        >
                            <Search className="w-5 h-5" />
                        </button>

                        {compareList.length > 0 && (
                            <Link
                                to="/compare"
                                className="relative p-2 rounded-lg hover:bg-white/10 transition"
                                aria-label="Compare Products"
                            >
                                <GitCompare className="w-5 h-5 text-gold" />
                                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-gold text-white text-[10px] font-bold flex items-center justify-center">
                                    {compareList.length}
                                </span>
                            </Link>
                        )}

                        {isAuthenticated && (
                            <div ref={notifRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setOpenDropdown(openDropdown === 'notif' ? null : 'notif')}
                                    className="relative p-2 rounded-lg hover:bg-white/10 transition"
                                    aria-label="Notifications"
                                >
                                    <Bell className="w-5 h-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose text-white text-[10px] font-bold flex items-center justify-center">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                                {openDropdown === 'notif' && (
                                    <div className="absolute right-0 mt-2 w-80 bg-white text-charcoal rounded-xl shadow-xl border border-border overflow-hidden z-50">
                                        <div className="px-4 py-2.5 bg-ivory border-b border-border flex items-center justify-between">
                                            <span className="text-xs font-bold">Notifications</span>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={handleMarkAllRead}
                                                    className="text-[11px] text-rose font-semibold hover:underline"
                                                >
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>
                                        <div className="max-h-72 overflow-y-auto divide-y divide-border">
                                            {notifications.length === 0 ? (
                                                <p className="p-4 text-xs text-gray-500 text-center">No notifications yet</p>
                                            ) : (
                                                notifications.map((n) => (
                                                    <button
                                                        key={n._id}
                                                        type="button"
                                                        onClick={() => {
                                                            setOpenDropdown(null);
                                                            navigate(n.link || '/account?tab=orders');
                                                        }}
                                                        className={`w-full text-left px-4 py-3 hover:bg-ivory text-xs space-y-0.5 ${
                                                            !n.isRead ? 'bg-rose-light/40' : ''
                                                        }`}
                                                    >
                                                        <p className="font-semibold text-charcoal">{n.title}</p>
                                                        <p className="text-gray-600 line-clamp-2">{n.message}</p>
                                                        <p className="text-[10px] text-gray-400">{formatDate(n.createdAt)}</p>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold text-white text-xs font-semibold hover:opacity-90 transition"
                            >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Admin
                            </Link>
                        )}

                        <Link
                            to={isAuthenticated ? '/account' : '/login'}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs sm:text-sm font-medium transition"
                        >
                            <User className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span className="hidden sm:inline max-w-[100px] truncate">
                                {isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
                            </span>
                        </Link>

                        <Link
                            to="/account?tab=wishlist"
                            className="relative p-2 rounded-lg hover:bg-white/10 transition"
                            aria-label="Wishlist"
                        >
                            <Heart className="w-5 h-5" />
                            {wishlist.length > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose text-white text-[10px] font-bold flex items-center justify-center">
                                    {wishlist.length}
                                </span>
                            )}
                        </Link>

                        <Link
                            to="/cart"
                            className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition"
                            aria-label="Shopping Bag"
                        >
                            <ShoppingBag className="w-5 h-5" />
                            <span className="hidden sm:inline text-sm font-medium">Bag</span>
                            {summary.itemCount > 0 && (
                                <span className="absolute -top-0.5 right-0 sm:static min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-white text-[10px] font-bold flex items-center justify-center">
                                    {summary.itemCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>

                {/* Expandable Mobile Search Bar */}
                {mobileSearchOpen && (
                    <div className="md:hidden px-3 pb-3">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search shirts, sarees, winter wear..."
                                className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-white text-charcoal text-sm focus:outline-none"
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="absolute right-0 top-0 h-10 px-3 text-navy"
                                aria-label="Submit search"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                )}

                {/* Desktop Multi-Level Category Sub-Nav */}
                <nav className="hidden lg:block bg-navy/95 border-t border-white/10">
                    <div className="w-full px-6 lg:px-10 h-11 flex items-center justify-between text-xs font-medium">
                        <div className="flex items-center gap-4 xl:gap-5">
                            <Link to="/" className="text-gray-200 hover:text-gold transition">Home</Link>

                            {/* Men's Dropdown */}
                            <div
                                className="relative"
                                onMouseEnter={() => setOpenDropdown('men')}
                                onMouseLeave={() => setOpenDropdown(null)}
                            >
                                <Link
                                    to="/shop?gender=men"
                                    className="inline-flex items-center gap-1 py-2 text-gray-200 hover:text-gold transition"
                                >
                                    Men&apos;s Fashion <ChevronDown className="w-3.5 h-3.5" />
                                </Link>
                                {openDropdown === 'men' && (
                                    <div className="absolute left-0 top-full w-56 bg-white text-charcoal rounded-xl shadow-xl border border-border py-2 z-50">
                                        <Link
                                            to="/shop?gender=men"
                                            onClick={() => setOpenDropdown(null)}
                                            className="block px-4 py-1.5 text-xs font-bold text-navy hover:bg-ivory"
                                        >
                                            All Men&apos;s Cloth
                                        </Link>
                                        <Link
                                            to="/shop?gender=men&trending=true"
                                            onClick={() => setOpenDropdown(null)}
                                            className="block px-4 py-1.5 text-xs font-semibold text-rose hover:bg-ivory border-b border-border mb-1"
                                        >
                                            Men&apos;s Trending Cloth
                                        </Link>
                                        {MEN_SUBCATEGORIES.map((sub) => (
                                            <Link
                                                key={sub}
                                                to={`/shop?gender=men&category=${encodeURIComponent(sub)}`}
                                                onClick={() => setOpenDropdown(null)}
                                                className="block px-4 py-1.5 text-xs hover:bg-ivory hover:text-rose"
                                            >
                                                {sub}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Women's Dropdown */}
                            <div
                                className="relative"
                                onMouseEnter={() => setOpenDropdown('women')}
                                onMouseLeave={() => setOpenDropdown(null)}
                            >
                                <Link
                                    to="/shop?gender=women"
                                    className="inline-flex items-center gap-1 py-2 text-gray-200 hover:text-gold transition"
                                >
                                    Women&apos;s Fashion <ChevronDown className="w-3.5 h-3.5" />
                                </Link>
                                {openDropdown === 'women' && (
                                    <div className="absolute left-0 top-full w-56 bg-white text-charcoal rounded-xl shadow-xl border border-border py-2 z-50">
                                        <Link
                                            to="/shop?gender=women"
                                            onClick={() => setOpenDropdown(null)}
                                            className="block px-4 py-1.5 text-xs font-bold text-navy hover:bg-ivory"
                                        >
                                            All Women&apos;s Cloth
                                        </Link>
                                        <Link
                                            to="/shop?gender=women&trending=true"
                                            onClick={() => setOpenDropdown(null)}
                                            className="block px-4 py-1.5 text-xs font-semibold text-rose hover:bg-ivory border-b border-border mb-1"
                                        >
                                            Women&apos;s Trending Cloth
                                        </Link>
                                        {WOMEN_SUBCATEGORIES.map((sub) => (
                                            <Link
                                                key={sub}
                                                to={`/shop?gender=women&category=${encodeURIComponent(sub)}`}
                                                onClick={() => setOpenDropdown(null)}
                                                className="block px-4 py-1.5 text-xs hover:bg-ivory hover:text-rose"
                                            >
                                                {sub}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Link
                                to="/winter-collection"
                                className="inline-flex items-center gap-1 text-winter-beige font-semibold hover:text-white transition"
                            >
                                <Snowflake className="w-3.5 h-3.5" /> Winter Collection
                            </Link>
                            <Link to="/shop?newArrival=true" className="text-gray-200 hover:text-gold transition">New Arrivals</Link>
                            <Link to="/shop?trending=true" className="text-gray-200 hover:text-gold transition">Trending Now</Link>
                            <Link to="/shop?bestseller=true" className="text-gray-200 hover:text-gold transition">Best Sellers</Link>
                            <Link to="/shop?category=Casual+Shirts" className="hidden xl:inline text-gray-200 hover:text-gold transition">Casual Wear</Link>
                            <Link to="/shop?category=Formal+Shirts" className="hidden xl:inline text-gray-200 hover:text-gold transition">Formal Wear</Link>
                            <Link to="/shop?premium=true" className="text-gray-200 hover:text-gold transition">Premium</Link>
                            <Link to="/shop?sort=discount" className="text-rose-light hover:text-white font-semibold transition">Sale &amp; Offers</Link>
                        </div>

                        <div className="flex items-center gap-4 text-gray-300">
                            <Link to="/about" className="hover:text-white transition">About Us</Link>
                            <Link to="/contact" className="hover:text-white transition">Contact Us</Link>
                        </div>
                    </div>
                </nav>
            </div>

            {/* Mobile Slide-Out Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/50"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
                        <div className="bg-navy text-white p-4 flex items-center justify-between">
                            <div>
                                <p className="font-heading font-bold text-base">NV FASHION</p>
                                <p className="text-xs text-gray-300">
                                    {isAuthenticated ? `Hi, ${user.name}` : 'Welcome, Guest'}
                                </p>
                            </div>
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                className="p-1.5 rounded-lg hover:bg-white/10"
                                aria-label="Close menu"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-3 space-y-1 flex-1">
                            {mobileLinks.map((link) => (
                                <Link
                                    key={link.to + link.label}
                                    to={link.to}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                                        link.isWinter
                                            ? 'bg-winter-cream text-winter-forest font-semibold'
                                            : 'text-charcoal hover:bg-ivory'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        {link.isWinter && <Snowflake className="w-4 h-4 text-winter-forest" />}
                                        {link.label}
                                    </span>
                                    <ChevronRight className="w-4 h-4 text-gray-400" />
                                </Link>
                            ))}

                            <div className="border-t border-border my-2 pt-2 space-y-1">
                                <Link
                                    to={isAuthenticated ? '/account' : '/login'}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-navy hover:bg-ivory"
                                >
                                    <span>{isAuthenticated ? 'My Account & Orders' : 'Sign In / Register'}</span>
                                    <ChevronRight className="w-4 h-4 text-gray-400" />
                                </Link>
                                {isAdmin && (
                                    <Link
                                        to="/admin"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-rose hover:bg-rose-light"
                                    >
                                        <span>Admin Dashboard</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
