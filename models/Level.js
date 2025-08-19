const mongoose = require("mongoose");

const levelSchema = new mongoose.Schema({
  userID: {
    type: String,
    required: true,
  },
  guildID: {
    type: String,
    required: true,
  },
  xp: {
    type: Number,
    default: 0,
  },
  level: {
    type: Number,
    default: 1,
  },
  background: {
    type: String,
    default: null, // 🔥 Global background (only one per user)
  },
});

// ✅ Ensure user can have XP per guild but one global background
levelSchema.index({ userID: 1, guildID: 1 }, { unique: true });

module.exports = mongoose.model("Level", levelSchema);
