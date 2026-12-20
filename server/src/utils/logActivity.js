
const Activity = require("../models/Activity");

const logActivity = async ({
    ticket,
    actor,
    action,
    description,
    metadata = {},
}) => {
    try {
        await Activity.create({
            ticket,
            actor,
            action,
            description,
            metadata,
        });
    } catch (error) {
        // Logging failure should not interrupt the main operation.
        console.error("Activity logging failed:", error.message);
    }
};

module.exports = logActivity;
