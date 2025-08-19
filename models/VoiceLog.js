const mongoose = require("mongoose");

const voiceLogSchema = new mongoose.Schema({
  guildID: { type: String, required: true, unique: true },
  channelID: { type: String, required: true },
});

module.exports = mongoose.model("VoiceLog", voiceLogSchema);
