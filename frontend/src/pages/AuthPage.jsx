import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function AuthPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, register } = useAuth();
    const { showToast } = useToast();

    const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
    const [loading, setLoading] = useState(false);

    const [loginForm, setLoginForm] = useState({ email: '', password: '' });
    const [regForm, setRegForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [forgotEmail, setForgotEmail] = useState('');

    const redirectTo = location.state?.from || '/';

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await login(loginForm.email, loginForm.password);
            showToast(`Welcome back, ${res.user.name}!`);
            navigate(res.user.role === 'admin' ? '/admin' : redirectTo, { replace: true });
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (regForm.password !== regForm.confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        setLoading(true);
        try {
            const res = await register(regForm);
            showToast(`Account created! Welcome, ${res.user.name}`);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleForgot = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.forgotPassword(forgotEmail);
            showToast(res.message);
            setMode('login');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-10 sm:py-16">
            <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 bg-navy text-white p-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-gold text-[11px] font-semibold uppercase tracking-wider">
                            NV Fashion Account
                        </span>
                        <h1 className="font-heading text-2xl sm:text-3xl font-bold">
                            {mode === 'register'
                                ? 'Create Your Account'
                                : mode === 'forgot'
                                ? 'Reset Password'
                                : 'Welcome Back'}
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                            Access your saved delivery addresses, wishlist sync, order tracking, and exclusive
                            member coupons.
                        </p>
                    </div>
                    <p className="text-[11px] text-gray-400">
                        Protected with bcrypt encryption &amp; JWT authentication.
                    </p>
                </div>

                <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
                    {mode !== 'forgot' && (
                        <div className="flex gap-2 bg-ivory p-1 rounded-xl border border-border">
                            <button
                                type="button"
                                onClick={() => setMode('login')}
                                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
                                    mode === 'login' ? 'bg-navy text-white' : 'text-charcoal'
                                }`}
                            >
                                Sign In
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('register')}
                                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
                                    mode === 'register' ? 'bg-rose text-white' : 'text-charcoal'
                                }`}
                            >
                                Create Account
                            </button>
                        </div>
                    )}

                    {mode === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-4 text-sm">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                                    <input
                                        type="email"
                                        required
                                        value={loginForm.email}
                                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                                        placeholder="you@example.com"
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Password</label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                                    <input
                                        type="password"
                                        required
                                        value={loginForm.password}
                                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                        placeholder="Enter password"
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setMode('forgot')}
                                    className="text-xs text-rose font-semibold hover:underline"
                                >
                                    Forgot Password?
                                </button>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-rose hover:bg-rose-dark text-white font-semibold transition disabled:opacity-50"
                            >
                                {loading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>
                    )}

                    {mode === 'register' && (
                        <form onSubmit={handleRegister} className="space-y-3.5 text-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Full Name *</label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                                        <input
                                            required
                                            value={regForm.name}
                                            onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                                            placeholder="Priya Nair"
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-ivory"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
                                    <div className="relative">
                                        <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                                        <input
                                            required
                                            maxLength={10}
                                            value={regForm.phone}
                                            onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                                            placeholder="9876543210"
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-ivory"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Email Address *</label>
                                <input
                                    type="email"
                                    required
                                    value={regForm.email}
                                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                                    placeholder="priya@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Password *</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={regForm.password}
                                        onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                                        placeholder="Min 6 characters"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Confirm Password *</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={regForm.confirmPassword}
                                        onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                                        placeholder="Re-enter password"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-rose hover:bg-rose-dark text-white font-semibold transition disabled:opacity-50"
                            >
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </form>
                    )}

                    {mode === 'forgot' && (
                        <form onSubmit={handleForgot} className="space-y-4 text-sm">
                            <p className="text-xs text-gray-600">
                                Enter your registered email address to receive password reset instructions.
                            </p>
                            <input
                                type="email"
                                required
                                value={forgotEmail}
                                onChange={(e) => setForgotEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                            />
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setMode('login')}
                                    className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold"
                                >
                                    Send Reset Link
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
