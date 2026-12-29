const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
            index: true
        },
        action: {
            type: String,
            enum: ['initial_seed', 'restock', 'order_deduct', 'cancel_restore', 'return_restore', 'manual_adjust'],
            required: true
        },
        delta: { type: Number, required: true },
        previousStock: { type: Number, required: true, min: 0 },
        newStock: { type: Number, required: true, min: 0 },
        referenceId: { type: String, default: '' }, // e.g., Order ID
        note: { type: String, default: '' },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);
