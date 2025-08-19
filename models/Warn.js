const mongoose = require("mongoose");

const WarnSchema = new mongoose.Schema({
  userID: { type: String, required: true },
  guildID: { type: String, required: true },
  moderatorID: { type: String, required: true },
  reason: { type: String, default: "No reason" },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Warn", WarnSchema);
// This code defines a Mongoose schema for a Warn model, which includes fields for user ID, guild ID, moderator ID, reason, and timestamp.
// It exports the model for use in other parts of the application, allowing for interaction with the