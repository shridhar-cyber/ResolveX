const express = require("express");
const router = express.Router();

const { getActiveAgents } = require("../controllers/agentController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getActiveAgents);

module.exports = router;