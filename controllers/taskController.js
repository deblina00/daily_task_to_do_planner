const Task = require("../models/Task");
const moment = require("moment");

// ➕ Add Task
exports.addTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, categoryId, labels } =
      req.body;

    const task = await Task.create({
      userId: req.user._id,
      title,
      description,
      priority,
      dueDate,
      categoryId,
      labels,
    });

    res.status(201).json({ message: "Task added successfully", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🔍 Get Single Task
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .populate("categoryId", "name")
      .populate("labels", "name");

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✏️ Edit Task
exports.editTask = async (req, res) => {
  try {
    const updates = req.body;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true }
    );

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task updated", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ❌ Delete Task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Mark Completed
exports.markCompleted = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: "Completed" },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task marked as completed", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📋 List Tasks with filters
exports.listTasks = async (req, res) => {
  try {
    const { status, category, label, date } = req.query;
    const filter = { userId: req.user._id };

    if (status) filter.status = status;
    if (category) filter.categoryId = category;
    if (label) filter.labels = { $in: [label] }; // fixed for array

    if (date === "today") {
      filter.dueDate = {
        $gte: moment().startOf("day").toDate(),
        $lte: moment().endOf("day").toDate(),
      };
    } else if (date === "week") {
      filter.dueDate = {
        $gte: moment().startOf("week").toDate(),
        $lte: moment().endOf("week").toDate(),
      };
    }

    const tasks = await Task.find(filter)
      .populate("categoryId", "name")
      .populate("labels", "name")
      .sort({ order: 1, dueDate: 1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🔄 Reorder Tasks
exports.reorderTasks = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds))
      return res.status(400).json({ message: "orderedIds must be an array" });

    await Promise.all(
      orderedIds.map((id, index) =>
        Task.findOneAndUpdate(
          { _id: id, userId: req.user._id },
          { order: index }
        )
      )
    );

    res.json({ message: "Tasks reordered successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
