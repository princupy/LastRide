const mongoose = require("mongoose");

const NoPrefixSchema = new mongoose.Schema({
  userID: {
    type: String,
    required: true,
    unique: true // Prevent duplicate entries for the same user
  }
});

module.exports = mongoose.model("NoPrefix", NoPrefixSchema);
