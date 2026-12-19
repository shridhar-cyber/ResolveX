
const Ticket = require("../models/Ticket");
const generateTicketNumber = require("../utils/generateTicketNumber");

// Create a new ticket
const createTicket = async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Title, description and category are required",
            });
        }

        const ticketNumber = await generateTicketNumber();

        const ticket = await Ticket.create({
            ticketNumber,
            title,
            description,
            category,
            priority: priority || "Medium",
            createdBy: req.user._id,
        });

        return res.status(201).json({
            success: true,
            message: "Ticket created successfully",
            data: { ticket },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create ticket",
        });
    }
};


// Get a single ticket by ID
const getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email");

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
                message: "You are not authorized to view this ticket",
            });
        }

        if (
            req.user.role === "agent" &&
            (!ticket.assignedTo ||
                ticket.assignedTo._id.toString() !== req.user._id.toString())
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this ticket",
            });
        }

        return res.status(200).json({
            success: true,
            data: { ticket },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve ticket",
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
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            data: { tickets },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tickets",
        });
    }
};


const updateTicketStatus = async (req, res) => {
    try {
        const { status } = req.body;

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

        ticket.status = status;

        if (status === "Resolved") {
            ticket.resolvedAt = new Date();
        } else if (status === "Closed") {
            ticket.closedAt = new Date();
        } else if (status === "Reopened") {
            ticket.resolvedAt = null;
            ticket.closedAt = null;
        }

        await ticket.save();

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            data: { ticket },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update ticket status",
        });
    }
};


module.exports = {
    createTicket,
    getTickets,
    getTicketById,
    updateTicketStatus,
};