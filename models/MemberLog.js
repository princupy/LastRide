const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  username: String,
  discriminator: String,
  event: { type: String, enum: ["join","leave"], required: true },
  timestamp: { type: Date, default: Date.now },
  accountCreatedAt: Date,
  joinedAt: Date,      // for join events
  roles: [String],     // roles the member had (on leave)
  inviteCode: String,  // if detected
  inviteUsesBefore: Number,
  inviteUsesAfter: Number
});

module.exports = mongoose.model("MemberLog", schema);
