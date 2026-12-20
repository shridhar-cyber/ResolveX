
const Comment = require("../models/Comment");
const Ticket = require("../models/Ticket");
const logActivity = require("../utils/logActivity");
// Create a comment
const createComment = async (req, res) => {
    try {
        const { message, isInternal = false } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment message is required",
            });
        }

        if (message.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot exceed 2000 characters",
            });
        }

        if (
            typeof isInternal !== "boolean" ||
            (isInternal && !["agent", "admin"].includes(req.user.role))
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to create internal comments",
            });
        }

        const ticket = await Ticket.findById(req.params.ticketId);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Check ticket access
        if (req.user.role === "employee") {
            if (ticket.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You can only comment on your own tickets",
                });
            }

            if (isInternal) {
                return res.status(403).json({
                    success: false,
                    message: "Employees cannot create internal comments",
                });
            }
        }

        if (req.user.role === "agent") {
            if (ticket.assignedTo?.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You can only comment on tickets assigned to you",
                });
            }
        }

        const comment = await Comment.create({
            ticket: ticket._id,
            author: req.user._id,
            message: message.trim(),
            isInternal,
        });
        await logActivity({
            ticket: ticket._id,
            actor: req.user._id,
            action: "COMMENT_ADDED",
            description: `A ${isInternal ? "internal" : "public"} comment was added`,
            metadata: {
                isInternal,
                commentId: comment._id,
            },
        });

        await comment.populate("author", "name email role");

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: { comment },
        });
    } catch (error) {
        console.error("Create comment error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to add comment",
        });
    }
};

// Get comments for a ticket
const getComments = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.ticketId);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Check ticket access
        if (req.user.role === "employee") {
            if (ticket.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You can only view comments on your own tickets",
                });
            }
        }

        if (req.user.role === "agent") {
            if (ticket.assignedTo?.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You can only view comments on tickets assigned to you",
                });
            }
        }

        const filter = {
            ticket: ticket._id,
        };

        // Employees can only see public comments
        if (req.user.role === "employee") {
            filter.isInternal = false;
        }

        const comments = await Comment.find(filter)
            .populate("author", "name email role")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            count: comments.length,
            data: { comments },
        });
    } catch (error) {
        console.error("Get comments error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve comments",
        });
    }
};

module.exports = {
    createComment,
    getComments,
};
