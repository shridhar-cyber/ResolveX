
const Notification = require("../models/Notification");

const createNotification = async ({
    recipient,
    ticket = null,
    title,
    message,
    type = "GENERAL",
}) => {
    try {
        if (!recipient || !title || !message) {
            throw new Error("Recipient, title and message are required");
        }

        const notification = await Notification.create({
            recipient,
            ticket,
            title,
            message,
            type,
        });

        return notification;
    } catch (error) {
        console.error("Notification creation failed:", error.message);
        return null;
    }
};

module.exports = createNotification;
