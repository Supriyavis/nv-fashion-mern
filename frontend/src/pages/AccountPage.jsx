import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, Lock, LogOut, MapPin, Package, Printer, Trash2, User } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import { formatDate, formatINR } from '../utils/format';

export default function AccountPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user, logout, setUser } = useAuth();
    const { wishlist } = useCart();
    const { showToast } = useToast();

    const activeTab = searchParams.get('tab') || 'profile';
    const [orders, setOrders] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
    const [addrForm, setAddrForm] = useState({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        pincode: ''
    });

    useEffect(() => {
        api.getMyOrders().then((res) => setOrders(res.orders || [])).catch(() => {});
        api.getAddresses().then((res) => setAddresses(res.addresses || [])).catch(() => {});
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await api.updateProfile(profileForm);
            setUser(res.user);
            showToast('Profile updated successfully');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        try {
            await api.changePassword(pwdForm);
            setPwdForm({ currentPassword: '', newPassword: '' });
            showToast('Password changed successfully');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            const res = await api.createAddress(addrForm);
            setAddresses((prev) => [res.address, ...prev]);
            setAddrForm({ ...addrForm, street: '', city: '', state: '', pincode: '' });
            showToast('Address added');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeleteAddress = async (id) => {
        try {
            await api.deleteAddress(id);
            setAddresses((prev) => prev.filter((a) => a._id !== id));
            showToast('Address deleted');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleCancelOrder = async (orderId) => {
        try {
            const res = await api.cancelOrder(orderId, 'Cancelled by customer');
            setOrders((prev) => prev.map((o) => (o.orderId === orderId ? res.order : o)));
            setSelectedOrder(res.order);
            showToast(`Order ${orderId} cancelled`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
        showToast('Logged out successfully');
    };

    const tabs = [
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
        { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
        { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
        { id: 'security', label: 'Change Password', icon: Lock }
    ];

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Sidebar */}
                <aside className="lg:col-span-3 space-y-3">
                    <div className="bg-white rounded-2xl border border-border p-4 space-y-1">
                        <div className="pb-3 mb-2 border-b border-border">
                            <p className="font-heading font-bold text-base text-charcoal">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-gold-light text-gold text-[10px] font-bold uppercase">
                                {user?.tier || 'Gold Member'}
                            </span>
                        </div>

                        {tabs.map((t) => {
                            const Icon = t.icon;
                            const active = activeTab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    onClick={() => setSearchParams({ tab: t.id })}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                                        active
                                            ? 'bg-navy text-white'
                                            : 'text-charcoal hover:bg-ivory'
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {t.label}
                                </button>
                            );
                        })}

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-danger hover:bg-red-50 transition mt-2"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="lg:col-span-9">
                    {activeTab === 'profile' && (
                        <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">Edit Profile</h2>
                            <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm max-w-xl">
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                                    <input
                                        required
                                        value={profileForm.name}
                                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Mobile Number</label>
                                    <input
                                        required
                                        maxLength={10}
                                        value={profileForm.phone}
                                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 rounded-xl bg-rose text-white text-xs font-semibold"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="space-y-4">
                            <div className="bg-white rounded-2xl border border-border p-5">
                                <h2 className="font-heading text-lg font-bold text-charcoal mb-4">
                                    My Orders
                                </h2>
                                {orders.length === 0 ? (
                                    <p className="text-sm text-gray-500 py-6 text-center">
                                        You haven&apos;t placed any orders yet.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {orders.map((ord) => (
                                            <div
                                                key={ord._id}
                                                className="p-4 rounded-xl border border-border bg-ivory flex flex-wrap items-center justify-between gap-3 text-xs"
                                            >
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono font-bold text-navy text-sm">
                                                            {ord.orderId}
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded-full bg-white border border-border font-semibold">
                                                            {ord.orderStatus}
                                                        </span>
                                                        <span className="text-gray-500">
                                                            {ord.paymentMethod} ({ord.paymentStatus})
                                                        </span>
                                                    </div>
                                                    <p className="text-charcoal font-medium">
                                                        {ord.items.map((i) => `${i.name} (${i.size} × ${i.qty})`).join(', ')}
                                                    </p>
                                                    <p className="text-gray-500">
                                                        {formatDate(ord.createdAt)} &bull;{' '}
                                                        <strong className="text-navy">{formatINR(ord.totalAmount)}</strong>
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => setSelectedOrder(ord)}
                                                    className="px-4 py-2 rounded-lg bg-navy text-white font-semibold"
                                                >
                                                    Track &amp; Invoice
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {selectedOrder && (
                                <div className="bg-white rounded-2xl border border-border p-6 space-y-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                                        <div>
                                            <h3 className="font-heading font-bold text-base">
                                                Order {selectedOrder.orderId}
                                            </h3>
                                            <p className="text-xs text-gray-500">
                                                Status: <strong>{selectedOrder.orderStatus}</strong> &bull; Payment:{' '}
                                                <strong>{selectedOrder.paymentStatus}</strong>
                                            </p>
                                        </div>
                                        <div className="flex gap-2 no-print">
                                            <button
                                                onClick={() => window.print()}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold"
                                            >
                                                <Printer className="w-3.5 h-3.5" /> Print Invoice
                                            </button>
                                            {['Placed', 'Confirmed', 'Processing'].includes(selectedOrder.orderStatus) && (
                                                <button
                                                    onClick={() => handleCancelOrder(selectedOrder.orderId)}
                                                    className="px-3 py-1.5 rounded-lg bg-danger text-white text-xs font-semibold"
                                                >
                                                    Cancel Order
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Tracking Timeline */}
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold uppercase text-gray-500">Order Timeline</p>
                                        <div className="space-y-2">
                                            {(selectedOrder.statusHistory || []).map((h, i) => (
                                                <div key={i} className="flex items-start gap-2.5 text-xs">
                                                    <span className="w-2 h-2 rounded-full bg-rose mt-1.5 shrink-0" />
                                                    <div>
                                                        <p className="font-semibold text-charcoal">{h.status}</p>
                                                        <p className="text-gray-500">{h.note} &bull; {formatDate(h.timestamp)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'addresses' && (
                        <div className="bg-white rounded-2xl border border-border p-6 space-y-6">
                            <h2 className="font-heading text-lg font-bold text-charcoal">Saved Addresses</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {addresses.map((addr) => (
                                    <div key={addr._id} className="p-4 rounded-xl border border-border bg-ivory text-xs space-y-1">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-charcoal">
                                                {addr.fullName} ({addr.label})
                                            </span>
                                            <button
                                                onClick={() => handleDeleteAddress(addr._id)}
                                                className="text-danger"
                                                aria-label="Delete address"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <p className="text-gray-600">
                                            {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                                        </p>
                                        <p className="text-gray-500">Phone: {addr.phone}</p>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-4 border-t border-border">
                                <input required placeholder="Full Name *" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <input required maxLength={10} placeholder="10-Digit Mobile *" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <input required placeholder="Street / Flat / Area *" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <input required placeholder="City *" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <input required placeholder="State *" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <input required maxLength={6} placeholder="Pincode *" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-ivory" />
                                <button type="submit" className="px-5 py-2.5 rounded-lg bg-navy text-white font-semibold">
                                    Add New Address
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'wishlist' && (
                        <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">
                                My Wishlist ({wishlist.length})
                            </h2>
                            {wishlist.length === 0 ? (
                                <p className="text-sm text-gray-500 py-8 text-center">
                                    Your wishlist is empty. Tap the heart icon on any product to save it here.
                                </p>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {wishlist.map((p) => (
                                        <ProductCard key={p._id} product={p} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="bg-white rounded-2xl border border-border p-6 space-y-4 max-w-md">
                            <h2 className="font-heading text-lg font-bold text-charcoal">Change Password</h2>
                            <form onSubmit={handleChangePassword} className="space-y-3 text-sm">
                                <input
                                    type="password"
                                    required
                                    placeholder="Current Password"
                                    value={pwdForm.currentPassword}
                                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    placeholder="New Password (min 6 chars)"
                                    value={pwdForm.newPassword}
                                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                />
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold"
                                >
                                    Update Password
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
