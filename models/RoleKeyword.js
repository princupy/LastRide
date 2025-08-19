const { Schema, model } = require("mongoose");

const roleKeywordSchema = new Schema({
  guildID: { type: String, required: true, index: true },
  keyword: { type: String, required: true }, // e.g. "girl", "vip"
  roleID:   { type: String, required: true },
  createdBy:{ type: String, required: true },
  createdAt:{ type: Date, default: Date.now }
}, { versionKey: false });

roleKeywordSchema.index({ guildID: 1, keyword: 1 }, { unique: true });

module.exports = model("RoleKeyword", roleKeywordSchema);
