const mongoose = require("mongoose");

const vcRoleSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  roleId: { type: String, required: true },
});

module.exports = mongoose.model("VCRole", vcRoleSchema);
