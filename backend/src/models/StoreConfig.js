const mongoose = require('mongoose');

const storeConfigSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, default: 'default' },
        storeName: { type: String, default: 'NV Fashion' },
        domainName: { type: String, default: 'nvfashion.com' },
        supportEmail: { type: String, default: 'support@nvfashion.com' },
        freeShippingThreshold: { type: Number, default: 1999 },
        announcementText: {
            type: String,
            default: 'Mega Lifestyle & Fashion Sale Live — Extra 15% Off on New Arrivals | Free Pan-India Delivery above ₹1,999'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.models.StoreConfig || mongoose.model('StoreConfig', storeConfigSchema, 'store_configs');
