
const express = require("express");
const router = express.Router();

const {
    createTicket,
    getTickets,
    getTicketById,
    updateTicketStatus,
    assignTicket,
} = require("../controllers/ticketController");

const { protect } = require("../middleware/authMiddleware");

// All ticket routes require authentication
router.use(protect);

// Create a ticket
router.post("/", createTicket);

// Get tickets based on logged-in user's role
router.get("/", getTickets);

router.get("/:id", getTicketById);

router.patch("/:id/status", updateTicketStatus);

router.patch("/:id/assign", assignTicket);

module.exports = router;
