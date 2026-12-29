import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { addToCart } from '../../store/slices/cartSlice';
import { toggleWishlistItem } from '../../store/slices/wishlistSlice';
import { setQuickViewProduct, showToast } from '../../store/slices/uiSlice';
import { formatINR } from '../../utils/format';

export default function ProductCard({ product }) {
    const dispatch = useDispatch();
    const wishlist = useSelector((s) => s.wishlist.items);
    const [imgError, setImgError] = useState(false);

    if (!product) return null;

    const isSaved = wishlist.some((w) => w.id === product.id);
    const discount =
        product.discountPercentage ||
        (product.originalPrice > product.discountedPrice
            ? Math.round(
                  ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100
              )
            : 0);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dispatch(
            addToCart({
                product,
                size: (product.sizes && product.sizes[0]) || 'Free Size',
                qty: 1
            })
        );
        dispatch(showToast(`Added "${product.name}" to cart`));
    };

    const handleToggleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dispatch(toggleWishlistItem(product));
        dispatch(
            showToast(
                isSaved
                    ? `Removed "${product.name}" from wishlist`
                    : `Saved "${product.name}" to wishlist`
            )
        );
    };

    const handleQuickView = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dispatch(setQuickViewProduct(product));
    };

    return (
        <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
            {/* Consistent Product Image Box */}
            <Link
                to={`/product/${product.id}`}
                className="relative aspect-[4/5] w-full bg-slate-100 overflow-hidden block"
            >
                {!imgError ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-navy-900 via-navy-800 to-coral-600 text-white flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-[10px] uppercase tracking-widest text-navy-100 font-semibold">
                            {product.brand || 'NV Fashion'}
                        </span>
                        <p className="text-sm font-bold mt-1 line-clamp-2">{product.name}</p>
                    </div>
                )}

                {/* Discount Percentage Badge */}
                {discount > 0 && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-coral-500 text-white text-[10px] font-bold shadow-xs">
                        {discount}% OFF
                    </span>
                )}

                {/* Wishlist Button */}
                <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label="Toggle Wishlist"
                    className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition ${
                        isSaved
                            ? 'bg-coral-500 text-white'
                            : 'bg-white/95 text-slate-600 hover:text-coral-500'
                    }`}
                >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>

                {/* Quick View Hover Overlay */}
                <button
                    type="button"
                    onClick={handleQuickView}
                    className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-lg bg-navy-900/90 hover:bg-navy-800 text-white text-[11px] font-semibold flex items-center gap-1 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition shadow-sm"
                >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Quick View</span>
                </button>

                {/* Star Rating Pill */}
                <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-xs text-[11px] font-bold text-navy-900 flex items-center gap-1 shadow-xs">
                    <Star className="w-3 h-3 text-coral-500 fill-coral-500" />
                    <span>{Number(product.rating || 4.5).toFixed(1)}</span>
                </div>
            </Link>

            {/* Card Body */}
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-700 truncate">
                        {product.brand || 'NV Fashion'}
                    </p>
                    <Link
                        to={`/product/${product.id}`}
                        className="block text-sm font-bold text-navy-900 mt-0.5 line-clamp-1 hover:text-navy-700 transition"
                    >
                        {product.name}
                    </Link>

                    <div className="flex items-baseline gap-2 mt-1.5 flex-wrap">
                        <span className="text-base font-extrabold text-navy-900">
                            {formatINR(product.discountedPrice)}
                        </span>
                        {product.originalPrice > product.discountedPrice && (
                            <span className="text-xs text-slate-400 line-through">
                                {formatINR(product.originalPrice)}
                            </span>
                        )}
                        {discount > 0 && (
                            <span className="text-[11px] font-bold text-coral-600">
                                {discount}% off
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5 pt-1">
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={Number(product.stock) <= 0}
                        className="col-span-4 py-2 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-40"
                    >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{Number(product.stock) > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleQuickView}
                        title="Quick View"
                        className="col-span-1 py-2 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-800 flex items-center justify-center transition"
                    >
                        <Eye className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </article>
    );
}
