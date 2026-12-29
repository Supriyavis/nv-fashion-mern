import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export default function PaymentFailurePage() {
    const [params] = useSearchParams();
    const reason = params.get('reason') || 'The payment was declined or cancelled before completion.';

    return (
        <div className="max-w-xl mx-auto px-4 py-14">
            <div className="bg-white rounded-2xl border border-border p-8 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-danger/10 text-danger mx-auto flex items-center justify-center">
                    <AlertCircle className="w-9 h-9" />
                </div>
                <h1 className="font-heading text-2xl font-bold text-charcoal">Payment Failed</h1>
                <p className="text-sm text-gray-600">{reason}</p>
                <p className="text-xs text-gray-500">
                    If any amount was debited, it will be automatically refunded by your bank within 5–7 business days.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                        to="/checkout"
                        className="px-5 py-2.5 rounded-xl bg-rose text-white text-xs font-semibold"
                    >
                        Retry Checkout
                    </Link>
                    <Link
                        to="/cart"
                        className="px-5 py-2.5 rounded-xl border border-border text-charcoal text-xs font-semibold hover:bg-ivory"
                    >
                        Back to Bag
                    </Link>
                </div>
            </div>
        </div>
    );
}
