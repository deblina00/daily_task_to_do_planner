const express = require("express");
const router = express.Router();
const {
  addTask,
  getTask,
  editTask,
  deleteTask,
  markCompleted,
  listTasks,
  reorderTasks,
} = require("../controllers/taskController");
const { authMiddleware } = require("../middleware/auth");

router.post("/", authMiddleware, addTask);
router.get("/:id", authMiddleware, getTask);
router.put("/:id", authMiddleware, editTask);
router.delete("/:id", authMiddleware, deleteTask);
router.patch("/:id/complete", authMiddleware, markCompleted);
router.get("/", authMiddleware, listTasks);
router.patch("/reorder", authMiddleware, reorderTasks);

module.exports = router;
