const { EmbedBuilder } = require("discord.js");
const BotOwner = require("../../models/BotOwner");
const { loadCache } = require("../../utils/isOwner");

module.exports = {
  name: "addowner",
  aliases: ["ao", "owneradd"],
  category: "owner",
  description: "Add an extra bot owner (main owner only).",
  usage: "addowner <@user|userID>",

  run: async (client, message, args) => {
    // Sirf main owner (env/config) ko allow
    if (message.author.id !== String(client.config.ownerID)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Only the **Main Bot Owner** can add extra owners.")]
      });
    }

    const target =
      message.mentions.users.first() ||
      (args[0] && await client.users.fetch(args[0]).catch(() => null));

    if (!target) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("Usage: `addowner <@user|userID>`")]
      });
    }

    const userID = String(target.id);

    try {
      await BotOwner.updateOne(
        { userID },
        { $setOnInsert: { userID, addedBy: message.author.id, addedAt: new Date() } },
        { upsert: true }
      );

      await loadCache(client); // refresh cache

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Extra Owner Added")
          .setDescription(`**${target.tag}** (${userID}) is now an extra owner.`)
          .setTimestamp()]
      });
    } catch (e) {
      console.error("addowner error:", e);
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Failed to add owner. Try again.")]
      });
    }
  }
};
