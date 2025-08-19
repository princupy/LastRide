const mongoose = require("mongoose");

const GuildSchema = new mongoose.Schema({
  guildID: { type: String, required: true, unique: true },
  prefix: { type: String, default: null },
  leaderboardBg: { type: String, default: null },
  rankLogChannel: { type: String, default: null },
  xpLockedChannels: { type: [String], default: [] },
  logChannel: { type: String, default: null },
  autoRole: { type: String, default: null },
  welcomeMsg: { type: String, default: null },
  leaveMsg: { type: String, default: null }
});

module.exports = mongoose.model("Guild", GuildSchema);
// This code defines a Mongoose schema for a Guild model, which includes fields for guild ID, prefix, log channel, auto role, welcome message, and leave message.
// It exports the model for use in other parts of the application, allowing for interaction with the