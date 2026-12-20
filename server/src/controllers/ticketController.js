
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const generateTicketNumber = require("../utils/generateTicketNumber");
const logActivity = require("../utils/logActivity");
const createNotification = require("../utils/createNotification");

// Create a new ticket
const createTicket = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            priority,
        } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Title, description and category are required",
            });
        }

        const slaHours = {
            Critical: 4,
            High: 8,
            Medium: 24,
            Low: 48,
        };

        const selectedPriority = priority || "Medium";

        const dueAt = new Date(
            Date.now() + slaHours[selectedPriority] * 60 * 60 * 1000
        );



        const ticketNumber = await generateTicketNumber();

        const ticket = await Ticket.create({
            ticketNumber,
            title,
            description,
            category,
            priority: selectedPriority,
            dueAt,
            createdBy: req.user._id,
        });

        await logActivity({
            ticket: ticket._id,
            actor: req.user._id,
            action: "TICKET_CREATED",
            description: `Ticket ${ticket.ticketNumber} was created`,
            metadata: {
                ticketNumber: ticket.ticketNumber,
                priority: ticket.priority,
                category: ticket.category,
            },
        });
        const admins = await User.find({
            role: "admin",
            isActive: true,
        }).select("_id");

        await Promise.all(
            admins.map((admin) =>
                createNotification({
                    recipient: admin._id,
                    ticket: ticket._id,
                    title: "New support ticket",
                    message: `Ticket ${ticket.ticketNumber} requires attention.`,
                    type: "TICKET_CREATED",
                })
            )
        );

        

        return res.status(201).json({
            success: true,
            message: "Ticket created successfully",
            data: { ticket },
        });

    } catch (error) {
        console.error("Create ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create ticket",
        });
    }
};

// Get tickets based on user role
const getTickets = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "employee") {
            filter.createdBy = req.user._id;
        } else if (req.user.role === "agent") {
            filter.assignedTo = req.user._id;
        }

        const tickets = await Ticket.find(filter)
            .populate("createdBy", "name email role")
            .populate("assignedTo", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            data: { tickets },
        });

    } catch (error) {
        console.error("Get tickets error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tickets",
        });
    }
};

// Get a single ticket
const getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate("createdBy", "name email role")
            .populate("assignedTo", "name email role");

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        if (
            req.user.role === "employee" &&
            ticket.createdBy._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only view your own tickets",
            });
        }

        if (
            req.user.role === "agent" &&
            ticket.assignedTo?._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only view tickets assigned to you",
            });
        }

        return res.status(200).json({
            success: true,
            data: { ticket },
        });

    } catch (error) {
        console.error("Get ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve ticket",
        });
    }
};

// Update ticket status
const updateTicketStatus = async (req, res) => {
    try {
        const { status, resolutionDetails } = req.body;

        const allowedStatuses = [
            "Open",
            "Assigned",
            "In Progress",
            "Resolved",
            "Closed",
            "Reopened",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket status",
            });
        }

        if (!["agent", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only agents and admins can update ticket status",
            });
        }

        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        if (
            req.user.role === "agent" &&
            ticket.assignedTo?.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only update tickets assigned to you",
            });
        }

        const previousStatus = ticket.status;

        if (status === "Resolved") {
            if (
                typeof resolutionDetails !== "string" ||
                !resolutionDetails.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Resolution details are required",
                });
            }

            ticket.resolutionDetails = resolutionDetails.trim();
            ticket.resolvedAt = new Date();
            ticket.closedAt = null;
        }

        if (status === "Closed") {
            if (!ticket.resolvedAt) {
                return res.status(400).json({
                    success: false,
                    message: "Only resolved tickets can be closed",
                });
            }

            ticket.closedAt = new Date();
        }

        if (status === "Reopened") {
            ticket.resolvedAt = null;
            ticket.closedAt = null;
            ticket.resolutionDetails = "";
        }

        ticket.status = status;

        await ticket.save();

        await createNotification({
            recipient: ticket.createdBy,
            ticket: ticket._id,
            title: "Ticket status updated",
            message: `Your ticket ${ticket.ticketNumber} is now ${status}.`,
            type: "STATUS_UPDATED",
        });

        const action =
            status === "Resolved"
                ? "TICKET_RESOLVED"
                : status === "Reopened"
                    ? "TICKET_REOPENED"
                    : "STATUS_CHANGED";

        await logActivity({
            ticket: ticket._id,
            actor: req.user._id,
            action,
            description: `Ticket status changed from ${previousStatus} to ${status}`,
            metadata: {
                previousStatus,
                newStatus: status,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            data: { ticket },
        });

    } catch (error) {
        console.error("Update ticket status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update ticket status",
        });
    }
};

// Assign ticket to an agent (Admin only)
const assignTicket = async (req, res) => {
    try {
        const { agentId } = req.body;

        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admins can assign tickets",
            });
        }

        const agent = await User.findOne({
            _id: agentId,
            role: "agent",
            isActive: true,
        });

        if (!agent) {
            return res.status(404).json({
                success: false,
                message: "Active agent not found",
            });
        }

        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        const previousAssignee = ticket.assignedTo;

        ticket.assignedTo = agent._id;
        ticket.status = "Assigned";

        await ticket.save();

        await createNotification({
            recipient: agent._id,
            ticket: ticket._id,
            title: "New ticket assigned",
            message: `Ticket ${ticket.ticketNumber} has been assigned to you.`,
            type: "TICKET_ASSIGNED",
        });

        await logActivity({
            ticket: ticket._id,
            actor: req.user._id,
            action: "TICKET_ASSIGNED",
            description: `Ticket ${ticket.ticketNumber} was assigned to ${agent.name}`,
            metadata: {
                previousAssignee,
                newAssignee: agent._id,
                agentName: agent.name,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Ticket assigned successfully",
            data: { ticket },
        });

    } catch (error) {
        console.error("Assign ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to assign ticket",
        });
    }
};

module.exports = {
    createTicket,
    getTickets,
    getTicketById,
    updateTicketStatus,
    assignTicket,
};
