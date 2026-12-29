import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { productService } from '../../services/productService';

const RECENT_KEY = 'nv_mern_recently_viewed';

function loadRecentlyViewedIds() {
    try {
        const raw = JSON.parse(localStorage.getItem(RECENT_KEY));
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

export const fetchHomeCollections = createAsyncThunk('products/fetchHomeCollections', async () => {
    const [catRes, brandRes, allRes] = await Promise.all([
        productService.getCategories(),
        productService.getBrands(),
        productService.getProducts({ limit: 120, sort: 'featured' })
    ]);
    return {
        categories: catRes.categories || [],
        brands: brandRes.brands || [],
        catalog: allRes.products || []
    };
});

export const fetchFilteredCatalog = createAsyncThunk(
    'products/fetchFilteredCatalog',
    async (params = {}) => {
        return productService.getProducts(params);
    }
);

export const fetchProductDetail = createAsyncThunk('products/fetchProductDetail', async (id) => {
    return productService.getProductById(id);
});

const productsSlice = createSlice({
    name: 'products',
    initialState: {
        allProducts: [],
        filteredProducts: [],
        pagination: { total: 0, page: 1, limit: 24, totalPages: 1 },
        categories: [],
        brands: [],
        currentProduct: null,
        relatedProducts: [],
        recentlyViewedIds: loadRecentlyViewedIds(),
        homeLoading: false,
        catalogLoading: false,
        detailLoading: false,
        error: null
    },
    reducers: {
        recordRecentlyViewed(state, action) {
            const prodId = action.payload;
            if (!prodId) return;
            const next = [prodId, ...state.recentlyViewedIds.filter((id) => id !== prodId)].slice(0, 10);
            state.recentlyViewedIds = next;
            localStorage.setItem(RECENT_KEY, JSON.stringify(next));
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchHomeCollections.pending, (state) => {
                state.homeLoading = true;
                state.error = null;
            })
            .addCase(fetchHomeCollections.fulfilled, (state, action) => {
                state.homeLoading = false;
                state.categories = action.payload.categories;
                state.brands = action.payload.brands;
                state.allProducts = action.payload.catalog;
            })
            .addCase(fetchHomeCollections.rejected, (state, action) => {
                state.homeLoading = false;
                state.error = action.error.message || 'Failed to load catalog';
            })
            .addCase(fetchFilteredCatalog.pending, (state) => {
                state.catalogLoading = true;
            })
            .addCase(fetchFilteredCatalog.fulfilled, (state, action) => {
                state.catalogLoading = false;
                state.filteredProducts = action.payload.products || [];
                state.pagination = action.payload.pagination || state.pagination;
            })
            .addCase(fetchFilteredCatalog.rejected, (state, action) => {
                state.catalogLoading = false;
                state.error = action.error.message;
            })
            .addCase(fetchProductDetail.pending, (state) => {
                state.detailLoading = true;
                state.currentProduct = null;
            })
            .addCase(fetchProductDetail.fulfilled, (state, action) => {
                state.detailLoading = false;
                state.currentProduct = action.payload.product;
                state.relatedProducts = action.payload.related || [];
            })
            .addCase(fetchProductDetail.rejected, (state, action) => {
                state.detailLoading = false;
                state.error = action.error.message;
            });
    }
});

export const { recordRecentlyViewed } = productsSlice.actions;
export default productsSlice.reducer;
