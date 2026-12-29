import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE, formatINR, optimizeCloudinaryUrl } from '../utils/format';

export default function ComparePage() {
    const { compareList, toggleCompare, clearCompare, addToCart } = useCart();

    if (compareList.length === 0) {
        return (
            <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                <h1 className="font-heading text-2xl font-bold text-charcoal">No Products to Compare</h1>
                <p className="text-sm text-gray-500">
                    Open any product and click &ldquo;Compare&rdquo; to compare up to 3 items side by side.
                </p>
                <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 rounded-xl bg-rose text-white text-sm font-semibold"
                >
                    Browse Products
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-8 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl font-bold text-charcoal">
                    Compare Products ({compareList.length}/3)
                </h1>
                <button
                    onClick={clearCompare}
                    className="text-xs font-semibold text-danger hover:underline"
                >
                    Clear All
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-border overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[600px]">
                    <thead>
                        <tr className="border-b border-border">
                            <th className="p-4 w-40 text-gray-500 font-semibold">Feature</th>
                            {compareList.map((p) => (
                                <th key={p._id} className="p-4 align-top">
                                    <div className="space-y-2">
                                        <img
                                            src={optimizeCloudinaryUrl(p.images?.[0]?.url || FALLBACK_IMAGE, 300)}
                                            alt={p.name}
                                            className="w-28 h-36 object-cover rounded-xl bg-softgray"
                                        />
                                        <Link
                                            to={`/product/${p.slug || p._id}`}
                                            className="block font-heading font-bold text-charcoal hover:text-rose"
                                        >
                                            {p.name}
                                        </Link>
                                        <button
                                            onClick={() => toggleCompare(p)}
                                            className="inline-flex items-center gap-1 text-[11px] text-danger"
                                        >
                                            <Trash2 className="w-3 h-3" /> Remove
                                        </button>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Brand</td>
                            {compareList.map((p) => <td key={p._id} className="p-4">{p.brand}</td>)}
                        </tr>
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Price</td>
                            {compareList.map((p) => (
                                <td key={p._id} className="p-4 font-bold text-navy">
                                    {formatINR(p.price)}{' '}
                                    {p.mrp > p.price && (
                                        <span className="text-xs text-gray-400 line-through font-normal">
                                            {formatINR(p.mrp)}
                                        </span>
                                    )}
                                </td>
                            ))}
                        </tr>
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Rating</td>
                            {compareList.map((p) => (
                                <td key={p._id} className="p-4">
                                    <span className="inline-flex items-center gap-1 font-semibold">
                                        <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                                        {Number(p.rating || 4.5).toFixed(1)}
                                    </span>
                                </td>
                            ))}
                        </tr>
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Sizes</td>
                            {compareList.map((p) => <td key={p._id} className="p-4">{(p.sizes || []).join(', ')}</td>)}
                        </tr>
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Fabric</td>
                            {compareList.map((p) => (
                                <td key={p._id} className="p-4">{p.specifications?.fabric || 'Premium Blend'}</td>
                            ))}
                        </tr>
                        <tr>
                            <td className="p-4 font-semibold text-gray-500">Action</td>
                            {compareList.map((p) => (
                                <td key={p._id} className="p-4">
                                    <button
                                        disabled={p.stock <= 0}
                                        onClick={() => addToCart(p, p.sizes?.[0] || 'M', p.colors?.[0] || 'Classic', 1)}
                                        className="px-4 py-2 rounded-lg bg-rose text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                                    </button>
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
