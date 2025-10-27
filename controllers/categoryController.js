const Category = require("../models/Category");
const Label = require("../models/Label");

// ➕ Add Category
exports.addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.create({
      userId: req.user._id,
      name,
      description,
    });
    res
      .status(201)
      .json({ message: "Category created successfully", category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✏️ Edit Category
exports.editCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name, description },
      { new: true }
    );

    if (!category)
      return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category updated", category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ❌ Delete Category
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!category)
      return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📋 List Categories
exports.listCategories = async (req, res) => {
  try {
    const categories = await Category.find({ userId: req.user._id });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🏷️ Add Label
exports.addLabel = async (req, res) => {
  try {
    const { name } = req.body;
    const label = await Label.create({ userId: req.user._id, name });
    res.status(201).json({ message: "Label created successfully", label });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🏷️ List Labels
exports.listLabels = async (req, res) => {
  try {
    const labels = await Label.find({ userId: req.user._id });
    res.json(labels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
