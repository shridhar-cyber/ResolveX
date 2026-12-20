
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        ticket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            required: true,
            index: true,
        },

        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        action: {
            type: String,
            required: true,
            enum: [
                "TICKET_CREATED",
                "TICKET_ASSIGNED",
                "STATUS_CHANGED",
                "COMMENT_ADDED",
                "TICKET_RESOLVED",
                "TICKET_REOPENED",
            ],
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    {
        timestamps: true,
    }
);

activitySchema.index({ ticket: 1, createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
