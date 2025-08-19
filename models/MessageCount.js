const mongoose = require("mongoose");

const MessageCountSchema = new mongoose.Schema({
  userID: String,
  guildID: String,
  count: { type: Number, default: 0 },
  dailyCount: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
  dailyHistory: {
    type: Map,
    of: Number, // key: "YYYY-MM-DD", value: count for that day
    default: {},
  },
});

module.exports = mongoose.model("MessageCount", MessageCountSchema);
