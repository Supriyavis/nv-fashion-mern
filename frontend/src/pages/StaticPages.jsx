import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';

function PolicyLayout({ title, subtitle, children }) {
    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
            <div className="bg-white rounded-2xl border border-border p-6 sm:p-10 space-y-5">
                <div className="border-b border-border pb-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold">{subtitle}</p>
                    <h1 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal mt-1">{title}</h1>
                </div>
                <div className="text-xs sm:text-sm text-gray-600 leading-relaxed space-y-4">
                    {children}
                </div>
            </div>
        </div>
    );
}

export function AboutPage() {
    return (
        <PolicyLayout title="About NV Fashion" subtitle="Our Story">
            <p>
                NV Fashion is a modern Indian apparel marketplace bringing together heritage handlooms,
                contemporary Men&apos;s &amp; Women&apos;s collections, and our signature Winter Collection.
            </p>
            <p>
                Headquartered in Mumbai&apos;s Kala Ghoda Heritage Precinct, every garment is curated for
                fabric authenticity, clean tailoring, and lasting comfort.
            </p>
        </PolicyLayout>
    );
}

export function ContactPage() {
    const { showToast } = useToast();
    const [sent, setSent] = useState(false);

    return (
        <PolicyLayout title="Contact Us" subtitle="Customer Care">
            <p>Have a question about sizing, orders, or bulk inquiries? Reach out to our studio team.</p>
            {sent ? (
                <p className="p-4 rounded-xl bg-success/10 text-success font-semibold">
                    Thank you! Our support team will respond within 24 hours.
                </p>
            ) : (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setSent(true);
                        showToast('Message sent to NV Fashion Support');
                    }}
                    className="space-y-3 max-w-lg"
                >
                    <input required placeholder="Your Name" className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory" />
                    <input required type="email" placeholder="Your Email" className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory" />
                    <textarea required rows={4} placeholder="How can we help?" className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory" />
                    <button type="submit" className="px-6 py-2.5 rounded-xl bg-rose text-white font-semibold">
                        Send Message
                    </button>
                </form>
            )}
        </PolicyLayout>
    );
}

export function FaqPage() {
    const faqs = [
        { q: 'How can I track my order?', a: 'Sign in and visit My Account -> My Orders to view live 5-step order tracking.' },
        { q: 'Is Cash on Delivery (COD) available?', a: 'Yes, COD is available across India for eligible orders up to ₹15,000.' },
        { q: 'How do I pay via UPI QR?', a: 'Select Scan & Pay UPI QR or Razorpay Checkout at Step 4 of Checkout for instant verified payment.' },
        { q: 'What is your return window?', a: 'Unworn items with original tags can be returned within 7 days of delivery.' }
    ];
    return (
        <PolicyLayout title="Frequently Asked Questions" subtitle="Help Center">
            <div className="space-y-4">
                {faqs.map((f, i) => (
                    <div key={i} className="p-4 rounded-xl bg-ivory border border-border">
                        <p className="font-semibold text-charcoal">{f.q}</p>
                        <p className="mt-1 text-gray-600">{f.a}</p>
                    </div>
                ))}
            </div>
        </PolicyLayout>
    );
}

export function PrivacyPolicyPage() {
    return (
        <PolicyLayout title="Privacy Policy" subtitle="Data Protection">
            <p>
                NV Fashion respects your privacy. All passwords are encrypted using bcrypt, and online
                payments are processed securely through Razorpay. We never store your card numbers, CVV,
                or UPI PINs.
            </p>
        </PolicyLayout>
    );
}

export function TermsPage() {
    return (
        <PolicyLayout title="Terms & Conditions" subtitle="Legal">
            <p>
                By placing an order on NV Fashion, you agree to provide accurate delivery details and
                comply with our shipping, cancellation, and return policies. All prices are inclusive of
                applicable GST.
            </p>
        </PolicyLayout>
    );
}

export function ShippingPolicyPage() {
    return (
        <PolicyLayout title="Shipping Policy" subtitle="Delivery">
            <p>
                Orders above ₹1,999 qualify for FREE Standard Delivery (3–5 business days). Express
                Air Delivery (1–2 business days) is available for a flat ₹149 fee.
            </p>
        </PolicyLayout>
    );
}

export function CancellationPolicyPage() {
    return (
        <PolicyLayout title="Cancellation Policy" subtitle="Orders">
            <p>
                Orders in Placed, Confirmed, or Processing status can be cancelled directly from My
                Orders. Prepaid cancellations are refunded automatically via Razorpay within 5–7 business days.
            </p>
        </PolicyLayout>
    );
}

export function ReturnPolicyPage() {
    return (
        <PolicyLayout title="Return & Refund Policy" subtitle="Returns">
            <p>
                Delivered items can be requested for return within 7 days of delivery provided tags are
                intact and garments are unworn. Refunds are processed to the original payment method.
            </p>
        </PolicyLayout>
    );
}
