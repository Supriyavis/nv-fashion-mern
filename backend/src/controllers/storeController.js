const StoreConfig = require('../models/StoreConfig');
const NewsletterSubscriber = require('../models/Newsletter');

async function getStoreConfig(req, res, next) {
    try {
        let config = await StoreConfig.findOne({ key: 'default' }).lean();
        if (!config) {
            config = {
                storeName: 'NV Fashion',
                domainName: 'nvfashion.com',
                supportEmail: 'support@nvfashion.com',
                freeShippingThreshold: 1999,
                announcementText:
                    'Mega Lifestyle & Fashion Sale Live — Extra 15% Off on New Arrivals | Free Pan-India Delivery above ₹1,999'
            };
        }
        res.json({ store: config });
    } catch (err) {
        next(err);
    }
}

async function subscribeNewsletter(req, res, next) {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: 'Please enter a valid email address.' });
        }

        await NewsletterSubscriber.updateOne(
            { email },
            { $setOnInsert: { email } },
            { upsert: true }
        );

        res.status(201).json({
            subscribed: true,
            email,
            message: 'Welcome to NV Fashion Insider! You are subscribed.'
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getStoreConfig,
    subscribeNewsletter
};
