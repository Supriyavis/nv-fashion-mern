import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../product/ProductCard';

export default function ProductCarouselSection({
    eyebrow,
    title,
    products = [],
    viewAllLink = '/shop',
    accentBg = 'bg-transparent'
}) {
    if (!products.length) return null;

    return (
        <section className={`max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-8`}>
            <div className={`rounded-3xl ${accentBg} ${accentBg !== 'bg-transparent' ? 'p-5 sm:p-7 border border-slate-200/80 shadow-2xs' : ''}`}>
                <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
                    <div>
                        {eyebrow && (
                            <span className="text-[11px] font-bold uppercase tracking-widest text-coral-600">
                                {eyebrow}
                            </span>
                        )}
                        <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 mt-0.5">
                            {title}
                        </h2>
                    </div>

                    {viewAllLink && (
                        <Link
                            to={viewAllLink}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-bold transition"
                        >
                            <span>View All</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {products.slice(0, 5).map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </section>
    );
}
