import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function PaymentSuccessPage() {
    const [params] = useSearchParams();
    const orderId = params.get('orderId') || '';
    const amount = params.get('amount') || '';
    const method = params.get('method') || 'Online';

    return (
        <div className="max-w-xl mx-auto px-4 py-14">
            <div className="bg-white rounded-2xl border border-border p-8 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-success/10 text-success mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                </div>
                <h1 className="font-heading text-2xl font-bold text-charcoal">Payment Successful!</h1>
                <p className="text-sm text-gray-600">
                    Your payment has been verified and your order is confirmed.
                </p>
                <div className="bg-ivory rounded-xl border border-border p-4 text-xs space-y-1">
                    {orderId && (
                        <p>
                            Order ID: <strong className="font-mono text-navy text-sm">{orderId}</strong>
                        </p>
                    )}
                    <p>Method: <strong>{method}</strong></p>
                    {amount && (
                        <p>
                            Amount Paid: <strong className="text-navy">{formatINR(amount)}</strong>
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                        to="/account?tab=orders"
                        className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold"
                    >
                        Track My Order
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
