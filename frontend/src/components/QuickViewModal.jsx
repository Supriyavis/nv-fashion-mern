import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE, formatINR, optimizeCloudinaryUrl } from '../utils/format';

export default function QuickViewModal({ product, onClose }) {
    const { addToCart } = useCart();
    const [activeImg, setActiveImg] = useState(0);
    const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'M');
    const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || 'Classic');

    if (!product) return null;

    const images = product.images?.length ? product.images : [{ url: FALLBACK_IMAGE, alt: product.name }];
    const outOfStock = product.stock <= 0;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-border grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-ivory p-4 flex flex-col gap-3">
                    <div className="aspect-[3/4] rounded-xl overflow-hidden bg-softgray">
                        <img
                            src={optimizeCloudinaryUrl(images[activeImg]?.url || FALLBACK_IMAGE, 800)}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto no-scrollbar">
                            {images.map((img, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveImg(idx)}
                                    className={`w-14 h-16 rounded-lg overflow-hidden border-2 shrink-0 ${
                                        activeImg === idx ? 'border-rose' : 'border-transparent'
                                    }`}
                                >
                                    <img
                                        src={optimizeCloudinaryUrl(img.url, 150)}
                                        alt={img.label || product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                                    {product.brand}
                                </p>
                                <h3 className="font-heading text-lg sm:text-xl font-bold text-charcoal mt-0.5">
                                    {product.name}
                                </h3>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg hover:bg-softgray text-gray-500"
                                aria-label="Close quick view"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-xl font-bold text-navy">{formatINR(product.price)}</span>
                            {product.mrp > product.price && (
                                <span className="text-sm text-gray-400 line-through">
                                    {formatINR(product.mrp)}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-ivory px-2 py-0.5 rounded">
                                <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                                {Number(product.rating || 4.5).toFixed(1)}
                            </span>
                        </div>

                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
                            {product.description}
                        </p>

                        {/* Sizes */}
                        <div>
                            <p className="text-xs font-semibold text-charcoal mb-1.5">Select Size</p>
                            <div className="flex flex-wrap gap-2">
                                {(product.sizes || ['M']).map((sz) => (
                                    <button
                                        key={sz}
                                        type="button"
                                        onClick={() => setSelectedSize(sz)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                            selectedSize === sz
                                                ? 'border-navy bg-navy text-white'
                                                : 'border-border text-charcoal hover:border-navy'
                                        }`}
                                    >
                                        {sz}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Colors */}
                        {product.colors?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-charcoal mb-1.5">Select Color</p>
                                <div className="flex flex-wrap gap-2">
                                    {product.colors.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setSelectedColor(c)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                                                selectedColor === c
                                                    ? 'border-rose bg-rose-light text-rose'
                                                    : 'border-border text-charcoal'
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border">
                        <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => {
                                addToCart(product, selectedSize, selectedColor, 1);
                                onClose();
                            }}
                            className="w-full py-3 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                        <Link
                            to={`/product/${product.slug || product._id}`}
                            onClick={onClose}
                            className="block w-full py-2.5 rounded-xl border border-navy text-navy text-center text-xs font-semibold hover:bg-ivory transition"
                        >
                            View Full Product Details &amp; Gallery
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
