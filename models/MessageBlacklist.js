// models/MessageBlacklist.js
const mongoose = require("mongoose");

const MessageBlacklistSchema = new mongoose.Schema({
  guildID: String,
  channelID: String
});

module.exports = mongoose.model("MessageBlacklist", MessageBlacklistSchema);
