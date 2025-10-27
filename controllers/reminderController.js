const Reminder = require("../models/Reminder");
const Task = require("../models/Task");
const User = require("../models/User"); // Fixed missing import
const cron = require("node-cron");
const nodemailer = require("nodemailer");

// Setup transporter once
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// 🔔 Cron job every minute to send reminders
cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();
    const reminders = await Reminder.find({ time: { $lte: now } }).populate(
      "taskId"
    );

    for (const r of reminders) {
      const user = await User.findById(r.userId);
      if (!user) continue;

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: `Reminder: ${r.taskId.title}`,
        html: `<p>Task: <b>${r.taskId.title}</b></p><p>Due: ${new Date(
          r.taskId.dueDate
        ).toLocaleString()}</p>`,
      });

      // Repeat for daily/weekly
      if (r.type === "daily")
        r.time = new Date(r.time.getTime() + 24 * 60 * 60 * 1000);
      if (r.type === "weekly")
        r.time = new Date(r.time.getTime() + 7 * 24 * 60 * 60 * 1000);
      await r.save();
    }
  } catch (err) {
    console.error("Reminder cron error:", err.message);
  }
});

// ➕ Add Reminder
exports.addReminder = async (req, res) => {
  try {
    const { taskId, type, time } = req.body;
    const task = await Task.findOne({ _id: taskId, userId: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const reminder = await Reminder.create({
      userId: req.user._id,
      taskId,
      type,
      time,
    });

    res.status(201).json({ message: "Reminder set successfully", reminder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✏️ Edit Reminder
exports.editReminder = async (req, res) => {
  try {
    const { type, time } = req.body;
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { type, time },
      { new: true }
    );
    if (!reminder)
      return res.status(404).json({ message: "Reminder not found" });
    res.json({ message: "Reminder updated", reminder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ❌ Delete Reminder
exports.deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!reminder)
      return res.status(404).json({ message: "Reminder not found" });
    res.json({ message: "Reminder deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📋 List Reminders
exports.listReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id }).populate(
      "taskId",
      "title dueDate status"
    );
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
