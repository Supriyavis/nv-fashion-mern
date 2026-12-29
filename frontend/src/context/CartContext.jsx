import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'nv_guest_cart_v3';
const RECENT_KEY = 'nv_recently_viewed_v3';

export function CartProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const { showToast } = useToast();

    const [items, setItems] = useState([]);
    const [savedForLater, setSavedForLater] = useState([]);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [summary, setSummary] = useState({
        itemCount: 0,
        mrpTotal: 0,
        subtotal: 0,
        productSavings: 0,
        discount: 0,
        deliveryFee: 0,
        freeShipThreshold: 1999,
        total: 0,
        totalSavings: 0
    });
    const [wishlist, setWishlist] = useState([]);
    const [compareList, setCompareList] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
        } catch {
            return [];
        }
    });
    const [storeConfig, setStoreConfig] = useState({
        storeName: 'NV Fashion',
        freeShippingThreshold: 1999,
        deliveryFee: 99,
        codEnabled: true,
        codMaxOrderAmount: 15000
    });

    const computeGuestSummary = useCallback(
        (guestItems, coupon = null) => {
            const mrpTotal = guestItems.reduce(
                (s, i) => s + Number(i.product.mrp || i.product.price) * i.qty,
                0
            );
            const subtotal = guestItems.reduce((s, i) => s + Number(i.product.price) * i.qty, 0);
            const productSavings = Math.max(0, mrpTotal - subtotal);
            const discount = coupon ? Math.min(subtotal, coupon.discount || 0) : 0;
            const threshold = storeConfig.freeShippingThreshold || 1999;
            const deliveryFee = subtotal === 0 || subtotal >= threshold ? 0 : storeConfig.deliveryFee || 99;
            return {
                itemCount: guestItems.reduce((s, i) => s + i.qty, 0),
                mrpTotal,
                subtotal,
                productSavings,
                discount,
                deliveryFee,
                freeShipThreshold: threshold,
                total: Math.max(0, subtotal - discount + deliveryFee),
                totalSavings: productSavings + discount
            };
        },
        [storeConfig]
    );

    const refreshCartAndWishlist = useCallback(async () => {
        if (!isAuthenticated) {
            try {
                const guest = JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
                setItems(guest);
                setSummary(computeGuestSummary(guest, appliedCoupon));
            } catch {
                setItems([]);
            }
            setSavedForLater([]);
            setWishlist([]);
            return;
        }

        try {
            // Sync any guest cart items to MongoDB on login
            const guestRaw = localStorage.getItem(GUEST_CART_KEY);
            if (guestRaw) {
                const guestItems = JSON.parse(guestRaw) || [];
                for (const gi of guestItems) {
                    if (gi.product?._id) {
                        await api
                            .addToCart({
                                productId: gi.product._id,
                                size: gi.size,
                                color: gi.color || 'Classic',
                                qty: gi.qty
                            })
                            .catch(() => {});
                    }
                }
                localStorage.removeItem(GUEST_CART_KEY);
            }

            const [cartRes, wishRes] = await Promise.all([api.getCart(), api.getWishlist()]);
            setItems(cartRes.items || []);
            setSavedForLater(cartRes.savedForLater || []);
            setAppliedCoupon(cartRes.appliedCoupon || null);
            setSummary(cartRes.summary || {});
            setWishlist(wishRes.products || []);
        } catch {
            // Handled silently
        }
    }, [isAuthenticated, appliedCoupon, computeGuestSummary]);

    useEffect(() => {
        api.getStoreConfig()
            .then((res) => {
                if (res.store) setStoreConfig(res.store);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        refreshCartAndWishlist();
    }, [isAuthenticated]);

    const addToCart = async (product, size, color = 'Classic', qty = 1) => {
        const chosenSize = size || product.sizes?.[0] || 'M';
        if (!isAuthenticated) {
            const guest = [...items];
            const idx = guest.findIndex(
                (i) => i.product._id === product._id && i.size === chosenSize && i.color === color
            );
            if (idx > -1) {
                guest[idx].qty = Math.min(product.stock, guest[idx].qty + qty);
            } else {
                guest.push({
                    _id: `${product._id}-${chosenSize}-${color}`,
                    product,
                    size: chosenSize,
                    color,
                    qty
                });
            }
            localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
            setItems(guest);
            setSummary(computeGuestSummary(guest, appliedCoupon));
            showToast(`Added "${product.name}" (${chosenSize}) to bag`);
            return;
        }

        const res = await api.addToCart({
            productId: product._id,
            size: chosenSize,
            color,
            qty
        });
        setItems(res.items || []);
        setSavedForLater(res.savedForLater || []);
        setAppliedCoupon(res.appliedCoupon || null);
        setSummary(res.summary || {});
        showToast(`Added "${product.name}" (${chosenSize}) to bag`);
    };

    const updateCartItem = async (itemId, payload) => {
        if (!isAuthenticated) {
            let guest = [...items];
            if (payload.qty <= 0) {
                guest = guest.filter((i) => i._id !== itemId);
            } else {
                guest = guest.map((i) => (i._id === itemId ? { ...i, qty: payload.qty } : i));
            }
            localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
            setItems(guest);
            setSummary(computeGuestSummary(guest, appliedCoupon));
            return;
        }

        const res = await api.updateCartItem({ itemId, ...payload });
        setItems(res.items || []);
        setSavedForLater(res.savedForLater || []);
        setAppliedCoupon(res.appliedCoupon || null);
        setSummary(res.summary || {});
    };

    const removeCartItem = async (itemId, fromSaved = false) => {
        if (!isAuthenticated) {
            const guest = items.filter((i) => i._id !== itemId);
            localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
            setItems(guest);
            setSummary(computeGuestSummary(guest, appliedCoupon));
            showToast('Item removed from bag');
            return;
        }

        const res = await api.removeCartItem(itemId, fromSaved);
        setItems(res.items || []);
        setSavedForLater(res.savedForLater || []);
        setAppliedCoupon(res.appliedCoupon || null);
        setSummary(res.summary || {});
        showToast('Item removed');
    };

    const applyCoupon = async (code) => {
        if (!isAuthenticated) {
            const res = await api.validateCoupon(code, summary.subtotal);
            setAppliedCoupon(res.coupon);
            setSummary(computeGuestSummary(items, res.coupon));
            showToast(`Coupon ${res.coupon.code} applied!`);
            return;
        }
        const res = await api.applyCartCoupon(code);
        setItems(res.items || []);
        setAppliedCoupon(res.appliedCoupon || null);
        setSummary(res.summary || {});
        if (code) showToast(`Coupon ${res.appliedCoupon.code} applied!`);
        else showToast('Coupon removed');
    };

    const toggleWishlist = async (product) => {
        if (!isAuthenticated) {
            showToast('Please sign in to save items to your Wishlist', 'info');
            return false;
        }
        const res = await api.toggleWishlist(product._id);
        setWishlist(res.products || []);
        showToast(res.added ? `Saved "${product.name}" to Wishlist` : `Removed from Wishlist`);
        return res.added;
    };

    const isInWishlist = (productId) => wishlist.some((p) => p._id === productId);

    const toggleCompare = (product) => {
        setCompareList((prev) => {
            if (prev.some((p) => p._id === product._id)) {
                showToast(`Removed "${product.name}" from comparison`);
                return prev.filter((p) => p._id !== product._id);
            }
            if (prev.length >= 3) {
                showToast('You can compare up to 3 products at a time', 'info');
                return prev;
            }
            showToast(`Added "${product.name}" to comparison`);
            return [...prev, product];
        });
    };

    const isInCompare = (productId) => compareList.some((p) => p._id === productId);
    const clearCompare = () => setCompareList([]);

    const recordRecentlyViewed = useCallback((product) => {
        if (!product?._id) return;
        setRecentlyViewed((prev) => {
            const filtered = prev.filter((p) => p._id !== product._id);
            const next = [product, ...filtered].slice(0, 10);
            try {
                localStorage.setItem(RECENT_KEY, JSON.stringify(next));
            } catch {
                // ignore quota
            }
            return next;
        });
    }, []);

    return (
        <CartContext.Provider
            value={{
                items,
                savedForLater,
                appliedCoupon,
                summary,
                wishlist,
                compareList,
                recentlyViewed,
                storeConfig,
                addToCart,
                updateCartItem,
                removeCartItem,
                applyCoupon,
                toggleWishlist,
                isInWishlist,
                toggleCompare,
                isInCompare,
                clearCompare,
                recordRecentlyViewed,
                refreshCartAndWishlist
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}
