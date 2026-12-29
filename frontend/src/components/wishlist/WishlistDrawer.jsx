import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { addToCart } from '../../store/slices/cartSlice';
import { clearWishlist, removeWishlistItem } from '../../store/slices/wishlistSlice';
import { setWishlistDrawerOpen, showToast } from '../../store/slices/uiSlice';
import { formatINR } from '../../utils/format';

export default function WishlistDrawer() {
    const dispatch = useDispatch();
    const isOpen = useSelector((s) => s.ui.wishlistDrawerOpen);
    const items = useSelector((s) => s.wishlist.items);

    if (!isOpen) return null;

    const handleClose = () => dispatch(setWishlistDrawerOpen(false));

    const handleMoveToCart = (item) => {
        dispatch(
            addToCart({
                product: item,
                size: (item.sizes && item.sizes[0]) || 'Free Size',
                qty: 1
            })
        );
        dispatch(removeWishlistItem(item.id));
        dispatch(showToast(`Moved "${item.name}" to cart`));
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                onClick={handleClose}
                className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            />
            <aside className="relative z-10 w-full max-w-md bg-surface h-full shadow-2xl flex flex-col">
                <div className="px-5 py-4 bg-navy-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-coral-400 fill-coral-400" />
                        <h2 className="text-lg font-extrabold">Saved Wishlist</h2>
                        <span className="px-2 py-0.5 rounded-full bg-coral-500 text-white text-xs font-bold">
                            {items.length}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={() => dispatch(clearWishlist())}
                                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-[11px] font-semibold"
                            >
                                Clear
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleClose}
                            className="p-1.5 rounded-lg hover:bg-navy-800"
                            aria-label="Close Wishlist"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                    {items.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 my-8">
                            <Heart className="w-10 h-10 text-coral-500 mx-auto" />
                            <h3 className="text-base font-bold text-navy-900">Your wishlist is empty</h3>
                            <p className="text-xs text-slate-500">
                                Tap the heart icon on any product card to save favorites here.
                            </p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white p-3.5 rounded-2xl border border-slate-200 flex gap-3 items-center shadow-2xs"
                            >
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-16 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                                />
                                <div className="flex-1 min-w-0 space-y-1">
                                    <p className="text-[10px] font-bold uppercase text-navy-700">
                                        {item.brand || 'NV Fashion'}
                                    </p>
                                    <h4 className="text-sm font-bold text-navy-900 truncate">
                                        {item.name}
                                    </h4>
                                    <p className="text-xs font-extrabold text-navy-900">
                                        {formatINR(item.discountedPrice)}
                                    </p>
                                    <div className="flex items-center gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => handleMoveToCart(item)}
                                            className="px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-[11px] font-bold inline-flex items-center gap-1"
                                        >
                                            <ShoppingBag className="w-3.5 h-3.5" />
                                            <span>Move to Cart</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => dispatch(removeWishlistItem(item.id))}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </aside>
        </div>
    );
}
