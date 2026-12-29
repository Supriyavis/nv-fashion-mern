import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
            <p className="font-heading text-6xl font-bold text-navy">404</p>
            <h1 className="font-heading text-2xl font-bold text-charcoal">Page Not Found</h1>
            <p className="text-sm text-gray-500">
                The page you are looking for might have been moved or does not exist.
            </p>
            <div className="flex justify-center gap-3 pt-2">
                <Link
                    to="/"
                    className="px-6 py-2.5 rounded-xl bg-rose text-white text-xs font-semibold hover:bg-rose-dark transition"
                >
                    Back to Home
                </Link>
                <Link
                    to="/shop"
                    className="px-6 py-2.5 rounded-xl border border-navy text-navy text-xs font-semibold hover:bg-ivory transition"
                >
                    Browse All Products
                </Link>
            </div>
        </div>
    );
}
