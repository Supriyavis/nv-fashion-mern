import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';

const TOKEN_KEY = 'nv_mern_token';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const data = await authService.login(credentials);
        localStorage.setItem(TOKEN_KEY, data.token);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.error || 'Login failed');
    }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
    try {
        const data = await authService.register(payload);
        localStorage.setItem(TOKEN_KEY, data.token);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.error || 'Registration failed');
    }
});

export const demoLoginUser = createAsyncThunk('auth/demoLogin', async (_, { rejectWithValue }) => {
    try {
        const data = await authService.demoLogin();
        localStorage.setItem(TOKEN_KEY, data.token);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.error || 'Demo login failed');
    }
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
    try {
        const data = await authService.getMe();
        return data.user;
    } catch {
        localStorage.removeItem(TOKEN_KEY);
        return rejectWithValue('Session expired');
    }
});

export const updateUserProfile = createAsyncThunk(
    'auth/updateProfile',
    async (payload, { rejectWithValue }) => {
        try {
            const data = await authService.updateProfile(payload);
            return data.user;
        } catch (err) {
            return rejectWithValue(err.response?.data?.error || 'Profile update failed');
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        token: localStorage.getItem(TOKEN_KEY) || '',
        loading: false,
        error: null
    },
    reducers: {
        logoutUser(state) {
            state.user = null;
            state.token = '';
            state.error = null;
            localStorage.removeItem(TOKEN_KEY);
        },
        clearAuthError(state) {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(demoLoginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
            })
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.user = action.payload;
            })
            .addCase(fetchCurrentUser.rejected, (state) => {
                state.user = null;
                state.token = '';
            })
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                state.user = action.payload;
            });
    }
});

export const { logoutUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
