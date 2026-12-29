import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatINR, optimizeCloudinaryUrl } from '../utils/format';

export default function CartPage() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const {
        items,
        savedForLater,
        appliedCoupon,
        summary,
        updateCartItem,
        removeCartItem,
        applyCoupon
    } = useCart();
    const { showToast } = useToast();
    const [couponInput, setCouponInput] = useState('');

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        if (!couponInput.trim()) return;
        try {
            await applyCoupon(couponInput.trim());
            setCouponInput('');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    if (items.length === 0 && savedForLater.length === 0) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-white border border-border mx-auto flex items-center justify-center text-navy">
                    <ShoppingBag className="w-7 h-7" />
                </div>
                <h1 className="font-heading text-2xl font-bold text-charcoal">Your Shopping Bag is Empty</h1>
                <p className="text-sm text-gray-500">
                    Explore Men&apos;s, Women&apos;s &amp; Winter Collections to add items to your bag.
                </p>
                <Link
                    to="/shop"
                    className="inline-block px-6 py-3 rounded-xl bg-rose text-white text-sm font-semibold hover:bg-rose-dark transition"
                >
                    Continue Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 space-y-8">
            <h1 className="font-heading text-2xl font-bold text-charcoal">
                Shopping Bag ({summary.itemCount || 0} items)
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Cart Items */}
                <div className="lg:col-span-8 space-y-4">
                    {items.map((item) => {
                        const prod = item.product;
                        return (
                            <div
                                key={item._id}
                                className="bg-white rounded-2xl border border-border p-4 flex gap-4 items-start"
                            >
                                <Link to={`/product/${prod.slug || prod._id}`} className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-softgray shrink-0">
                                    <img
                                        src={optimizeCloudinaryUrl(prod.images?.[0]?.url || FALLBACK_IMAGE, 240)}
                                        alt={prod.name}
                                        className="w-full h-full object-cover"
                                    />
                                </Link>

                                <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] font-semibold uppercase text-gold">
                                                {prod.brand}
                                            </p>
                                            <Link
                                                to={`/product/${prod.slug || prod._id}`}
                                                className="text-sm sm:text-base font-semibold text-charcoal hover:text-rose line-clamp-1"
                                            >
                                                {prod.name}
                                            </Link>
                                        </div>
                                        <span className="text-sm sm:text-base font-bold text-navy shrink-0">
                                            {formatINR(prod.price * item.qty)}
                                        </span>
                                    </div>

                                    <p className="text-xs text-gray-500">
                                        Size: <strong className="text-charcoal">{item.size}</strong> &bull; Color:{' '}
                                        <strong className="text-charcoal">{item.color || 'Classic'}</strong>
                                    </p>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                        <div className="inline-flex items-center border border-border rounded-lg overflow-hidden bg-ivory">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateCartItem(item._id, { qty: item.qty - 1, action: 'qty' })
                                                }
                                                className="px-2.5 py-1 text-xs font-bold hover:bg-white"
                                            >
                                                -
                                            </button>
                                            <span className="px-3 py-1 text-xs font-bold">{item.qty}</span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateCartItem(item._id, { qty: item.qty + 1, action: 'qty' })
                                                }
                                                className="px-2.5 py-1 text-xs font-bold hover:bg-white"
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-3 text-xs">
                                            {isAuthenticated && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateCartItem(item._id, { action: 'saveForLater' })
                                                    }
                                                    className="inline-flex items-center gap-1 text-navy font-medium hover:underline"
                                                >
                                                    <Bookmark className="w-3.5 h-3.5" /> Save for Later
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeCartItem(item._id)}
                                                className="inline-flex items-center gap-1 text-danger font-medium hover:underline"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" /> Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Saved For Later */}
                    {savedForLater.length > 0 && (
                        <div className="bg-white rounded-2xl border border-border p-4 space-y-3">
                            <h2 className="font-heading text-sm font-bold text-charcoal">
                                Saved for Later ({savedForLater.length})
                            </h2>
                            <div className="divide-y divide-border">
                                {savedForLater.map((item) => (
                                    <div key={item._id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <img
                                                src={optimizeCloudinaryUrl(item.product.images?.[0]?.url || FALLBACK_IMAGE, 120)}
                                                alt={item.product.name}
                                                className="w-12 h-14 rounded object-cover"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-semibold text-charcoal truncate">{item.product.name}</p>
                                                <p className="text-gray-500">
                                                    {item.size} &bull; {formatINR(item.product.price)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                onClick={() => updateCartItem(item._id, { action: 'moveToCart' })}
                                                className="px-3 py-1.5 rounded-lg bg-navy text-white font-semibold"
                                            >
                                                Move to Bag
                                            </button>
                                            <button
                                                onClick={() => removeCartItem(item._id, true)}
                                                className="text-danger font-medium px-2"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Price Summary & Coupon */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white rounded-2xl border border-border p-5 space-y-4 sticky top-28">
                        <h2 className="font-heading text-base font-bold text-charcoal border-b border-border pb-2.5">
                            Price Details
                        </h2>

                        {/* Coupon Box */}
                        <form onSubmit={handleApplyCoupon} className="space-y-2">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={couponInput}
                                    onChange={(e) => setCouponInput(e.target.value)}
                                    placeholder="Coupon code (NV10, WINTER20)"
                                    className="flex-1 px-3 py-2 rounded-lg border border-border bg-ivory text-xs uppercase"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold"
                                >
                                    Apply
                                </button>
                            </div>
                            {appliedCoupon && (
                                <div className="flex items-center justify-between text-xs bg-success/10 text-success px-3 py-1.5 rounded-lg">
                                    <span className="inline-flex items-center gap-1 font-semibold">
                                        <Tag className="w-3.5 h-3.5" /> {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discount)})
                                    </span>
                                    {isAuthenticated && (
                                        <button
                                            type="button"
                                            onClick={() => applyCoupon('')}
                                            className="underline text-[11px]"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            )}
                        </form>

                        <div className="space-y-2 text-xs sm:text-sm pt-2 border-t border-border">
                            <div className="flex justify-between text-gray-600">
                                <span>Total MRP</span>
                                <span>{formatINR(summary.mrpTotal)}</span>
                            </div>
                            <div className="flex justify-between text-success">
                                <span>Product Discount</span>
                                <span>-{formatINR(summary.productSavings)}</span>
                            </div>
                            {summary.discount > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>Coupon Discount</span>
                                    <span>-{formatINR(summary.discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-600">
                                <span>Delivery Charges</span>
                                <span className={summary.deliveryFee === 0 ? 'text-success font-semibold' : ''}>
                                    {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                                </span>
                            </div>
                            <div className="flex justify-between font-heading text-base font-bold text-navy pt-3 border-t border-border">
                                <span>Total Payable</span>
                                <span>{formatINR(summary.total)}</span>
                            </div>
                            {summary.totalSavings > 0 && (
                                <p className="text-xs text-success font-medium">
                                    You save {formatINR(summary.totalSavings)} on this order!
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            disabled={items.length === 0}
                            onClick={() => {
                                if (!isAuthenticated) {
                                    showToast('Please sign in to proceed to checkout', 'info');
                                    navigate('/login', { state: { from: '/checkout' } });
                                    return;
                                }
                                navigate('/checkout');
                            }}
                            className="w-full py-3.5 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                        >
                            Proceed to Checkout <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
