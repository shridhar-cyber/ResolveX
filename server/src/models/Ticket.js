
const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
    {
        ticketNumber: {
            type: String,
            unique: true,
            trim: true,
        },

        title: {
            type: String,
            required: [true, "Ticket title is required"],
            trim: true,
            minlength: 5,
            maxlength: 120,
        },

        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            minlength: 10,
            maxlength: 5000,
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Hardware",
                "Software",
                "Network",
                "Account Access",
                "Other",
            ],
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Critical"],
            default: "Medium",
        },

        status: {
            type: String,
            enum: [
                "Open",
                "Assigned",
                "In Progress",
                "Resolved",
                "Closed",
                "Reopened",
            ],
            default: "Open",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        dueAt: {
            type: Date,
            default: null,
        },

        resolvedAt: {
            type: Date,
            default: null,
        },

        closedAt: {
            type: Date,
            default: null,
        },

        resolutionDetails: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

ticketSchema.index({ createdBy: 1, status: 1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ priority: 1, createdAt: -1 });

const Ticket = mongoose.model("Ticket", ticketSchema);

module.exports = Ticket;
