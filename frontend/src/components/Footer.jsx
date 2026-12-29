import React from 'react';
import { Link } from 'react-router-dom';
import {
    CreditCard,
    Headphones,
    Mail,
    MapPin,
    Phone,
    RotateCcw,
    ShieldCheck,
    Snowflake,
    Truck
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Footer() {
    const { storeConfig } = useCart();

    const quickTags = [
        { label: 'Sarees', to: '/shop?category=Sarees' },
        { label: 'Casual Shirts', to: '/shop?gender=men&category=Casual+Shirts' },
        { label: 'Formal Shirts', to: '/shop?gender=men&category=Formal+Shirts' },
        { label: 'Winter Jackets', to: '/winter-collection?category=Winter+Jackets' },
        { label: 'Hoodies', to: '/winter-collection?category=Hoodies' },
        { label: 'Dresses', to: '/shop?gender=women&category=Dresses' },
        { label: 'Kurtis', to: '/shop?gender=women&category=Kurtis' },
        { label: 'Jeans', to: '/shop?category=Jeans' }
    ];

    return (
        <footer className="mt-16 no-print">
            {/* Value Proposition Trust Strip */}
            <div className="bg-white border-t border-b border-border">
                <div className="w-full px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { icon: Truck, title: 'Free Express Delivery', desc: 'On orders above ₹1,999', color: 'text-rose bg-rose-light' },
                        { icon: RotateCcw, title: '7-Day Easy Returns', desc: 'Hassle-free size exchange', color: 'text-navy bg-ivory' },
                        { icon: ShieldCheck, title: '100% Razorpay Secured', desc: 'UPI QR, Cards, NetBanking & COD', color: 'text-success bg-emerald-50' },
                        { icon: Headphones, title: 'Dedicated Style Support', desc: 'Mon–Sun, 9 AM to 9 PM', color: 'text-gold bg-gold-light' }
                    ].map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:border-gold hover:shadow-sm transition"
                            >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm font-bold text-charcoal">{item.title}</p>
                                    <p className="text-[11px] text-gray-500">{item.desc}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Main Colorful Navy + Rose + Gold Footer */}
            <div className="bg-navy text-gray-300 border-t-4 border-rose">
                <div className="w-full px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 text-xs sm:text-sm">
                    {/* Brand Column */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose text-white font-heading font-bold text-lg flex items-center justify-center shadow-md">
                                NV
                            </div>
                            <div>
                                <span className="font-heading font-bold text-xl text-white block leading-none">
                                    NV FASHION
                                </span>
                                <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
                                    Curated Apparel Marketplace
                                </span>
                            </div>
                        </div>
                        <p className="text-gray-300 text-xs leading-relaxed max-w-md">
                            Discover tailored Men&apos;s formals &amp; casuals, artisanal Women&apos;s Sarees, Kurtis &amp;
                            Dresses, and our signature Winter Collection — crafted with authentic fabrics and
                            delivered across India.
                        </p>

                        {/* Quick Shop Category Pills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {quickTags.map((t) => (
                                <Link
                                    key={t.label}
                                    to={t.to}
                                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-rose text-white text-[11px] font-medium transition"
                                >
                                    {t.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Collections */}
                    <div>
                        <h4 className="font-heading font-bold text-gold mb-3.5 text-sm uppercase tracking-wider">
                            Collections
                        </h4>
                        <ul className="space-y-2.5 text-xs">
                            <li><Link to="/shop?gender=men" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Men&apos;s Fashion</Link></li>
                            <li><Link to="/shop?gender=women" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Women&apos;s Fashion</Link></li>
                            <li>
                                <Link to="/winter-collection" className="inline-flex items-center gap-1.5 text-winter-beige hover:text-white hover:translate-x-1 transition-all font-semibold">
                                    <Snowflake className="w-3.5 h-3.5" /> Winter Collection
                                </Link>
                            </li>
                            <li><Link to="/shop?newArrival=true" className="inline-block hover:text-gold hover:translate-x-1 transition-all">New Arrivals</Link></li>
                            <li><Link to="/shop?bestseller=true" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Best Sellers</Link></li>
                            <li><Link to="/shop?sort=discount" className="inline-block text-rose-light hover:text-white hover:translate-x-1 transition-all font-semibold">Sale &amp; Offers</Link></li>
                        </ul>
                    </div>

                    {/* Policies */}
                    <div>
                        <h4 className="font-heading font-bold text-gold mb-3.5 text-sm uppercase tracking-wider">
                            Customer Care
                        </h4>
                        <ul className="space-y-2.5 text-xs">
                            <li><Link to="/about" className="inline-block hover:text-gold hover:translate-x-1 transition-all">About Us</Link></li>
                            <li><Link to="/contact" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Contact Us</Link></li>
                            <li><Link to="/faq" className="inline-block hover:text-gold hover:translate-x-1 transition-all">FAQ &amp; Help</Link></li>
                            <li><Link to="/shipping-policy" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Shipping Policy</Link></li>
                            <li><Link to="/cancellation-policy" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Cancellation Policy</Link></li>
                            <li><Link to="/return-policy" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Return &amp; Refund</Link></li>
                            <li><Link to="/privacy-policy" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="inline-block hover:text-gold hover:translate-x-1 transition-all">Terms &amp; Conditions</Link></li>
                        </ul>
                    </div>

                    {/* Contact & Payments */}
                    <div className="space-y-3 text-xs">
                        <h4 className="font-heading font-bold text-gold mb-3.5 text-sm uppercase tracking-wider">
                            Studio &amp; Payments
                        </h4>
                        <p className="flex items-start gap-2 text-gray-300">
                            <MapPin className="w-4 h-4 text-rose shrink-0 mt-0.5" />
                            <span>{storeConfig.storeAddress || 'Plot 14, Kala Ghoda Heritage Precinct, Mumbai 400001'}</span>
                        </p>
                        <p className="flex items-center gap-2 text-gray-300">
                            <Phone className="w-4 h-4 text-rose shrink-0" />
                            <span>{storeConfig.phone || '+91 98200 53308'}</span>
                        </p>
                        <p className="flex items-center gap-2 text-gray-300">
                            <Mail className="w-4 h-4 text-rose shrink-0" />
                            <span>{storeConfig.supportEmail || 'support@nvfashion.com'}</span>
                        </p>

                        <div className="pt-2">
                            <p className="text-[11px] font-semibold text-white mb-1.5 flex items-center gap-1.5">
                                <CreditCard className="w-3.5 h-3.5 text-gold" /> Accepted Payments
                            </p>
                            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                                {['UPI / QR', 'VISA', 'MASTERCARD', 'RUPAY', 'NETBANKING', 'COD'].map((m) => (
                                    <span key={m} className="px-2 py-1 rounded bg-white/10 text-white border border-white/15">
                                        {m}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-black/25 border-t border-white/10 py-4 px-4 sm:px-10 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
                    <span>&copy; {new Date().getFullYear()} {storeConfig.storeName || 'NV Fashion'}. All rights reserved.</span>
                    <div className="flex items-center gap-4">
                        <a
                            href="https://wa.me/919820053308"
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-400 hover:text-emerald-300 font-semibold transition"
                        >
                            WhatsApp Support
                        </a>
                        <span className="text-gold font-medium">Powered by MERN Stack &amp; Razorpay</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
