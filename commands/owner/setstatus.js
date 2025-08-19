const { EmbedBuilder } = require("discord.js");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "setstatus",
  description: "Change the bot's presence status (online, idle, dnd, invisible)",
  usage: "setstatus <status>",
  category: "owner",
  run: async (client, message, args) => {
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const status = args[0]?.toLowerCase();
    const validStatuses = ["online", "idle", "dnd", "invisible"];

    if (!status || !validStatuses.includes(status)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> **Usage:** `setstatus <online | idle | dnd | invisible>`")
        ]
      });
    }

    client.user.setStatus(status);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Status Updated")
          .setDescription(`Bot status successfully changed to **${status}**.`)
          .setTimestamp()
          .setFooter({
            text: `Action by: ${message.author.tag}`,
            iconURL: message.author.displayAvatarURL({ dynamic: true }),
          })
      ]
    });
  },
};
