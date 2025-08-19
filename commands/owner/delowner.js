const { EmbedBuilder } = require("discord.js");
const BotOwner = require("../../models/BotOwner");
const { loadCache } = require("../../utils/isOwner");

module.exports = {
  name: "delowner",
  aliases: ["ro", "ownerremove", "rmowner"],
  category: "owner",
  description: "Remove an extra bot owner (main owner only).",
  usage: "delowner <@user|userID>",

  run: async (client, message, args) => {
    if (message.author.id !== String(client.config.ownerID)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Only the **Main Bot Owner** can remove extra owners.")]
      });
    }

    const userID =
      message.mentions.users.first()?.id ||
      (args[0] && String(args[0]));

    if (!userID) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("Usage: `delowner <@user|userID>`")]
      });
    }

    if (userID === String(client.config.ownerID)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> You cannot remove the main owner.")]
      });
    }

    try {
      const res = await BotOwner.deleteOne({ userID });
      await loadCache(client); // refresh cache

      if (!res.deletedCount) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setDescription("That user is not an extra owner.")]
        });
      }

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Extra Owner Removed")
          .setDescription(`Removed **<@${userID}>** (${userID}) from extra owners.`)
          .setTimestamp()]
      });
    } catch (e) {
      console.error("delowner error:", e);
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Failed to remove owner. Try again.")]
      });
    }
  }
};
