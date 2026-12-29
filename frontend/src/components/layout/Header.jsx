import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    ChevronDown,
    Heart,
    LogOut,
    Menu,
    Search,
    ShoppingBag,
    ShoppingCart,
    User,
    X
} from 'lucide-react';
import { productService } from '../../services/productService';
import { logoutUser } from '../../store/slices/authSlice';
import {
    openAuthModal,
    setCartDrawerOpen,
    setWishlistDrawerOpen,
    showToast
} from '../../store/slices/uiSlice';
import { formatINR, PRODUCT_CATEGORIES } from '../../utils/format';

export default function Header() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const user = useSelector((s) => s.auth.user);
    const cartItems = useSelector((s) => s.cart.items);
    const wishlistItems = useSelector((s) => s.wishlist.items);

    const [searchText, setSearchText] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const searchWrapRef = useRef(null);
    const accountWrapRef = useRef(null);

    const cartCount = cartItems.reduce((sum, i) => sum + Number(i.qty || 1), 0);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
            if (accountWrapRef.current && !accountWrapRef.current.contains(e.target)) {
                setAccountOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    useEffect(() => {
        const q = searchText.trim();
        if (q.length < 2) {
            setSuggestions([]);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await productService.getSuggestions(q);
                setSuggestions(res.suggestions || []);
                setShowSuggestions(true);
            } catch {
                setSuggestions([]);
            }
        }, 220);
        return () => clearTimeout(timer);
    }, [searchText]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setShowSuggestions(false);
        const q = searchText.trim();
        navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    };

    const handleLogout = () => {
        dispatch(logoutUser());
        setAccountOpen(false);
        dispatch(showToast('Logged out of NV Fashion'));
    };

    return (
        <header className="sticky top-0 z-40 bg-navy-900 text-white shadow-md border-b border-navy-800">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 sm:h-[72px] gap-3 sm:gap-5">
                    {/* Mobile Menu Toggle + NV Fashion Logo */}
                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            className="lg:hidden p-2 rounded-lg hover:bg-navy-800 text-white"
                            aria-label="Toggle Menu"
                        >
                            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        <Link to="/" className="flex items-center gap-2.5 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-500 to-coral-500 text-white font-extrabold text-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition">
                                NV
                            </div>
                            <div className="leading-tight">
                                <span className="block text-base sm:text-xl font-extrabold tracking-tight text-white">
                                    NV FASHION
                                </span>
                                <span className="block text-[10px] font-medium tracking-wider text-navy-100">
                                    Explore <span className="text-coral-400 font-semibold">Plus</span>
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Large Search Bar with Live Suggestions */}
                    <div ref={searchWrapRef} className="hidden md:block relative flex-1 max-w-2xl">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                value={searchText}
                                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search for sarees, shirts, footwear, beauty, electronics & more..."
                                className="w-full pl-4 pr-12 py-2.5 rounded-xl bg-white text-navy-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-coral-400 shadow-inner"
                            />
                            <button
                                type="submit"
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-navy-50 text-navy-700 hover:bg-navy-100 transition"
                                aria-label="Search"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                        </form>

                        {showSuggestions && suggestions.length > 0 && (
                            <div className="absolute left-0 right-0 mt-1.5 bg-white text-navy-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                                <div className="px-4 py-2 bg-navy-50 text-[11px] font-semibold text-navy-800 uppercase tracking-wider">
                                    Top Matching Products
                                </div>
                                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                                    {suggestions.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => {
                                                setShowSuggestions(false);
                                                navigate(`/product/${item.id}`);
                                            }}
                                            className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-navy-50/70 text-left transition"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold text-navy-900 truncate">
                                                    {item.name}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {item.brand} &bull; {item.category}
                                                </p>
                                            </div>
                                            <span className="text-xs font-bold text-navy-800 shrink-0">
                                                {formatINR(item.discountedPrice)}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Utility Actions */}
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        {/* Login / Account Dropdown */}
                        {user ? (
                            <div ref={accountWrapRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setAccountOpen((v) => !v)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-white border border-navy-700 transition"
                                >
                                    <User className="w-4 h-4 text-coral-400" />
                                    <span className="max-w-[90px] truncate hidden sm:inline">
                                        {user.name.split(' ')[0]}
                                    </span>
                                    <ChevronDown className="w-3.5 h-3.5 text-navy-100" />
                                </button>

                                {accountOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white text-navy-900 rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                                        <div className="px-4 py-2.5 border-b border-slate-100">
                                            <p className="text-xs font-bold text-navy-900 truncate">{user.name}</p>
                                            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                                        </div>
                                        <Link
                                            to="/account"
                                            onClick={() => setAccountOpen(false)}
                                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:bg-navy-50"
                                        >
                                            <User className="w-4 h-4 text-navy-700" />
                                            My Profile &amp; Addresses
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAccountOpen(false);
                                                dispatch(setWishlistDrawerOpen(true));
                                            }}
                                            className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:bg-navy-50 text-left"
                                        >
                                            <Heart className="w-4 h-4 text-coral-500" />
                                            My Wishlist ({wishlistItems.length})
                                        </button>
                                        <Link
                                            to="/shop"
                                            onClick={() => setAccountOpen(false)}
                                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:bg-navy-50"
                                        >
                                            <ShoppingBag className="w-4 h-4 text-navy-700" />
                                            Browse All Products
                                        </Link>
                                        <div className="border-t border-slate-100 mt-1 pt-1">
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => dispatch(openAuthModal('login'))}
                                    className="px-3.5 py-2 rounded-xl bg-white text-navy-900 hover:bg-navy-50 text-xs font-bold transition shadow-xs"
                                >
                                    Login
                                </button>
                                <button
                                    type="button"
                                    onClick={() => dispatch(openAuthModal('register'))}
                                    className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-xs font-semibold border border-navy-700 transition"
                                >
                                    Register
                                </button>
                            </div>
                        )}

                        {/* Wishlist Button */}
                        <button
                            type="button"
                            onClick={() => dispatch(setWishlistDrawerOpen(true))}
                            className="relative p-2.5 rounded-xl hover:bg-navy-800 text-white transition flex items-center gap-1.5"
                            aria-label="Wishlist"
                        >
                            <Heart className="w-5 h-5 text-coral-400" />
                            <span className="hidden xl:inline text-xs font-semibold">Wishlist</span>
                            {wishlistItems.length > 0 && (
                                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-coral-500 text-white text-[10px] font-bold flex items-center justify-center">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </button>

                        {/* Shopping Cart Button */}
                        <button
                            type="button"
                            onClick={() => dispatch(setCartDrawerOpen(true))}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-xs font-bold shadow-sm transition"
                        >
                            <ShoppingCart className="w-4 h-4" />
                            <span className="hidden sm:inline">Cart</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-navy-950 text-white text-[11px] font-bold">
                                {cartCount}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                <form onSubmit={handleSearchSubmit} className="md:hidden pb-3">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            placeholder="Search products, brands & categories..."
                            className="w-full pl-4 pr-10 py-2 rounded-xl bg-white text-navy-900 text-xs focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-navy-700"
                            aria-label="Mobile Search"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            </div>

            {/* Mobile Drawer Navigation */}
            {mobileMenuOpen && (
                <div className="lg:hidden bg-navy-950 border-t border-navy-800 px-4 py-4 space-y-2">
                    <Link
                        to="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-3 py-2 rounded-lg text-xs font-semibold text-white hover:bg-navy-800"
                    >
                        Home
                    </Link>
                    <Link
                        to="/shop"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-3 py-2 rounded-lg text-xs font-semibold text-coral-400 hover:bg-navy-800"
                    >
                        All Products
                    </Link>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {PRODUCT_CATEGORIES.map((cat) => (
                            <Link
                                key={cat}
                                to={`/category/${encodeURIComponent(cat)}`}
                                onClick={() => setMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-lg bg-navy-900 text-[11px] font-medium text-navy-100 hover:bg-navy-800"
                            >
                                {cat}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}
