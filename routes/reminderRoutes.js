const express = require("express");
const router = express.Router();
const {
  addReminder,
  editReminder,
  deleteReminder,
  listReminders,
} = require("../controllers/reminderController");
const { authMiddleware } = require("../middleware/auth");

router.post("/", authMiddleware, addReminder);
router.put("/:id", authMiddleware, editReminder);
router.delete("/:id", authMiddleware, deleteReminder);
router.get("/", authMiddleware, listReminders);

module.exports = router;
