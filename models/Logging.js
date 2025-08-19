const mongoose = require("mongoose");

const loggingSchema = new mongoose.Schema({
  guildID: { type: String, required: true },
  logType: { type: String, required: true }, // e.g., messageDelete, messageUpdate, voiceState, roles, nicknames
  channelID: { type: String, required: true }
});

module.exports = mongoose.model("Logging", loggingSchema);
