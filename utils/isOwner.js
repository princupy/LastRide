const BotOwner = require("../models/BotOwner");

async function loadCache(client) {
  const owners = await BotOwner.find({});
  client.ownerCache = new Set([client.config.ownerID, ...owners.map(o => o.userID)]);
}

function isOwner(client, userId) {
  return client.ownerCache?.has(userId);
}

module.exports = { loadCache, isOwner };
