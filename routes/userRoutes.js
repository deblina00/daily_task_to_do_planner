const express = require("express");
const router = express.Router();
const {
  signup,
  verifyEmail,
  login,
  getProfile,
  editProfile,
} = require("../controllers/userController");
const { authMiddleware } = require("../middleware/auth");

// Auth Routes
router.post("/signup", signup);
router.get("/verify/:token", verifyEmail);
router.post("/login", login);

// Profile Routes
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, editProfile);

module.exports = router;
