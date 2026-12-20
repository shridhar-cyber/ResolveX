
const Notification = require("../models/Notification");

// Get logged-in user's notifications
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user._id,
        })
            .populate("ticket", "ticketNumber title")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            data: { notifications },
        });
    } catch (error) {
        console.error("Get notifications error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve notifications",
        });
    }
};

// Mark a notification as read
const markNotificationAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            recipient: req.user._id,
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            data: { notification },
        });
    } catch (error) {
        console.error("Mark notification read error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification",
        });
    }
};

module.exports = {
    getNotifications,
    markNotificationAsRead,
};
