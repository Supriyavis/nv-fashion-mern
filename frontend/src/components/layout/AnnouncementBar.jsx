import { Sparkles, Truck } from 'lucide-react';

export default function AnnouncementBar({ text }) {
    return (
        <div className="bg-navy-950 text-white text-[11px] sm:text-xs py-2 px-4 border-b border-navy-800">
            <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-medium">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-coral-500 text-white text-[10px] font-bold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3" />
                        Season Sale
                    </span>
                    <span className="text-slate-200">
                        {text ||
                            'Mega Lifestyle & Fashion Sale Live — Extra Savings on New Arrivals'}
                    </span>
                </div>
                <div className="hidden md:flex items-center gap-1.5 text-navy-100 font-medium">
                    <Truck className="w-3.5 h-3.5 text-coral-400" />
                    <span>Free Pan-India Express Delivery on orders above ₹1,999</span>
                </div>
            </div>
        </div>
    );
}
