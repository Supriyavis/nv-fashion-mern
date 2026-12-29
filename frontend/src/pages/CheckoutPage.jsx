import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, QrCode, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/format';

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { items, appliedCoupon, summary, storeConfig, refreshCartAndWishlist } = useCart();
    const { showToast } = useToast();

    const [step, setStep] = useState(1);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddrId, setSelectedAddrId] = useState('');
    const [showNewAddrForm, setShowNewAddrForm] = useState(false);

    const [customerInfo, setCustomerInfo] = useState({
        fullName: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || ''
    });

    const [newAddr, setNewAddr] = useState({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        landmark: '',
        city: '',
        state: '',
        pincode: ''
    });

    const [shippingMethod, setShippingMethod] = useState('standard');
    const [paymentMethod, setPaymentMethod] = useState('RAZORPAY'); // RAZORPAY | UPI_QR | COD
    const [submitting, setSubmitting] = useState(false);

    // Order confirmation & QR states
    const [confirmedOrder, setConfirmedOrder] = useState(null);
    const [qrModalData, setQrModalData] = useState(null);

    useEffect(() => {
        api.getAddresses()
            .then((res) => {
                const list = res.addresses || [];
                setAddresses(list);
                const def = list.find((a) => a.isDefault) || list[0];
                if (def) setSelectedAddrId(def._id);
                else setShowNewAddrForm(true);
            })
            .catch(() => {});
    }, []);

    // Poll QR payment status when QR modal is open
    useEffect(() => {
        if (!qrModalData?.orderId) return;
        const interval = setInterval(async () => {
            try {
                const res = await api.getPaymentStatus(qrModalData.orderId);
                if (res.paymentStatus === 'paid') {
                    clearInterval(interval);
                    setQrModalData(null);
                    await refreshCartAndWishlist();
                    setConfirmedOrder({
                        orderId: res.orderId,
                        paymentMethod: 'UPI_QR',
                        paymentStatus: 'paid',
                        totalAmount: summary.total
                    });
                    showToast('UPI QR Payment verified!');
                }
            } catch {
                // ignore
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [qrModalData, refreshCartAndWishlist, showToast, summary.total]);

    const selectedAddress = addresses.find((a) => a._id === selectedAddrId) || null;
    const expressCharge = shippingMethod === 'express' ? 149 : 0;
    const finalTotal = (summary.total || 0) + expressCharge;

    const handleSaveAddress = async (e) => {
        e.preventDefault();
        try {
            const res = await api.createAddress({
                ...newAddr,
                isDefault: addresses.length === 0
            });
            setAddresses((prev) => [res.address, ...prev]);
            setSelectedAddrId(res.address._id);
            setShowNewAddrForm(false);
            showToast('Delivery address saved');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const getShippingPayload = () => ({
        fullName: selectedAddress?.fullName || customerInfo.fullName,
        phone: selectedAddress?.phone || customerInfo.phone,
        email: customerInfo.email,
        street: selectedAddress?.street || '',
        landmark: selectedAddress?.landmark || '',
        city: selectedAddress?.city || '',
        state: selectedAddress?.state || '',
        pincode: selectedAddress?.pincode || ''
    });

    const launchRazorpayCheckout = (payRes) => {
        if (!window.Razorpay) {
            showToast('Razorpay SDK failed to load. Check internet connection.', 'error');
            return;
        }

        const options = {
            key: payRes.keyId,
            amount: payRes.amount,
            currency: payRes.currency || 'INR',
            name: storeConfig.storeName || 'NV Fashion',
            description: `Order ${payRes.orderId}`,
            order_id: payRes.razorpayOrderId,
            prefill: {
                name: customerInfo.fullName,
                email: customerInfo.email,
                contact: customerInfo.phone
            },
            theme: { color: '#17243A' },
            handler: async (response) => {
                try {
                    const verifyRes = await api.verifyPayment({
                        orderId: payRes.orderId,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    });
                    await refreshCartAndWishlist();
                    setConfirmedOrder(verifyRes.order);
                    showToast('Payment verified & Order confirmed!');
                } catch (err) {
                    showToast(err.message || 'Payment verification failed', 'error');
                }
            },
            modal: {
                ondismiss: () => {
                    showToast('Payment cancelled. You can retry from My Orders.', 'info');
                }
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (resp) => {
            showToast(resp.error?.description || 'Payment failed. Please try again.', 'error');
        });
        rzp.open();
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            showToast('Please select or add a delivery address', 'error');
            setStep(2);
            return;
        }

        setSubmitting(true);
        const payload = {
            items: items.map((i) => ({
                productId: i.product._id,
                size: i.size,
                color: i.color || 'Classic',
                qty: i.qty
            })),
            shippingAddress: getShippingPayload(),
            shippingMethod,
            couponCode: appliedCoupon?.code || null
        };

        try {
            if (paymentMethod === 'COD') {
                const res = await api.placeCodOrder(payload);
                await refreshCartAndWishlist();
                setConfirmedOrder(res.order);
                showToast(`Order ${res.order.orderId} placed (Cash on Delivery)!`);
            } else {
                const payRes = await api.createPaymentOrder({
                    ...payload,
                    paymentMethod
                });

                if (payRes.qrLimitationNote) {
                    showToast(payRes.qrLimitationNote, 'info');
                }

                if (payRes.paymentMethod === 'UPI_QR' && payRes.qrCode?.imageUrl) {
                    setQrModalData({
                        orderId: payRes.orderId,
                        imageUrl: payRes.qrCode.imageUrl,
                        expiresAt: payRes.qrCode.expiresAt
                    });
                } else {
                    launchRazorpayCheckout(payRes);
                }
            }
        } catch (err) {
            showToast(err.message || 'Checkout failed', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    if (confirmedOrder) {
        return (
            <div className="max-w-xl mx-auto px-4 py-14">
                <div className="bg-white rounded-2xl border border-border p-8 text-center space-y-4 shadow-sm">
                    <div className="w-16 h-16 rounded-full bg-success/10 text-success mx-auto flex items-center justify-center">
                        <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h1 className="font-heading text-2xl font-bold text-charcoal">Order Confirmed!</h1>
                    <p className="text-sm text-gray-600">
                        Thank you for shopping with NV Fashion. Your order has been recorded securely.
                    </p>
                    <div className="bg-ivory rounded-xl border border-border p-4 text-xs space-y-1">
                        <p>
                            Order ID: <strong className="font-mono text-navy text-sm">{confirmedOrder.orderId}</strong>
                        </p>
                        <p>
                            Payment Method: <strong>{confirmedOrder.paymentMethod}</strong> &bull; Status:{' '}
                            <strong className="uppercase">{confirmedOrder.paymentStatus}</strong>
                        </p>
                        <p>
                            Total Amount: <strong className="text-navy">{formatINR(confirmedOrder.totalAmount)}</strong>
                        </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <Link
                            to="/account?tab=orders"
                            className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold"
                        >
                            View &amp; Track Order
                        </Link>
                        <Link
                            to="/shop"
                            className="px-5 py-2.5 rounded-xl border border-border text-charcoal text-xs font-semibold hover:bg-ivory"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                <h1 className="font-heading text-xl font-bold">Your bag is empty</h1>
                <button
                    onClick={() => navigate('/shop')}
                    className="px-6 py-2.5 rounded-xl bg-rose text-white text-sm font-semibold"
                >
                    Explore Store
                </button>
            </div>
        );
    }

    const stepsList = [
        'Customer Info',
        'Delivery Address',
        'Shipping Method',
        'Payment Method',
        'Review & Confirm'
    ];

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 space-y-6">
            {/* Step Progress Indicator */}
            <div className="bg-white rounded-2xl border border-border p-4 overflow-x-auto no-scrollbar">
                <div className="flex items-center justify-between min-w-[540px] gap-2">
                    {stepsList.map((label, idx) => {
                        const sNum = idx + 1;
                        const active = step === sNum;
                        const done = step > sNum;
                        return (
                            <button
                                key={label}
                                type="button"
                                onClick={() => sNum < step && setStep(sNum)}
                                className={`flex items-center gap-2 text-xs font-semibold ${
                                    active ? 'text-rose' : done ? 'text-success' : 'text-gray-400'
                                }`}
                            >
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                                        active
                                            ? 'bg-rose text-white'
                                            : done
                                            ? 'bg-success text-white'
                                            : 'bg-softgray text-gray-500'
                                    }`}
                                >
                                    {sNum}
                                </span>
                                <span>{label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Active Step Content */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-border p-5 sm:p-7 space-y-5">
                    {step === 1 && (
                        <div className="space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">
                                Step 1: Customer Information
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={customerInfo.fullName}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, fullName: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
                                    <input
                                        type="tel"
                                        required
                                        maxLength={10}
                                        value={customerInfo.phone}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold mb-1">Email Address *</label>
                                    <input
                                        type="email"
                                        required
                                        value={customerInfo.email}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                                    />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="px-6 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold"
                            >
                                Continue to Delivery Address
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="font-heading text-lg font-bold text-charcoal">
                                    Step 2: Delivery Address
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setShowNewAddrForm(!showNewAddrForm)}
                                    className="text-xs font-semibold text-rose hover:underline"
                                >
                                    {showNewAddrForm ? 'Cancel' : '+ Add New Address'}
                                </button>
                            </div>

                            {addresses.length > 0 && !showNewAddrForm && (
                                <div className="space-y-2.5">
                                    {addresses.map((addr) => (
                                        <label
                                            key={addr._id}
                                            className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${
                                                selectedAddrId === addr._id
                                                    ? 'border-navy bg-ivory'
                                                    : 'border-border'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="addr"
                                                checked={selectedAddrId === addr._id}
                                                onChange={() => setSelectedAddrId(addr._id)}
                                                className="mt-1 accent-navy"
                                            />
                                            <div className="text-xs space-y-0.5">
                                                <p className="font-bold text-charcoal">
                                                    {addr.fullName}{' '}
                                                    <span className="ml-1 px-2 py-0.5 rounded bg-white border border-border text-[10px]">
                                                        {addr.label}
                                                    </span>
                                                </p>
                                                <p className="text-gray-600">
                                                    {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                                                </p>
                                                <p className="text-gray-500">Phone: {addr.phone}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {showNewAddrForm && (
                                <form onSubmit={handleSaveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-ivory p-4 rounded-xl border border-border">
                                    <input
                                        required
                                        placeholder="Full Name *"
                                        value={newAddr.fullName}
                                        onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <input
                                        required
                                        maxLength={10}
                                        placeholder="10-Digit Mobile *"
                                        value={newAddr.phone}
                                        onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <input
                                        required
                                        placeholder="House / Flat, Street, Area *"
                                        value={newAddr.street}
                                        onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                                        className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <input
                                        required
                                        placeholder="City *"
                                        value={newAddr.city}
                                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <input
                                        required
                                        placeholder="State *"
                                        value={newAddr.state}
                                        onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <input
                                        required
                                        maxLength={6}
                                        placeholder="6-Digit Pincode *"
                                        value={newAddr.pincode}
                                        onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    />
                                    <select
                                        value={newAddr.label}
                                        onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                                        className="px-3 py-2.5 rounded-lg border border-border bg-white"
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <button
                                        type="submit"
                                        className="sm:col-span-2 py-2.5 rounded-lg bg-rose text-white font-semibold"
                                    >
                                        Save Address
                                    </button>
                                </form>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="px-5 py-2.5 rounded-xl border border-border text-xs font-semibold"
                                >
                                    Back
                                </button>
                                <button
                                    type="button"
                                    disabled={!selectedAddress}
                                    onClick={() => setStep(3)}
                                    className="px-6 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold disabled:opacity-50"
                                >
                                    Continue to Shipping
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">
                                Step 3: Shipping Method
                            </h2>
                            <div className="space-y-3 text-xs sm:text-sm">
                                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer ${shippingMethod === 'standard' ? 'border-navy bg-ivory' : 'border-border'}`}>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            checked={shippingMethod === 'standard'}
                                            onChange={() => setShippingMethod('standard')}
                                            className="accent-navy"
                                        />
                                        <div>
                                            <p className="font-bold text-charcoal">Standard Delivery (3–5 Days)</p>
                                            <p className="text-xs text-gray-500">Tracked courier across India</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-success">
                                        {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                                    </span>
                                </label>

                                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer ${shippingMethod === 'express' ? 'border-navy bg-ivory' : 'border-border'}`}>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            checked={shippingMethod === 'express'}
                                            onChange={() => setShippingMethod('express')}
                                            className="accent-navy"
                                        />
                                        <div>
                                            <p className="font-bold text-charcoal">Express Air Delivery (1–2 Days)</p>
                                            <p className="text-xs text-gray-500">Priority dispatch &amp; handling</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-navy">+{formatINR(149)}</span>
                                </label>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => setStep(2)} className="px-5 py-2.5 rounded-xl border border-border text-xs font-semibold">
                                    Back
                                </button>
                                <button onClick={() => setStep(4)} className="px-6 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold">
                                    Continue to Payment
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">
                                Step 4: Payment Method
                            </h2>
                            <div className="space-y-3 text-xs sm:text-sm">
                                <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${paymentMethod === 'RAZORPAY' ? 'border-navy bg-ivory' : 'border-border'}`}>
                                    <input
                                        type="radio"
                                        checked={paymentMethod === 'RAZORPAY'}
                                        onChange={() => setPaymentMethod('RAZORPAY')}
                                        className="mt-1 accent-navy"
                                    />
                                    <div className="flex-1">
                                        <p className="font-bold text-charcoal flex items-center gap-2">
                                            <CreditCard className="w-4 h-4 text-navy" /> Razorpay Secure Checkout (UPI, Cards, NetBanking, Wallets)
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Pay via Google Pay, PhonePe, Paytm, Visa/Mastercard/RuPay, or Net Banking.
                                        </p>
                                    </div>
                                </label>

                                <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${paymentMethod === 'UPI_QR' ? 'border-navy bg-ivory' : 'border-border'}`}>
                                    <input
                                        type="radio"
                                        checked={paymentMethod === 'UPI_QR'}
                                        onChange={() => setPaymentMethod('UPI_QR')}
                                        className="mt-1 accent-navy"
                                    />
                                    <div className="flex-1">
                                        <p className="font-bold text-charcoal flex items-center gap-2">
                                            <QrCode className="w-4 h-4 text-rose" /> Scan &amp; Pay UPI QR (Razorpay Verified)
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Generates a dynamic, single-use Razorpay QR code verified automatically by webhook.
                                        </p>
                                    </div>
                                </label>

                                <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${paymentMethod === 'COD' ? 'border-navy bg-ivory' : 'border-border'}`}>
                                    <input
                                        type="radio"
                                        checked={paymentMethod === 'COD'}
                                        onChange={() => setPaymentMethod('COD')}
                                        className="mt-1 accent-navy"
                                    />
                                    <div className="flex-1">
                                        <p className="font-bold text-charcoal flex items-center gap-2">
                                            <Wallet className="w-4 h-4 text-gold" /> Cash on Delivery (COD)
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Pay in cash or UPI upon delivery (eligible up to {formatINR(storeConfig.codMaxOrderAmount || 15000)}).
                                        </p>
                                    </div>
                                </label>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => setStep(3)} className="px-5 py-2.5 rounded-xl border border-border text-xs font-semibold">
                                    Back
                                </button>
                                <button onClick={() => setStep(5)} className="px-6 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold">
                                    Review Order
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 5 && (
                        <div className="space-y-4">
                            <h2 className="font-heading text-lg font-bold text-charcoal">
                                Step 5: Order Review &amp; Confirmation
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-ivory p-4 rounded-xl border border-border">
                                <div>
                                    <p className="font-bold text-navy flex items-center gap-1 mb-1">
                                        <MapPin className="w-3.5 h-3.5" /> Delivering To
                                    </p>
                                    <p className="font-semibold">{selectedAddress?.fullName}</p>
                                    <p className="text-gray-600">
                                        {selectedAddress?.street}, {selectedAddress?.city}, {selectedAddress?.state} - {selectedAddress?.pincode}
                                    </p>
                                    <p className="text-gray-500">Phone: {selectedAddress?.phone}</p>
                                </div>
                                <div>
                                    <p className="font-bold text-navy flex items-center gap-1 mb-1">
                                        <Truck className="w-3.5 h-3.5" /> Shipping &amp; Payment
                                    </p>
                                    <p>Method: <strong className="capitalize">{shippingMethod}</strong></p>
                                    <p>Payment: <strong>{paymentMethod}</strong></p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={() => setStep(4)} className="px-5 py-2.5 rounded-xl border border-border text-xs font-semibold">
                                    Back
                                </button>
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={handlePlaceOrder}
                                    className="flex-1 py-3.5 rounded-xl bg-rose hover:bg-rose-dark text-white text-sm font-semibold transition disabled:opacity-50"
                                >
                                    {submitting
                                        ? 'Processing...'
                                        : paymentMethod === 'COD'
                                        ? `Place COD Order (${formatINR(finalTotal)})`
                                        : `Proceed to Pay (${formatINR(finalTotal)})`}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Order Summary */}
                <div className="lg:col-span-4">
                    <div className="bg-white rounded-2xl border border-border p-5 space-y-3 sticky top-28">
                        <h3 className="font-heading text-base font-bold text-charcoal border-b border-border pb-2">
                            Order Summary ({summary.itemCount} items)
                        </h3>
                        <div className="divide-y divide-border max-h-60 overflow-y-auto text-xs">
                            {items.map((item) => (
                                <div key={item._id} className="py-2 flex justify-between gap-2">
                                    <span className="truncate">
                                        {item.product.name} ({item.size} &times; {item.qty})
                                    </span>
                                    <span className="font-semibold shrink-0">
                                        {formatINR(item.product.price * item.qty)}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="space-y-1.5 text-xs pt-2 border-t border-border">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Subtotal</span>
                                <span>{formatINR(summary.subtotal)}</span>
                            </div>
                            {summary.discount > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>Coupon ({appliedCoupon?.code})</span>
                                    <span>-{formatINR(summary.discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-500">Delivery</span>
                                <span>{summary.deliveryFee + expressCharge === 0 ? 'FREE' : formatINR(summary.deliveryFee + expressCharge)}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold text-navy pt-2 border-t border-border">
                                <span>Total</span>
                                <span>{formatINR(finalTotal)}</span>
                            </div>
                        </div>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1.5 pt-1">
                            <ShieldCheck className="w-4 h-4 text-success shrink-0" />
                            Prices and stock are verified live on server.
                        </p>
                    </div>
                </div>
            </div>

            {/* Dynamic UPI QR Code Modal */}
            {qrModalData && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
                        <h3 className="font-heading text-lg font-bold text-navy">
                            Scan &amp; Pay via UPI
                        </h3>
                        <p className="text-xs text-gray-600">
                            Order <strong>{qrModalData.orderId}</strong> &bull; Amount{' '}
                            <strong className="text-navy">{formatINR(finalTotal)}</strong>
                        </p>
                        <div className="bg-ivory p-4 rounded-xl border border-border inline-block">
                            <img
                                src={qrModalData.imageUrl}
                                alt="Razorpay UPI QR Code"
                                className="w-52 h-52 object-contain mx-auto"
                            />
                        </div>
                        <p className="text-xs text-gray-500">
                            Open GPay, PhonePe, Paytm or BHIM and scan this QR. Waiting for payment confirmation...
                        </p>
                        <button
                            type="button"
                            onClick={() => setQrModalData(null)}
                            className="w-full py-2.5 rounded-xl border border-border text-xs font-semibold"
                        >
                            Close (Check status in My Orders)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
