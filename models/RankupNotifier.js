const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  guildID: { type: String, required: true },
  enabled: { type: Boolean, default: false },
  channelID: { type: String, default: null },
});

module.exports = mongoose.model("RankupNotifier", schema);
