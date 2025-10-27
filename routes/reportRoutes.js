const express = require("express");
const router = express.Router();
const {
  taskSummary,
  taskStatistics,
  sendSummaryEmail,
} = require("../controllers/reportController");
const { authMiddleware } = require("../middleware/auth");

router.get("/summary", authMiddleware, taskSummary);
router.get("/statistics", authMiddleware, taskStatistics);
router.post("/send-summary", authMiddleware, sendSummaryEmail);

module.exports = router;
