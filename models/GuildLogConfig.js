const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  channelId: { type: String, default: null },
  inviteTracking: { type: Boolean, default: true }, // whether to try to detect invite used
  enabled: { type: Boolean, default: true }
});

module.exports = mongoose.model("GuildLogConfig", schema);
