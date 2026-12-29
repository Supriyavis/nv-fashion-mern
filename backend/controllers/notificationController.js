const Notification = require('../models/Notification');

async function createNotification({ userId, type = 'order', title, message, link = '/account?tab=orders' }) {
    try {
        if (!userId) return null;
        return await Notification.create({ user: userId, type, title, message, link });
    } catch {
        return null;
    }
}

async function getMyNotifications(req, res, next) {
    try {
        const notifications = await Notification.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(25)
            .lean();
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        res.status(200).json({ success: true, notifications, unreadCount });
    } catch (err) {
        next(err);
    }
}

async function markAsRead(req, res, next) {
    try {
        await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: { isRead: true } }
        );
        res.status(200).json({ success: true });
    } catch (err) {
        next(err);
    }
}

async function markAllAsRead(req, res, next) {
    try {
        await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
        res.status(200).json({ success: true });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    createNotification,
    getMyNotifications,
    markAsRead,
    markAllAsRead
};
