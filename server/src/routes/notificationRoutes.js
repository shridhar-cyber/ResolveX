
const express = require("express");
const router = express.Router();

const {
    getNotifications,
    markNotificationAsRead,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Get logged-in user's notifications
router.get("/", getNotifications);

// Mark a notification as read
router.patch("/:id/read", markNotificationAsRead);

module.exports = router;
