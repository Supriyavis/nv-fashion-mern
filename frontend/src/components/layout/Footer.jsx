import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../utils/format';

export default function Footer() {
    return (
        <footer className="bg-navy-950 text-slate-300 border-t border-navy-800 mt-14">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
                {/* Brand Column */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-500 to-coral-500 text-white font-extrabold text-base flex items-center justify-center">
                            NV
                        </div>
                        <div>
                            <span className="block text-base font-extrabold text-white tracking-tight">
                                NV FASHION
                            </span>
                            <span className="block text-[11px] text-navy-100">nvfashion.com</span>
                        </div>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                        A modern Indian fashion &amp; lifestyle storefront offering curated apparel,
                        footwear, beauty, accessories, electronics &amp; home essentials.
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 border border-navy-800 text-[11px] text-navy-100">
                        <ShieldCheck className="w-4 h-4 text-coral-400" />
                        <span>100% Authentic Quality Assured</span>
                    </div>
                </div>

                {/* Categories */}
                <div className="space-y-2.5">
                    <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
                        Shop Categories
                    </h4>
                    <ul className="space-y-2 text-slate-400">
                        {PRODUCT_CATEGORIES.map((cat) => (
                            <li key={cat}>
                                <Link
                                    to={`/category/${encodeURIComponent(cat)}`}
                                    className="hover:text-coral-400 transition"
                                >
                                    {cat}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Quick Navigation */}
                <div className="space-y-2.5">
                    <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
                        Customer Experience
                    </h4>
                    <ul className="space-y-2 text-slate-400">
                        <li>
                            <Link to="/" className="hover:text-coral-400 transition">
                                Home Storefront
                            </Link>
                        </li>
                        <li>
                            <Link to="/shop" className="hover:text-coral-400 transition">
                                Full Product Catalog
                            </Link>
                        </li>
                        <li>
                            <Link to="/shop?section=deals" className="hover:text-coral-400 transition">
                                Top Deals &amp; Offers
                            </Link>
                        </li>
                        <li>
                            <Link to="/shop?section=new" className="hover:text-coral-400 transition">
                                New Arrivals
                            </Link>
                        </li>
                        <li>
                            <Link to="/account" className="hover:text-coral-400 transition">
                                My Account &amp; Saved Profile
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Support Contact */}
                <div className="space-y-2.5">
                    <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
                        Registered Office &amp; Support
                    </h4>
                    <div className="space-y-2 text-slate-400">
                        <p className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-coral-400 shrink-0 mt-0.5" />
                            <span>Plot 14, Kala Ghoda Heritage Precinct, Mumbai 400001</span>
                        </p>
                        <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-coral-400 shrink-0" />
                            <span>support@nvfashion.com</span>
                        </p>
                        <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-coral-400 shrink-0" />
                            <span>+91 98200 53308</span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-navy-800 px-4 sm:px-6 lg:px-8 py-4">
                <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
                    <p>&copy; 2026 NV Fashion (nvfashion.com). All rights reserved.</p>
                    <p>MERN Stack Stage 1 Storefront &bull; React + Vite + Express + MongoDB</p>
                </div>
            </div>
        </footer>
    );
}
