import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X } from 'lucide-react';
import {
    clearAuthError,
    demoLoginUser,
    loginUser,
    registerUser
} from '../../store/slices/authSlice';
import { closeAuthModal, showToast } from '../../store/slices/uiSlice';

export default function AuthModal() {
    const dispatch = useDispatch();
    const isOpen = useSelector((s) => s.ui.authModalOpen);
    const defaultTab = useSelector((s) => s.ui.authModalTab);
    const { loading, error } = useSelector((s) => s.auth);

    const [tab, setTab] = useState(defaultTab || 'login');
    const [loginForm, setLoginForm] = useState({ email: '', password: '' });
    const [regForm, setRegForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        city: 'Mumbai'
    });

    useEffect(() => {
        setTab(defaultTab || 'login');
        dispatch(clearAuthError());
    }, [defaultTab, isOpen, dispatch]);

    if (!isOpen) return null;

    const handleClose = () => dispatch(closeAuthModal());

    const handleLogin = async (e) => {
        e.preventDefault();
        const res = await dispatch(loginUser(loginForm));
        if (loginUser.fulfilled.match(res)) {
            dispatch(showToast(`Welcome back, ${res.payload.user.name}!`));
            handleClose();
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const res = await dispatch(registerUser(regForm));
        if (registerUser.fulfilled.match(res)) {
            dispatch(showToast(`Account created! Welcome, ${res.payload.user.name}`));
            handleClose();
        }
    };

    const handleDemo = async () => {
        const res = await dispatch(demoLoginUser());
        if (demoLoginUser.fulfilled.match(res)) {
            dispatch(showToast(`Signed in as ${res.payload.user.name}`));
            handleClose();
        }
    };

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-12"
            >
                {/* Left Brand Panel */}
                <div className="md:col-span-5 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white p-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-2">
                        <span className="inline-block px-2.5 py-0.5 rounded bg-coral-500 text-[10px] font-bold uppercase tracking-wider">
                            NV Fashion Account
                        </span>
                        <h3 className="text-2xl font-extrabold leading-snug">
                            {tab === 'login' ? 'Welcome Back!' : 'Create Your Account'}
                        </h3>
                        <p className="text-xs text-navy-100 leading-relaxed">
                            Access personalized recommendations, saved wishlist, and express profile
                            management across devices.
                        </p>
                    </div>
                    <div className="text-[11px] text-navy-100 space-y-1.5">
                        <p>&#10003; Synced MongoDB Customer Profile</p>
                        <p>&#10003; Curated Fashion &amp; Lifestyle Picks</p>
                        <p>&#10003; Fast Search &amp; Wishlist</p>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="md:col-span-7 p-6 sm:p-7 space-y-5 relative">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => {
                                setTab('login');
                                dispatch(clearAuthError());
                            }}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                                tab === 'login'
                                    ? 'bg-navy-900 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-navy-900'
                            }`}
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setTab('register');
                                dispatch(clearAuthError());
                            }}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                                tab === 'register'
                                    ? 'bg-navy-900 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-navy-900'
                            }`}
                        >
                            Register
                        </button>
                    </div>

                    {error && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                            {error}
                        </div>
                    )}

                    {tab === 'login' ? (
                        <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
                            <div>
                                <label className="block font-semibold text-navy-900 mb-1">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={loginForm.email}
                                    onChange={(e) =>
                                        setLoginForm({ ...loginForm, email: e.target.value })
                                    }
                                    placeholder="ananya.sharma@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-slate-300 focus:outline-none focus:border-navy-700"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-navy-900 mb-1">
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={loginForm.password}
                                    onChange={(e) =>
                                        setLoginForm({ ...loginForm, password: e.target.value })
                                    }
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-slate-300 focus:outline-none focus:border-navy-700"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold uppercase tracking-wider transition disabled:opacity-50"
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegister} className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={regForm.name}
                                        onChange={(e) =>
                                            setRegForm({ ...regForm, name: e.target.value })
                                        }
                                        placeholder="Priya Nair"
                                        className="w-full px-3 py-2 rounded-xl bg-surface border border-slate-300"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold mb-1">Mobile</label>
                                    <input
                                        type="tel"
                                        value={regForm.phone}
                                        onChange={(e) =>
                                            setRegForm({ ...regForm, phone: e.target.value })
                                        }
                                        placeholder="9876543210"
                                        className="w-full px-3 py-2 rounded-xl bg-surface border border-slate-300"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Email Address *</label>
                                <input
                                    type="email"
                                    required
                                    value={regForm.email}
                                    onChange={(e) =>
                                        setRegForm({ ...regForm, email: e.target.value })
                                    }
                                    placeholder="priya@example.com"
                                    className="w-full px-3 py-2 rounded-xl bg-surface border border-slate-300"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold mb-1">Password *</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={regForm.password}
                                        onChange={(e) =>
                                            setRegForm({ ...regForm, password: e.target.value })
                                        }
                                        placeholder="Min 6 chars"
                                        className="w-full px-3 py-2 rounded-xl bg-surface border border-slate-300"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold mb-1">City</label>
                                    <input
                                        type="text"
                                        value={regForm.city}
                                        onChange={(e) =>
                                            setRegForm({ ...regForm, city: e.target.value })
                                        }
                                        placeholder="Mumbai"
                                        className="w-full px-3 py-2 rounded-xl bg-surface border border-slate-300"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold uppercase tracking-wider transition disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Account'}
                            </button>
                        </form>
                    )}

                    <div className="pt-3 border-t border-slate-200 text-center">
                        <button
                            type="button"
                            onClick={handleDemo}
                            className="text-xs font-bold text-navy-700 hover:text-coral-600 transition"
                        >
                            Quick Demo Login (Ananya Sharma) &rarr;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
