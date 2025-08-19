const { Schema, model } = require("mongoose");

const BotOwnerSchema = new Schema({
  userID: { type: String, required: true, unique: true, index: true },
  addedBy: { type: String, required: true },
  addedAt: { type: Date, default: Date.now }
}, { versionKey: false });

module.exports = model("BotOwner", BotOwnerSchema);
