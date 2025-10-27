const express = require("express");
const router = express.Router();
const {
  addCategory,
  editCategory,
  deleteCategory,
  listCategories,
  addLabel,
  listLabels,
} = require("../controllers/categoryController");
const { authMiddleware } = require("../middleware/auth");

// Category Routes
router.get("/", authMiddleware, listCategories);
router.post("/", authMiddleware, addCategory);
router.put("/:id", authMiddleware, editCategory);
router.delete("/:id", authMiddleware, deleteCategory);

// Label Routes
router.post("/labels", authMiddleware, addLabel);
router.get("/labels", authMiddleware, listLabels);

module.exports = router;
