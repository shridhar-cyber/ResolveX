const User = require("../models/User");

const getActiveAgents = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can view agents",
      });
    }

    const agents = await User.find({
      role: "agent",
      isActive: true,
    }).select("_id name email");

    return res.status(200).json({
      success: true,
      count: agents.length,
      data: agents,
    });
  } catch (error) {
    console.error("Get active agents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch active agents",
    });
  }
};

module.exports = { getActiveAgents };