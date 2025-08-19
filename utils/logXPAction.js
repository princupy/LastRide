// utils/logXPAction.js
const Guild = require("../models/Guild");

module.exports = async function logXPAction(client, guildID, embed) {
  try {
    const guildData = await Guild.findOne({ guildID });
    if (!guildData?.rankLogChannel) return;

    const guild = await client.guilds.fetch(guildID).catch(() => null);
    if (!guild) return;

    const channel = guild.channels.cache.get(guildData.rankLogChannel);
    if (!channel) return;

    channel.send({ embeds: [embed] }).catch(() => {});
  } catch (e) {
    console.error("XP Log Error:", e);
  }
};
