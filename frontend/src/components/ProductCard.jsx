import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Minus, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE, formatINR, optimizeCloudinaryUrl } from '../utils/format';

export default function ProductCard({ product, onQuickView }) {
    const {
        items,
        addToCart,
        updateCartItem,
        removeCartItem,
        toggleWishlist,
        isInWishlist
    } = useCart();

    const [hovered, setHovered] = useState(false);
    const [imgError, setImgError] = useState(false);
    const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'M');

    const primaryImg = optimizeCloudinaryUrl(product.images?.[0]?.url || FALLBACK_IMAGE, 600);
    const secondaryImg = optimizeCloudinaryUrl(product.images?.[1]?.url || primaryImg, 600);
    const activeSrc = imgError ? FALLBACK_IMAGE : hovered ? secondaryImg : primaryImg;

    const wishlisted = isInWishlist(product._id);
    const outOfStock = product.stock <= 0;
    const discountPct =
        product.discountPercent ||
        (product.mrp > product.price
            ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
            : 0);

    const cartEntry = items.find(
        (i) => i.product?._id === product._id && i.size === selectedSize
    );

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="group bg-white rounded-2xl border border-border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-gold/50"
        >
            {/* Image Container */}
            <div className="relative aspect-[3/4] bg-softgray overflow-hidden">
                <Link to={`/product/${product.slug || product._id}`} className="block w-full h-full">
                    <img
                        src={activeSrc}
                        alt={product.images?.[0]?.alt || product.name}
                        loading="lazy"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                </Link>

                {/* Top-Left Badges */}
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                    {outOfStock ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-charcoal text-white text-[10px] font-bold uppercase shadow-xs">
                            Out of Stock
                        </span>
                    ) : (
                        <>
                            {product.isWinter && (
                                <span className="px-2.5 py-0.5 rounded-full bg-winter-forest text-white text-[10px] font-bold uppercase shadow-xs">
                                    Winter Edit
                                </span>
                            )}
                            {product.isBestSeller && (
                                <span className="px-2.5 py-0.5 rounded-full bg-gold text-white text-[10px] font-bold uppercase shadow-xs">
                                    Bestseller
                                </span>
                            )}
                            {product.isNewArrival && !product.isBestSeller && (
                                <span className="px-2.5 py-0.5 rounded-full bg-navy text-white text-[10px] font-bold uppercase shadow-xs">
                                    New Arrival
                                </span>
                            )}
                            {discountPct > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full bg-rose text-white text-[10px] font-bold shadow-xs">
                                    {discountPct}% OFF
                                </span>
                            )}
                        </>
                    )}
                </div>

                {/* Top-Right Wishlist & Quick View */}
                <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                    <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label="Toggle wishlist"
                        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition ${
                            wishlisted
                                ? 'bg-rose text-white scale-105'
                                : 'bg-white/95 text-charcoal hover:bg-rose hover:text-white'
                        }`}
                    >
                        <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                    </button>
                    {onQuickView && (
                        <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            aria-label="Quick view"
                            className="w-8 h-8 rounded-full bg-white/95 text-charcoal hover:bg-navy hover:text-white flex items-center justify-center shadow-md transition sm:opacity-0 sm:group-hover:opacity-100"
                        >
                            <Eye className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Bottom-Left Rating Pill */}
                <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/95 text-[11px] font-bold text-charcoal flex items-center gap-1 shadow-sm">
                    <Star className="w-3 h-3 text-gold fill-gold" />
                    <span>{Number(product.rating || 4.5).toFixed(1)}</span>
                    <span className="text-gray-400 font-normal">({product.numReviews || 42})</span>
                </div>
            </div>

            {/* Product Details & Pills */}
            <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gold truncate">
                            {product.brand || 'NV Couture'}
                        </span>
                        <span className="text-[10px] font-medium text-gray-500 truncate">
                            {product.categoryName}
                        </span>
                    </div>

                    <Link
                        to={`/product/${product.slug || product._id}`}
                        className="block text-xs sm:text-sm font-semibold text-charcoal line-clamp-2 hover:text-rose transition leading-snug"
                    >
                        {product.name}
                    </Link>

                    {/* Size Pills */}
                    {product.sizes && product.sizes.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                            {product.sizes.slice(0, 5).map((sz) => (
                                <button
                                    key={sz}
                                    type="button"
                                    onClick={() => setSelectedSize(sz)}
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition ${
                                        selectedSize === sz
                                            ? 'bg-navy text-white border-navy'
                                            : 'bg-ivory text-charcoal border-border hover:border-navy'
                                    }`}
                                >
                                    {sz}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Price & Cart Controls */}
                <div className="space-y-2.5 pt-2 border-t border-border/70">
                    <div className="flex items-baseline flex-wrap gap-1.5">
                        <span className="text-sm sm:text-base font-bold text-navy">
                            {formatINR(product.price)}
                        </span>
                        {product.mrp > product.price && (
                            <span className="text-xs text-gray-400 line-through">
                                {formatINR(product.mrp)}
                            </span>
                        )}
                        {discountPct > 0 && (
                            <span className="text-[11px] font-bold text-success">
                                {discountPct}% off
                            </span>
                        )}
                    </div>

                    {cartEntry ? (
                        <div className="flex items-center gap-1.5">
                            <div className="flex-1 flex items-center justify-between bg-ivory border border-navy/20 rounded-xl px-1.5 py-1">
                                <button
                                    type="button"
                                    onClick={() =>
                                        updateCartItem(cartEntry._id, { qty: cartEntry.qty - 1, action: 'qty' })
                                    }
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-navy hover:text-white flex items-center justify-center transition"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-xs font-bold text-navy">{cartEntry.qty}</span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        updateCartItem(cartEntry._id, { qty: cartEntry.qty + 1, action: 'qty' })
                                    }
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-navy hover:text-white flex items-center justify-center transition"
                                    aria-label="Increase quantity"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <button
                                type="button"
                                onClick={() => removeCartItem(cartEntry._id)}
                                className="p-2 rounded-xl bg-red-50 text-danger hover:bg-danger hover:text-white transition"
                                title="Remove from cart"
                                aria-label="Remove from cart"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() =>
                                addToCart(product, selectedSize, product.colors?.[0] || 'Classic', 1)
                            }
                            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                outOfStock
                                    ? 'bg-softgray text-gray-400 cursor-not-allowed'
                                    : 'bg-rose hover:bg-rose-dark text-white shadow-xs hover:shadow-md'
                            }`}
                        >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
