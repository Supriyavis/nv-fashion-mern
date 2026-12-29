import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
    name: 'ui',
    initialState: {
        cartDrawerOpen: false,
        wishlistDrawerOpen: false,
        authModalOpen: false,
        authModalTab: 'login',
        quickViewProduct: null,
        toastMessage: null
    },
    reducers: {
        setCartDrawerOpen(state, action) {
            state.cartDrawerOpen = Boolean(action.payload);
        },
        setWishlistDrawerOpen(state, action) {
            state.wishlistDrawerOpen = Boolean(action.payload);
        },
        openAuthModal(state, action) {
            state.authModalOpen = true;
            state.authModalTab = action.payload || 'login';
        },
        closeAuthModal(state) {
            state.authModalOpen = false;
        },
        setQuickViewProduct(state, action) {
            state.quickViewProduct = action.payload || null;
        },
        showToast(state, action) {
            state.toastMessage = action.payload;
        },
        clearToast(state) {
            state.toastMessage = null;
        }
    }
});

export const {
    setCartDrawerOpen,
    setWishlistDrawerOpen,
    openAuthModal,
    closeAuthModal,
    setQuickViewProduct,
    showToast,
    clearToast
} = uiSlice.actions;

export default uiSlice.reducer;
