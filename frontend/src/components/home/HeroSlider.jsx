import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const SLIDES = [
    {
        badge: 'Season Signature Collection',
        title: 'Refined Indian Couture & Modern Everyday Wear',
        subtitle:
            'Explore handloom sarees, tailored shirts, footwear, beauty essentials, electronics & home living in one curated destination.',
        ctaText: "Explore Women's Fashion",
        ctaLink: "/category/Women's%20Fashion",
        secondaryText: 'Shop All Deals',
        secondaryLink: '/shop?section=deals',
        gradient: 'from-navy-950 via-navy-900 to-navy-700',
        accentCard: 'bg-navy-800/80 border-navy-500/30',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80',
        highlightTitle: 'Banarasi Silk & Bridal Edit',
        highlightTag: 'Up to 40% Off'
    },
    {
        badge: 'Smart Menswear & Footwear Drop',
        title: 'Tailored Shirts, Polos, Jeans & Penny Loafers',
        subtitle:
            'Upgrade your work-to-weekend wardrobe with crisp Oxford linens, selvedge denim & cushioned leather footwear.',
        ctaText: "Shop Men's Fashion",
        ctaLink: "/category/Men's%20Fashion",
        secondaryText: 'Explore Footwear',
        secondaryLink: '/category/Footwear',
        gradient: 'from-navy-900 via-navy-800 to-slate-900',
        accentCard: 'bg-navy-950/70 border-navy-400/20',
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80',
        highlightTitle: 'Menswear & Footwear Edit',
        highlightTag: 'Starting ₹799'
    },
    {
        badge: 'Lifestyle, Beauty & Smart Tech',
        title: 'Curated Skincare, ANC Audio & Nordic Home Decor',
        subtitle:
            'Everything for modern living — Vitamin C serums, AMOLED smartwatches, Egyptian cotton bedding & artisanal candles.',
        ctaText: 'Shop Electronics',
        ctaLink: '/category/Electronics',
        secondaryText: 'Explore Beauty & Home',
        secondaryLink: '/category/Beauty',
        gradient: 'from-slate-900 via-navy-900 to-navy-800',
        accentCard: 'bg-navy-950/75 border-coral-400/30',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        highlightTitle: 'Tech, Beauty & Living',
        highlightTag: 'Up to 42% Off'
    }
];

export default function HeroSlider() {
    const [active, setActive] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setActive((prev) => (prev + 1) % SLIDES.length);
        }, 6500);
        return () => clearInterval(id);
    }, []);

    const slide = SLIDES[active];

    return (
        <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
            <div
                className={`relative rounded-3xl overflow-hidden bg-gradient-to-r ${slide.gradient} text-white shadow-xl border border-navy-800`}
            >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
                    <div className="lg:col-span-7 space-y-5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coral-500/20 border border-coral-400/40 text-coral-400 text-[11px] font-bold uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5" />
                            {slide.badge}
                        </span>

                        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
                            {slide.title}
                        </h1>

                        <p className="text-xs sm:text-base text-navy-100/90 max-w-2xl leading-relaxed">
                            {slide.subtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                to={slide.ctaLink}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-xs sm:text-sm font-bold shadow-md transition"
                            >
                                <span>{slide.ctaText}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                to={slide.secondaryLink}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold transition"
                            >
                                {slide.secondaryText}
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div
                            className={`relative aspect-[16/10] max-w-md mx-auto lg:ml-auto rounded-2xl overflow-hidden border ${slide.accentCard} shadow-2xl`}
                        >
                            <img
                                src={slide.image}
                                alt={slide.highlightTitle}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
                            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                                <div>
                                    <span className="inline-block px-2 py-0.5 rounded bg-coral-500 text-white text-[10px] font-bold uppercase tracking-wider">
                                        {slide.highlightTag}
                                    </span>
                                    <p className="text-base sm:text-lg font-bold text-white mt-1">
                                        {slide.highlightTitle}
                                    </p>
                                </div>
                                <Link
                                    to={slide.ctaLink}
                                    className="px-3.5 py-2 rounded-lg bg-white text-navy-900 hover:bg-navy-50 text-xs font-bold shrink-0 transition"
                                >
                                    Shop Now
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Slider Controls */}
                <div className="flex items-center justify-between px-6 sm:px-10 pb-5">
                    <div className="flex items-center gap-2">
                        {SLIDES.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setActive(idx)}
                                aria-label={`Go to slide ${idx + 1}`}
                                className={`h-2 rounded-full transition-all ${
                                    idx === active
                                        ? 'w-8 bg-coral-500'
                                        : 'w-2 bg-white/30 hover:bg-white/60'
                                }`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
                            }
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition"
                            aria-label="Previous slide"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition"
                            aria-label="Next slide"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
