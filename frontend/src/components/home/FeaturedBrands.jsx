import { Link } from 'react-router-dom';
import { Award, Star } from 'lucide-react';

export default function FeaturedBrands({ brands = [] }) {
    if (!brands.length) return null;

    return (
        <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-8">
            <div className="rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white p-6 sm:p-8 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-coral-400">
                            <Award className="w-3.5 h-3.5" />
                            Official Partner Houses
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                            Featured Brands on NV Fashion
                        </h2>
                    </div>
                    <Link
                        to="/shop"
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold border border-white/20 transition"
                    >
                        Explore All Brands
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                    {brands.slice(0, 6).map((b) => (
                        <Link
                            key={b.name}
                            to={`/shop?brand=${encodeURIComponent(b.name)}`}
                            className="group rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-4 transition flex flex-col justify-between gap-3"
                        >
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-white text-navy-900 font-extrabold text-sm flex items-center justify-center">
                                    {b.name.slice(0, 2).toUpperCase()}
                                </div>
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-coral-400">
                                    <Star className="w-3 h-3 fill-coral-400" />
                                    {b.avgRating}
                                </span>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white group-hover:text-coral-400 transition truncate">
                                    {b.name}
                                </h3>
                                <p className="text-[11px] text-navy-100/80 mt-0.5">
                                    {b.count} curated products
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
