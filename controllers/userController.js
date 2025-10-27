const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { generateToken } = require("../utils/jwt");
const sendMail = require("../utils/mailer");

// ➕ Signup
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Generate verification token
    const token = crypto.randomBytes(32).toString("hex");

    // Create user and save with token
    const user = new User({
      name,
      email,
      password: hashed,
      isVerified: false,
      verifyToken: token, // ⚠️ Assign token BEFORE saving
    });
    user.verifyToken = token;

    await user.save(); // Save to DB
    // console.log("Saved user:", user);

    const verifyUrl = `${process.env.FRONTEND_URL}/verify/${token}`;
    await sendMail(
      email,
      "Verify Your Account",
      `<p>Hello ${name},</p><p>Click <a href="${verifyUrl}">here</a> to verify your account.</p>`
    );

    res
      .status(201)
      .json({ message: "Signup successful! Please verify your email." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Verify Email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    console.log("Verifying token:", token);

    const user = await User.findOne({ verifyToken: token });

    if (!user) {
      console.log("Token not found in DB");
      return res.status(400).send("Invalid or expired token");
    }

    user.isVerified = true;
    user.verifyToken = undefined; // clear token
    await user.save();

    res.send("Email verified successfully! Redirecting to login...");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};

// 🔑 Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.isVerified)
      return res.status(401).json({ message: "Verify email first" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Incorrect password" });

    const token = generateToken({ id: user._id });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📋 Get Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password -verifyToken"
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✏️ Edit Profile
exports.editProfile = async (req, res) => {
  try {
    const { name, email, profilePic } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email, profilePic },
      { new: true }
    ).select("-password -verifyToken");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
