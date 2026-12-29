import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Bell,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    GitCompare,
    Heart,
    Maximize2,
    Ruler,
    ShieldCheck,
    ShoppingBag,
    Star,
    Truck,
    X,
    Zap,
    ZoomIn
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import { FALLBACK_IMAGE, formatDate, formatINR, optimizeCloudinaryUrl } from '../utils/format';

export default function ProductDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { addToCart, toggleWishlist, isInWishlist, toggleCompare, isInCompare, recentlyViewed, recordRecentlyViewed } = useCart();
    const { showToast } = useToast();

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);

    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [zoomed, setZoomed] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [qty, setQty] = useState(1);
    const [pinInput, setPinInput] = useState('');
    const [pinResult, setPinResult] = useState(null);

    // Review form
    const [revRating, setRevRating] = useState(5);
    const [revTitle, setRevTitle] = useState('');
    const [revComment, setRevComment] = useState('');
    const [submittingRev, setSubmittingRev] = useState(false);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setActiveImgIdx(0);
        setZoomed(false);

        api.getProductById(id)
            .then((res) => {
                if (!mounted) return;
                const p = res.product;
                setProduct(p);
                setReviews(res.reviews || []);
                setRelated(res.relatedProducts || []);
                setSelectedSize(p.sizes?.[0] || 'M');
                setSelectedColor(p.colors?.[0] || 'Classic');
                recordRecentlyViewed(p);
            })
            .catch(() => {
                if (mounted) setProduct(null);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [id, recordRecentlyViewed]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="aspect-[3/4] rounded-2xl bg-softgray animate-pulse" />
                <div className="space-y-4">
                    <div className="h-8 bg-softgray rounded w-3/4 animate-pulse" />
                    <div className="h-6 bg-softgray rounded w-1/3 animate-pulse" />
                    <div className="h-32 bg-softgray rounded animate-pulse" />
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
                <h1 className="font-heading text-2xl font-bold text-charcoal">Product Not Found</h1>
                <button
                    onClick={() => navigate('/shop')}
                    className="px-6 py-2.5 rounded-xl bg-rose text-white text-sm font-semibold"
                >
                    Back to Shop
                </button>
            </div>
        );
    }

    const images = product.images?.length ? product.images : [{ url: FALLBACK_IMAGE, alt: product.name, label: 'Front View' }];
    const wishlisted = isInWishlist(product._id);
    const outOfStock = product.stock <= 0;

    const handleBuyNow = async () => {
        await addToCart(product, selectedSize, selectedColor, qty);
        navigate('/checkout');
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            showToast('Please sign in to post a review', 'info');
            navigate('/login');
            return;
        }
        setSubmittingRev(true);
        try {
            const res = await api.submitReview({
                productId: product._id,
                rating: revRating,
                title: revTitle,
                comment: revComment
            });
            setReviews((prev) => [res.review, ...prev.filter((r) => r._id !== res.review._id)]);
            setRevTitle('');
            setRevComment('');
            showToast('Thank you! Your review has been published.');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setSubmittingRev(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 pb-24 md:pb-12 space-y-12">
            {/* Main Product Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Multi-Image Gallery with Zoom */}
                <div className="lg:col-span-6 space-y-3">
                    <div
                        onClick={() => setZoomed(!zoomed)}
                        className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-border cursor-zoom-in"
                    >
                        <img
                            src={optimizeCloudinaryUrl(images[activeImgIdx]?.url || FALLBACK_IMAGE, 1000)}
                            alt={images[activeImgIdx]?.alt || product.name}
                            className={`w-full h-full object-cover transition-transform duration-300 ${
                                zoomed ? 'scale-150' : 'scale-100'
                            }`}
                        />
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] flex items-center gap-1">
                            <ZoomIn className="w-3.5 h-3.5" />
                            {zoomed ? 'Click to Reset' : 'Click to Zoom'}
                        </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setLightboxOpen(true);
                            }}
                            aria-label="Full screen image viewer"
                            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-charcoal hover:bg-navy hover:text-white shadow-sm transition"
                        >
                            <Maximize2 className="w-4 h-4" />
                        </button>
                        {images[activeImgIdx]?.label && (
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-charcoal text-[11px] font-semibold">
                                {images[activeImgIdx].label}
                            </span>
                        )}
                    </div>

                    {/* Thumbnail Strip (4-6 views) */}
                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                        {images.map((img, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                    setActiveImgIdx(idx);
                                    setZoomed(false);
                                }}
                                className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                                    activeImgIdx === idx ? 'border-rose shadow-sm' : 'border-border opacity-75 hover:opacity-100'
                                }`}
                            >
                                <img
                                    src={optimizeCloudinaryUrl(img.url, 200)}
                                    alt={img.alt || product.name}
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right: Product Info & Actions */}
                <div className="lg:col-span-6 space-y-5">
                    <div className="bg-white rounded-2xl border border-border p-5 sm:p-7 space-y-5">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                                    {product.brand} &bull; {product.categoryName}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory text-xs font-bold text-charcoal">
                                    <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                                    {Number(product.rating || 4.5).toFixed(1)} ({product.numReviews || 0} reviews)
                                </span>
                            </div>
                            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal mt-1.5">
                                {product.name}
                            </h1>
                        </div>

                        <div className="flex items-baseline gap-3 pb-4 border-b border-border">
                            <span className="text-2xl sm:text-3xl font-bold text-navy">
                                {formatINR(product.price)}
                            </span>
                            {product.mrp > product.price && (
                                <>
                                    <span className="text-base text-gray-400 line-through">
                                        {formatINR(product.mrp)}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-success/10 text-success text-xs font-bold">
                                        {product.discountPercent}% OFF
                                    </span>
                                </>
                            )}
                        </div>

                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                            {product.description}
                        </p>

                        {/* Size Selector */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                                    Select Size
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSizeGuideOpen(true)}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose hover:underline"
                                >
                                    <Ruler className="w-3.5 h-3.5" /> Size Guide
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {(product.sizes || ['M']).map((sz) => (
                                    <button
                                        key={sz}
                                        type="button"
                                        onClick={() => setSelectedSize(sz)}
                                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                                            selectedSize === sz
                                                ? 'bg-navy text-white border-navy'
                                                : 'bg-ivory text-charcoal border-border hover:border-navy'
                                        }`}
                                    >
                                        {sz}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Color Selector */}
                        {product.colors?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">
                                    Select Color
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {product.colors.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setSelectedColor(c)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                                                selectedColor === c
                                                    ? 'border-rose bg-rose-light text-rose font-semibold'
                                                    : 'border-border bg-white text-charcoal'
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity & Stock */}
                        <div className="flex items-center justify-between gap-4 pt-1">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-semibold text-charcoal">Quantity</span>
                                <div className="inline-flex items-center border border-border rounded-xl overflow-hidden bg-ivory">
                                    <button
                                        type="button"
                                        onClick={() => setQty(Math.max(1, qty - 1))}
                                        className="px-3 py-1.5 text-sm font-bold hover:bg-white"
                                    >
                                        -
                                    </button>
                                    <span className="px-3 py-1.5 text-xs font-bold">{qty}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQty(Math.min(product.stock || 1, qty + 1))}
                                        className="px-3 py-1.5 text-sm font-bold hover:bg-white"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                            <span
                                className={`text-xs font-semibold ${
                                    outOfStock ? 'text-danger' : 'text-success'
                                }`}
                            >
                                {outOfStock ? 'Out of Stock' : `${product.stock} units in stock`}
                            </span>
                        </div>

                        {/* Desktop Action Buttons */}
                        <div className="hidden md:grid grid-cols-12 gap-3 pt-2">
                            <button
                                type="button"
                                disabled={outOfStock}
                                onClick={() => addToCart(product, selectedSize, selectedColor, qty)}
                                className="col-span-5 py-3.5 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                            >
                                <ShoppingBag className="w-4 h-4" />
                                Add to Cart
                            </button>
                            <button
                                type="button"
                                disabled={outOfStock}
                                onClick={handleBuyNow}
                                className="col-span-5 py-3.5 rounded-xl bg-navy hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                            >
                                <Zap className="w-4 h-4 text-gold" />
                                Buy Now
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleWishlist(product)}
                                aria-label="Wishlist"
                                className={`col-span-1 py-3.5 rounded-xl border flex items-center justify-center transition ${
                                    wishlisted
                                        ? 'border-rose bg-rose-light text-rose'
                                        : 'border-border hover:border-rose text-charcoal'
                                }`}
                            >
                                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleCompare(product)}
                                aria-label="Compare"
                                className={`col-span-1 py-3.5 rounded-xl border flex items-center justify-center transition ${
                                    isInCompare(product._id)
                                        ? 'border-navy bg-ivory text-navy'
                                        : 'border-border hover:border-navy text-charcoal'
                                }`}
                            >
                                <GitCompare className="w-5 h-5" />
                            </button>
                        </div>
                        {outOfStock && (
                            <button
                                type="button"
                                onClick={() => showToast(`Stock alert set! We'll notify you when "${product.name}" is back.`)}
                                className="w-full py-2.5 rounded-xl border border-gold text-gold text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-gold-light transition"
                            >
                                <Bell className="w-4 h-4" /> Notify Me When Back in Stock
                            </button>
                        )}

                        {/* Delivery PIN Code Checker & Specifications */}
                        <div className="pt-3 border-t border-border space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={pinInput}
                                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                                    placeholder="Enter 6-digit PIN code"
                                    className="px-3 py-2 rounded-lg border border-border bg-ivory text-xs w-44"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!/^[1-9][0-9]{5}$/.test(pinInput)) {
                                            setPinResult({ ok: false, text: 'Enter a valid 6-digit Indian PIN code.' });
                                        } else {
                                            setPinResult({
                                                ok: true,
                                                text: `Delivery available to ${pinInput} in 2–4 business days. COD & UPI eligible.`
                                            });
                                        }
                                    }}
                                    className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold"
                                >
                                    Check Delivery
                                </button>
                            </div>
                            {pinResult && (
                                <p className={`text-xs font-medium ${pinResult.ok ? 'text-success' : 'text-danger'}`}>
                                    {pinResult.text}
                                </p>
                            )}
                        </div>

                        {/* Delivery & Specifications */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-border text-xs text-gray-600">
                            <div className="flex items-start gap-2">
                                <Truck className="w-4 h-4 text-navy shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-charcoal">Estimated Delivery</p>
                                    <p>2–5 Business Days across India</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-charcoal">Easy 7-Day Returns</p>
                                    <p>COD &amp; Razorpay Secured Checkout</p>
                                </div>
                            </div>
                        </div>

                        {/* Specifications */}
                        {product.specifications && (
                            <div className="pt-3 border-t border-border">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                                    Specifications
                                </h3>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    {Object.entries(product.specifications)
                                        .filter(([, v]) => v)
                                        .map(([k, v]) => (
                                            <div key={k} className="bg-ivory p-2.5 rounded-lg">
                                                <span className="text-gray-500 capitalize">{k}: </span>
                                                <span className="font-semibold text-charcoal">{v}</span>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Customer Reviews */}
            <section className="bg-white rounded-2xl border border-border p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-4">
                    <h2 className="font-heading text-xl font-bold text-charcoal">
                        Write a Review
                    </h2>
                    <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs sm:text-sm">
                        <div>
                            <label className="block font-semibold mb-1">Rating</label>
                            <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRevRating(star)}
                                        className="p-1"
                                    >
                                        <Star
                                            className={`w-5 h-5 ${
                                                star <= revRating ? 'text-gold fill-gold' : 'text-gray-300'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <input
                            type="text"
                            value={revTitle}
                            onChange={(e) => setRevTitle(e.target.value)}
                            placeholder="Review headline (optional)"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                        />
                        <textarea
                            required
                            rows={3}
                            value={revComment}
                            onChange={(e) => setRevComment(e.target.value)}
                            placeholder="Share your experience with fabric, fit & quality..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                        />
                        <button
                            type="submit"
                            disabled={submittingRev}
                            className="px-6 py-2.5 rounded-xl bg-navy text-white font-semibold hover:opacity-90 transition"
                        >
                            {submittingRev ? 'Submitting...' : 'Post Review'}
                        </button>
                    </form>
                </div>

                <div className="lg:col-span-7 space-y-4">
                    <h2 className="font-heading text-xl font-bold text-charcoal">
                        Customer Reviews ({reviews.length})
                    </h2>
                    {reviews.length === 0 ? (
                        <p className="text-sm text-gray-500">No reviews yet. Be the first to review this piece!</p>
                    ) : (
                        <div className="space-y-3">
                            {reviews.map((rev) => (
                                <div key={rev._id} className="p-4 rounded-xl bg-ivory border border-border space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-sm text-charcoal">
                                                {rev.userName}
                                            </span>
                                            {rev.isVerifiedPurchase && (
                                                <span className="inline-flex items-center gap-1 text-[11px] text-success font-medium">
                                                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-400">{formatDate(rev.createdAt)}</span>
                                    </div>
                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: rev.rating }).map((_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 text-gold fill-gold" />
                                        ))}
                                    </div>
                                    {rev.title && <p className="text-sm font-semibold text-charcoal">{rev.title}</p>}
                                    <p className="text-xs sm:text-sm text-gray-600">{rev.comment}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Related Products */}
            {related.length > 0 && (
                <section className="space-y-4">
                    <h2 className="font-heading text-xl font-bold text-charcoal">Related Products</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
                        {related.map((p) => (
                            <ProductCard key={p._id} product={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* Recently Viewed Products */}
            {recentlyViewed.filter((p) => p._id !== product._id).length > 0 && (
                <section className="space-y-4">
                    <h2 className="font-heading text-xl font-bold text-charcoal">Recently Viewed</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
                        {recentlyViewed
                            .filter((p) => p._id !== product._id)
                            .slice(0, 4)
                            .map((p) => (
                                <ProductCard key={p._id} product={p} />
                            ))}
                    </div>
                </section>
            )}

            {/* Full-Screen Image Lightbox */}
            {lightboxOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
                    onClick={() => setLightboxOpen(false)}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                        aria-label="Close lightbox"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
                        }}
                        className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 mr-2"
                        aria-label="Previous image"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <img
                        src={optimizeCloudinaryUrl(images[activeImgIdx]?.url || FALLBACK_IMAGE, 1200)}
                        alt={product.name}
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl"
                    />
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setActiveImgIdx((prev) => (prev + 1) % images.length);
                        }}
                        className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 ml-2"
                        aria-label="Next image"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </div>
            )}

            {/* Size Guide Modal */}
            {sizeGuideOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
                    onClick={() => setSizeGuideOpen(false)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <h3 className="font-heading font-bold text-base">NV Fashion Size Guide (Inches)</h3>
                            <button onClick={() => setSizeGuideOpen(false)} aria-label="Close size guide">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <table className="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr className="bg-ivory border-b border-border">
                                    <th className="py-2 px-3">Size</th>
                                    <th className="py-2 px-3">Chest</th>
                                    <th className="py-2 px-3">Waist</th>
                                    <th className="py-2 px-3">Length</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {[
                                    ['S', '38"', '30"', '27"'],
                                    ['M', '40"', '32"', '28"'],
                                    ['L', '42"', '34"', '29"'],
                                    ['XL', '44"', '36"', '30"'],
                                    ['XXL', '46"', '38"', '31"']
                                ].map((row) => (
                                    <tr key={row[0]}>
                                        <td className="py-2 px-3 font-bold">{row[0]}</td>
                                        <td className="py-2 px-3">{row[1]}</td>
                                        <td className="py-2 px-3">{row[2]}</td>
                                        <td className="py-2 px-3">{row[3]}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Sticky Mobile Add to Cart / Buy Now Bar */}
            <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border p-3 flex items-center gap-2.5 shadow-lg">
                <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className={`p-3 rounded-xl border ${
                        wishlisted ? 'border-rose text-rose bg-rose-light' : 'border-border text-charcoal'
                    }`}
                    aria-label="Wishlist"
                >
                    <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
                <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => addToCart(product, selectedSize, selectedColor, qty)}
                    className="flex-1 py-3 rounded-xl bg-rose text-white text-xs font-bold disabled:opacity-50"
                >
                    Add to Cart
                </button>
                <button
                    type="button"
                    disabled={outOfStock}
                    onClick={handleBuyNow}
                    className="flex-1 py-3 rounded-xl bg-navy text-white text-xs font-bold disabled:opacity-50"
                >
                    Buy Now
                </button>
            </div>
        </div>
    );
}
