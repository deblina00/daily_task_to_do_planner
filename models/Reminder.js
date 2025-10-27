const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
  type: { type: String, enum: ["once", "daily", "weekly"], default: "once" },
  time: { type: Date, required: true },
});

module.exports = mongoose.model("Reminder", reminderSchema);
