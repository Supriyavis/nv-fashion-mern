import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ShopByCategory({ categories = [] }) {
    if (!categories.length) return null;

    return (
        <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-8">
            <div className="flex items-end justify-between mb-4">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-coral-600">
                        Curated Departments
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 mt-0.5">
                        Shop by Category
                    </h2>
                </div>
                <Link
                    to="/shop"
                    className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:text-coral-600 transition"
                >
                    <span>Explore All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
                {categories.map((cat) => (
                    <Link
                        key={cat.name}
                        to={`/category/${encodeURIComponent(cat.name)}`}
                        className="group bg-white rounded-2xl border border-slate-200 p-3 hover:border-navy-500 hover:shadow-lg transition-all flex flex-col items-center text-center"
                    >
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-navy-50 mb-3">
                            <img
                                src={cat.image}
                                alt={cat.name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                        <h3 className="text-xs sm:text-sm font-bold text-navy-900 group-hover:text-navy-700">
                            {cat.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {cat.tagline}
                        </p>
                        <span className="mt-2 px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800 text-[10px] font-semibold">
                            {cat.count} items
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
