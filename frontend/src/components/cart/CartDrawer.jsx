import { useDispatch, useSelector } from 'react-redux';
import { Info, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { clearCart, removeFromCart, updateCartQty } from '../../store/slices/cartSlice';
import { setCartDrawerOpen, showToast } from '../../store/slices/uiSlice';
import { formatINR } from '../../utils/format';

export default function CartDrawer() {
    const dispatch = useDispatch();
    const isOpen = useSelector((s) => s.ui.cartDrawerOpen);
    const items = useSelector((s) => s.cart.items);

    if (!isOpen) return null;

    const totalCount = items.reduce((sum, i) => sum + Number(i.qty || 1), 0);
    const mrpTotal = items.reduce(
        (sum, i) => sum + Number(i.originalPrice || i.discountedPrice) * Number(i.qty || 1),
        0
    );
    const subtotal = items.reduce(
        (sum, i) => sum + Number(i.discountedPrice) * Number(i.qty || 1),
        0
    );
    const savings = Math.max(0, mrpTotal - subtotal);

    const handleClose = () => dispatch(setCartDrawerOpen(false));

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                onClick={handleClose}
                className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            />
            <aside className="relative z-10 w-full max-w-md bg-surface h-full shadow-2xl flex flex-col">
                {/* Drawer Header */}
                <div className="px-5 py-4 bg-navy-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <ShoppingCart className="w-5 h-5 text-coral-400" />
                        <h2 className="text-lg font-extrabold">Shopping Cart</h2>
                        <span className="px-2 py-0.5 rounded-full bg-coral-500 text-white text-xs font-bold">
                            {totalCount}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    dispatch(clearCart());
                                    dispatch(showToast('Cart cleared'));
                                }}
                                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-[11px] font-semibold"
                            >
                                Clear
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleClose}
                            className="p-1.5 rounded-lg hover:bg-navy-800"
                            aria-label="Close Cart"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                    {items.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 my-8">
                            <ShoppingCart className="w-10 h-10 text-navy-500 mx-auto" />
                            <h3 className="text-base font-bold text-navy-900">Your cart is empty</h3>
                            <p className="text-xs text-slate-500">
                                Browse our curated catalog and add items to your cart.
                            </p>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div
                                key={`${item.id}-${item.size}`}
                                className="bg-white p-3.5 rounded-2xl border border-slate-200 flex gap-3 shadow-2xs"
                            >
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-16 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                                />
                                <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold uppercase text-navy-700">
                                                {item.brand || 'NV Fashion'}
                                            </p>
                                            <h4 className="text-sm font-bold text-navy-900 truncate">
                                                {item.name}
                                            </h4>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                dispatch(
                                                    removeFromCart({ id: item.id, size: item.size })
                                                )
                                            }
                                            className="p-1 text-slate-400 hover:text-rose-600 transition"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <p className="text-[11px] text-slate-500">
                                        Option: <strong className="text-navy-900">{item.size}</strong>
                                    </p>

                                    <div className="flex items-center justify-between pt-1">
                                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-surface text-xs">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    dispatch(
                                                        updateCartQty({
                                                            id: item.id,
                                                            size: item.size,
                                                            delta: -1
                                                        })
                                                    )
                                                }
                                                className="p-1.5 hover:bg-slate-200 rounded-l-lg"
                                            >
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <span className="px-3 font-bold text-navy-900">
                                                {item.qty}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    dispatch(
                                                        updateCartQty({
                                                            id: item.id,
                                                            size: item.size,
                                                            delta: 1
                                                        })
                                                    )
                                                }
                                                className="p-1.5 hover:bg-slate-200 rounded-r-lg"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <span className="text-sm font-extrabold text-navy-900">
                                            {formatINR(item.discountedPrice * item.qty)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Price Summary Footer (Stage 1 — No Fake Checkout/Payment) */}
                {items.length > 0 && (
                    <div className="bg-white border-t border-slate-200 p-5 space-y-3">
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between text-slate-600">
                                <span>Total MRP</span>
                                <span>{formatINR(mrpTotal)}</span>
                            </div>
                            <div className="flex justify-between text-emerald-700 font-semibold">
                                <span>Catalog Discount</span>
                                <span>-{formatINR(savings)}</span>
                            </div>
                            <div className="flex justify-between text-base font-extrabold text-navy-900 pt-2 border-t border-slate-200">
                                <span>Estimated Subtotal</span>
                                <span>{formatINR(subtotal)}</span>
                            </div>
                        </div>

                        <div className="p-3 rounded-xl bg-navy-50 border border-navy-100 flex items-start gap-2 text-[11px] text-navy-800">
                            <Info className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
                            <span>
                                Your cart is saved in browser storage. Checkout &amp; payment gateway
                                integration will be added in Stage 2.
                            </span>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
}
