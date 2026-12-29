import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ExternalLink, Heart, ShoppingBag, Star, X } from 'lucide-react';
import { addToCart } from '../../store/slices/cartSlice';
import { toggleWishlistItem } from '../../store/slices/wishlistSlice';
import { recordRecentlyViewed } from '../../store/slices/productsSlice';
import { setQuickViewProduct, showToast } from '../../store/slices/uiSlice';
import { formatINR } from '../../utils/format';

export default function QuickViewModal() {
    const dispatch = useDispatch();
    const product = useSelector((s) => s.ui.quickViewProduct);
    const wishlist = useSelector((s) => s.wishlist.items);
    const [selectedSize, setSelectedSize] = useState('');

    useEffect(() => {
        if (product) {
            setSelectedSize((product.sizes && product.sizes[0]) || 'Free Size');
            dispatch(recordRecentlyViewed(product.id));
        }
    }, [product, dispatch]);

    if (!product) return null;

    const isSaved = wishlist.some((w) => w.id === product.id);
    const discount =
        product.discountPercentage ||
        (product.originalPrice > product.discountedPrice
            ? Math.round(
                  ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100
              )
            : 0);

    const handleClose = () => dispatch(setQuickViewProduct(null));

    const handleAddCart = () => {
        dispatch(addToCart({ product, size: selectedSize, qty: 1 }));
        dispatch(showToast(`Added "${product.name}" (${selectedSize}) to cart`));
        handleClose();
    };

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
            >
                <div className="px-6 py-4 bg-navy-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-800">
                        Quick View &bull; {product.category}
                    </span>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-1.5 rounded-full hover:bg-white text-slate-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-5 aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="md:col-span-7 space-y-4">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800 text-[11px] font-bold">
                                    {product.brand || 'NV Fashion'}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-navy-900 text-white text-xs font-bold">
                                    <Star className="w-3.5 h-3.5 text-coral-400 fill-coral-400" />
                                    {Number(product.rating || 4.6).toFixed(1)} ({product.reviewsCount || 120})
                                </span>
                            </div>
                            <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900 mt-2">
                                {product.name}
                            </h3>
                            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-surface border border-slate-200 flex items-baseline gap-3 flex-wrap">
                            <span className="text-2xl font-extrabold text-navy-900">
                                {formatINR(product.discountedPrice)}
                            </span>
                            {product.originalPrice > product.discountedPrice && (
                                <span className="text-sm text-slate-400 line-through">
                                    {formatINR(product.originalPrice)}
                                </span>
                            )}
                            {discount > 0 && (
                                <span className="text-xs font-bold text-coral-600">
                                    {discount}% OFF
                                </span>
                            )}
                        </div>

                        <div className="space-y-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Select Option / Size
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {(product.sizes || ['Free Size']).map((sz) => (
                                    <button
                                        key={sz}
                                        type="button"
                                        onClick={() => setSelectedSize(sz)}
                                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                            selectedSize === sz
                                                ? 'bg-navy-900 text-white border-navy-900'
                                                : 'bg-white text-navy-900 border-slate-300 hover:border-navy-700'
                                        }`}
                                    >
                                        {sz}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={handleAddCart}
                                disabled={Number(product.stock) <= 0}
                                className="flex-1 py-3 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition disabled:opacity-40"
                            >
                                <ShoppingBag className="w-4 h-4" />
                                <span>Add to Cart</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    dispatch(toggleWishlistItem(product));
                                    dispatch(
                                        showToast(
                                            isSaved ? 'Removed from wishlist' : 'Saved to wishlist'
                                        )
                                    );
                                }}
                                className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                                    isSaved
                                        ? 'bg-coral-500 text-white border-coral-500'
                                        : 'bg-white text-navy-900 border-slate-300 hover:border-coral-500'
                                }`}
                            >
                                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                                <span>{isSaved ? 'Wishlisted' : 'Wishlist'}</span>
                            </button>
                        </div>

                        <Link
                            to={`/product/${product.id}`}
                            onClick={handleClose}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-700 hover:text-coral-600 pt-1"
                        >
                            <span>View Full Product Details</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
