const express = require("express");
const router = express.Router();

// ===== FRONTEND PAGE ROUTES =====
router.get("/", (req, res) => res.render("index", { title: "Home" }));
router.get("/signup", (req, res) =>
  res.render("auth/signup", { title: "Signup" })
);
router.get("/verify/:token", (req, res) =>
  res.render("verify", {
    token: req.params.token,
    title: "Email Verification",
  })
);
router.get("/login", (req, res) =>
  res.render("auth/login", { title: "Login" })
);

router.get("/dashboard", (req, res) =>
  res.render("dashboard", { title: "Dashboard" })
);
router.get("/profile", (req, res) =>
  res.render("profile", { title: "Profile" })
);

// Separated management page for categories and labels
router.get("/manage", (req, res) =>
  res.render("manage", { title: "Manage Categories & Labels" })
);

router.get("/manage/categories", (req, res) =>
  res.render("manage/categories", { title: "Manage Categories" })
);

router.get("/manage/labels", (req, res) =>
  res.render("manage/labels", { title: "Manage Labels" })
);

router.get("/reminders", (req, res) =>
  res.render("reminders", { title: "Reminders" })
);
router.get("/reports", (req, res) =>
  res.render("reports", { title: "Reports" })
);

// 404 Page (fallback)
router.all(/.*/, (req, res) => {
  res.status(404).render("404", { title: "Page Not Found" });
});

module.exports = router;
