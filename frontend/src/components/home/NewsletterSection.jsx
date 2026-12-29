import { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { storeService } from '../../services/storeService';

export default function NewsletterSection() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;
        setLoading(true);
        setStatus({ type: '', message: '' });
        try {
            const res = await storeService.subscribeNewsletter(email.trim());
            setStatus({ type: 'success', message: res.message });
            setEmail('');
        } catch (err) {
            setStatus({
                type: 'error',
                message: err.response?.data?.error || 'Could not subscribe right now.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-10">
            <div className="rounded-3xl bg-gradient-to-r from-navy-50 via-white to-coral-50 border border-navy-100 p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-coral-600">
                        <Mail className="w-3.5 h-3.5" />
                        NV Fashion Insider
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
                        Get Early Access to New Drops &amp; Exclusive Offers
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                        Join our style newsletter for weekly lookbooks, curated wardrobe edits, and
                        priority notifications on seasonal arrivals.
                    </p>
                </div>

                <div className="lg:col-span-5">
                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-navy-900 focus:outline-none focus:border-navy-700"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-bold transition disabled:opacity-50 shrink-0"
                        >
                            {loading ? 'Subscribing...' : 'Subscribe'}
                        </button>
                    </form>

                    {status.message && (
                        <p
                            className={`mt-2.5 text-xs font-semibold flex items-center gap-1.5 ${
                                status.type === 'success' ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                        >
                            {status.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
                            <span>{status.message}</span>
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
