import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [adminProfile, setAdminProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadUser = async () => {
        const token = localStorage.getItem('nv_jwt_token');
        if (!token) {
            setUser(null);
            setAdminProfile(null);
            setLoading(false);
            return;
        }
        try {
            const res = await api.getMe();
            setUser(res.user);
            setAdminProfile(res.adminProfile || null);
        } catch {
            localStorage.removeItem('nv_jwt_token');
            setUser(null);
            setAdminProfile(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const login = async (email, password) => {
        const res = await api.login({ email, password });
        if (res.token) localStorage.setItem('nv_jwt_token', res.token);
        setUser(res.user);
        setAdminProfile(res.adminProfile || null);
        return res;
    };

    const register = async (payload) => {
        const res = await api.register(payload);
        if (res.token) localStorage.setItem('nv_jwt_token', res.token);
        setUser(res.user);
        return res;
    };

    const logout = async () => {
        await api.logout().catch(() => {});
        localStorage.removeItem('nv_jwt_token');
        setUser(null);
        setAdminProfile(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                adminProfile,
                loading,
                isAuthenticated: Boolean(user),
                isAdmin: user?.role === 'admin',
                login,
                register,
                logout,
                refreshUser: loadUser,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
