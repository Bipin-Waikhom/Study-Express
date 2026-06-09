const express = require("express");

const { getAnalyticsPage } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/admin/analytics", protect, adminOnly, getAnalyticsPage);

module.exports = router;
