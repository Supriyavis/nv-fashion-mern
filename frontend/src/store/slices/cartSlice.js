import { createSlice } from '@reduxjs/toolkit';

const CART_KEY = 'nv_mern_cart';

function loadCart() {
    try {
        const raw = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
}

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        items: loadCart()
    },
    reducers: {
        addToCart(state, action) {
            const { product, size, qty = 1 } = action.payload;
            if (!product) return;
            const chosenSize = size || (product.sizes && product.sizes[0]) || 'Free Size';
            const existing = state.items.find(
                (i) => i.id === product.id && i.size === chosenSize
            );
            if (existing) {
                existing.qty = Math.min(Number(product.stock || 99), existing.qty + qty);
            } else {
                state.items.push({
                    id: product.id,
                    name: product.name,
                    brand: product.brand,
                    image: product.image,
                    originalPrice: product.originalPrice,
                    discountedPrice: product.discountedPrice,
                    size: chosenSize,
                    stock: product.stock || 20,
                    qty
                });
            }
            saveCart(state.items);
        },
        updateCartQty(state, action) {
            const { id, size, delta } = action.payload;
            const idx = state.items.findIndex((i) => i.id === id && i.size === size);
            if (idx === -1) return;
            const nextQty = state.items[idx].qty + delta;
            if (nextQty <= 0) {
                state.items.splice(idx, 1);
            } else {
                state.items[idx].qty = Math.min(Number(state.items[idx].stock || 99), nextQty);
            }
            saveCart(state.items);
        },
        removeFromCart(state, action) {
            const { id, size } = action.payload;
            state.items = state.items.filter((i) => !(i.id === id && i.size === size));
            saveCart(state.items);
        },
        clearCart(state) {
            state.items = [];
            saveCart(state.items);
        }
    }
});

export const { addToCart, updateCartQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
