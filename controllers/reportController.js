const Task = require("../models/Task");
const nodemailer = require("nodemailer");
const moment = require("moment");

// 📅 Task Summary (day/week)
exports.taskSummary = async (req, res) => {
  try {
    const { period = "day", date = new Date() } = req.query;
    const start = moment(date).startOf(period);
    const end = moment(date).endOf(period);

    const tasks = await Task.find({
      userId: req.user._id,
      dueDate: { $gte: start.toDate(), $lte: end.toDate() },
    });

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = total - completed;

    res.json({ total, completed, pending, tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📊 Task Statistics
exports.taskStatistics = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id });
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const completionRate = total ? ((completed / total) * 100).toFixed(2) : 0;

    const completedTasks = tasks.filter(
      (t) => t.status === "Completed" && t.completedAt
    );
    const avgTime =
      completedTasks.length > 0
        ? (
            completedTasks.reduce(
              (sum, t) =>
                sum + (new Date(t.completedAt) - new Date(t.createdAt)),
              0
            ) /
            completedTasks.length /
            (1000 * 60 * 60)
          ).toFixed(2)
        : 0;

    res.json({ total, completed, completionRate, avgCompletionHours: avgTime });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📧 Send Summary Email
exports.sendSummaryEmail = async (req, res) => {
  try {
    const { period = "day" } = req.body;
    const start = moment().startOf(period);
    const end = moment().endOf(period);

    const tasks = await Task.find({
      userId: req.user._id,
      dueDate: { $gte: start.toDate(), $lte: end.toDate() },
    });

    const overdue = tasks.filter(
      (t) => new Date(t.dueDate) < new Date() && t.status !== "Completed"
    );
    const upcoming = tasks.filter(
      (t) => new Date(t.dueDate) >= new Date() && t.status !== "Completed"
    );
    const completed = tasks.filter((t) => t.status === "Completed");

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    const html = `
      <h2>Your ${period} Task Summary</h2>
      <p><b>Overdue:</b> ${overdue.length}</p>
      <p><b>Upcoming:</b> ${upcoming.length}</p>
      <p><b>Completed:</b> ${completed.length}</p>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: req.user.email,
      subject: `Your ${period} Task Summary`,
      html,
    });

    res.json({ message: `Summary email sent for ${period}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
