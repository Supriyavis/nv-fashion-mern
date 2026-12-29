import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import WinterCollectionPage from './pages/WinterCollectionPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AuthPage from './pages/AuthPage';
import AccountPage from './pages/AccountPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentFailurePage from './pages/PaymentFailurePage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ComparePage from './pages/ComparePage';
import NotFoundPage from './pages/NotFoundPage';
import {
    AboutPage,
    CancellationPolicyPage,
    ContactPage,
    FaqPage,
    PrivacyPolicyPage,
    ReturnPolicyPage,
    ShippingPolicyPage,
    TermsPage
} from './pages/StaticPages';

export default function App() {
    return (
        <BrowserRouter>
            <ToastProvider>
                <AuthProvider>
                    <CartProvider>
                        <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
                            <Header />
                            <main className="flex-1">
                                <Routes>
                                    <Route path="/" element={<HomePage />} />
                                    <Route path="/shop" element={<ShopPage />} />
                                    <Route path="/winter-collection" element={<WinterCollectionPage />} />
                                    <Route path="/product/:id" element={<ProductDetailsPage />} />
                                    <Route path="/cart" element={<CartPage />} />
                                    <Route path="/compare" element={<ComparePage />} />
                                    <Route path="/login" element={<AuthPage />} />
                                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                                    <Route path="/payment-success" element={<PaymentSuccessPage />} />
                                    <Route path="/payment-failure" element={<PaymentFailurePage />} />

                                    <Route
                                        path="/checkout"
                                        element={
                                            <ProtectedRoute>
                                                <CheckoutPage />
                                            </ProtectedRoute>
                                        }
                                    />
                                    <Route
                                        path="/account"
                                        element={
                                            <ProtectedRoute>
                                                <AccountPage />
                                            </ProtectedRoute>
                                        }
                                    />
                                    <Route
                                        path="/admin"
                                        element={
                                            <ProtectedRoute requireAdmin>
                                                <AdminDashboardPage />
                                            </ProtectedRoute>
                                        }
                                    />

                                    <Route path="/about" element={<AboutPage />} />
                                    <Route path="/contact" element={<ContactPage />} />
                                    <Route path="/faq" element={<FaqPage />} />
                                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                                    <Route path="/terms" element={<TermsPage />} />
                                    <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
                                    <Route path="/cancellation-policy" element={<CancellationPolicyPage />} />
                                    <Route path="/return-policy" element={<ReturnPolicyPage />} />
                                    <Route path="*" element={<NotFoundPage />} />
                                </Routes>
                            </main>
                            <Footer />
                        </div>
                    </CartProvider>
                </AuthProvider>
            </ToastProvider>
        </BrowserRouter>
    );
}
