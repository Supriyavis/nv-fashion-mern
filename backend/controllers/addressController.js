const Address = require('../models/Address');
const { AppError } = require('../middleware/errorMiddleware');

async function getAddresses(req, res, next) {
    try {
        const addresses = await Address.find({ user: req.user._id })
            .sort({ isDefault: -1, createdAt: -1 })
            .lean();
        res.status(200).json({ success: true, addresses });
    } catch (err) {
        next(err);
    }
}

async function createAddress(req, res, next) {
    try {
        const existingCount = await Address.countDocuments({ user: req.user._id });
        const isDefault = req.body.isDefault === true || existingCount === 0;

        if (isDefault) {
            await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
        }

        const address = await Address.create({
            ...req.body,
            user: req.user._id,
            isDefault
        });

        res.status(201).json({ success: true, address });
    } catch (err) {
        next(err);
    }
}

async function updateAddress(req, res, next) {
    try {
        const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
        if (!address) return next(new AppError('Address not found.', 404));

        if (req.body.isDefault === true) {
            await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
        }

        Object.assign(address, {
            label: req.body.label || address.label,
            fullName: req.body.fullName || address.fullName,
            phone: req.body.phone || address.phone,
            street: req.body.street || address.street,
            landmark: req.body.landmark ?? address.landmark,
            city: req.body.city || address.city,
            state: req.body.state || address.state,
            pincode: req.body.pincode || address.pincode,
            isDefault: req.body.isDefault !== undefined ? req.body.isDefault : address.isDefault
        });

        await address.save();
        res.status(200).json({ success: true, address });
    } catch (err) {
        next(err);
    }
}

async function deleteAddress(req, res, next) {
    try {
        const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!address) return next(new AppError('Address not found.', 404));

        if (address.isDefault) {
            const nextAddr = await Address.findOne({ user: req.user._id }).sort({ createdAt: -1 });
            if (nextAddr) {
                nextAddr.isDefault = true;
                await nextAddr.save();
            }
        }

        res.status(200).json({ success: true, deletedId: req.params.id });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getAddresses,
    createAddress,
    updateAddress,
    deleteAddress
};
