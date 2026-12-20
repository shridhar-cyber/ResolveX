
const Activity = require("../models/Activity");
const Ticket = require("../models/Ticket");

// Get activity history for a ticket
const getTicketActivities = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.ticketId);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Employees can view their own ticket activity
        if (
            req.user.role === "employee" &&
            ticket.createdBy.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only view activity for your own tickets",
            });
        }

        // Agents can view activity for assigned tickets
        if (
            req.user.role === "agent" &&
            ticket.assignedTo?.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only view activity for tickets assigned to you",
            });
        }

        const activities = await Activity.find({
            ticket: ticket._id,
        })
            .populate("actor", "name email role")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            count: activities.length,
            data: { activities },
        });

    } catch (error) {
        console.error("Get ticket activities error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve ticket activities",
        });
    }
};

module.exports = {
    getTicketActivities,
};
