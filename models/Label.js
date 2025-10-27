const mongoose = require("mongoose");

const labelSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: String,
});

module.exports = mongoose.model("Label", labelSchema);
