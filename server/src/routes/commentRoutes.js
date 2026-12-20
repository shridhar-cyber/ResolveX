
const express = require("express");
const router = express.Router();

const {
    createComment,
    getComments,
} = require("../controllers/commentController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Get comments for a ticket
router.get("/:ticketId", getComments);

// Add a comment to a ticket
router.post("/:ticketId", createComment);

module.exports = router;
