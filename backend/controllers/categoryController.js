const Category = require('../models/Category');

async function getCategories(req, res, next) {
    try {
        const categories = await Category.find({ isActive: true })
            .sort({ displayOrder: 1, name: 1 })
            .lean();
        res.status(200).json({ success: true, categories });
    } catch (err) {
        next(err);
    }
}

module.exports = { getCategories };
