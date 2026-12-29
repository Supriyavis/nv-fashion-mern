import { createSlice } from '@reduxjs/toolkit';

const WISH_KEY = 'nv_mern_wishlist';

function loadWishlist() {
    try {
        const raw = JSON.parse(localStorage.getItem(WISH_KEY));
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

function saveWishlist(items) {
    localStorage.setItem(WISH_KEY, JSON.stringify(items));
}

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState: {
        items: loadWishlist()
    },
    reducers: {
        toggleWishlistItem(state, action) {
            const product = action.payload;
            if (!product || !product.id) return;
            const exists = state.items.some((p) => p.id === product.id);
            if (exists) {
                state.items = state.items.filter((p) => p.id !== product.id);
            } else {
                state.items.unshift({
                    id: product.id,
                    name: product.name,
                    brand: product.brand,
                    category: product.category,
                    image: product.image,
                    originalPrice: product.originalPrice,
                    discountedPrice: product.discountedPrice,
                    discountPercentage: product.discountPercentage,
                    rating: product.rating,
                    sizes: product.sizes,
                    stock: product.stock
                });
            }
            saveWishlist(state.items);
        },
        removeWishlistItem(state, action) {
            const id = action.payload;
            state.items = state.items.filter((p) => p.id !== id);
            saveWishlist(state.items);
        },
        clearWishlist(state) {
            state.items = [];
            saveWishlist(state.items);
        }
    }
});

export const { toggleWishlistItem, removeWishlistItem, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
