const Logging = require("../../models/Logging");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "setmsglog",
  aliases: ["msglog", "setmessagelog"],
  category: "Logging",
  description: "Set log channel for both message delete and edit logs.",
  usage: "setmsglog #channel",
  cooldown: 3,

  run: async (client, message, args) => {
    // 🛑 Permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only server **Admins** can use this command.")
        ]
      });
    }

    // ✅ Channel validation
    const channel = message.mentions.channels.first();
    if (!channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention a valid text channel.")
        ]
      });
    }

    try {
      const guildID = message.guild.id;

      // 📝 Set for messageDelete
      await Logging.findOneAndUpdate(
        { guildID, logType: "messageDelete" },
        { guildID, logType: "messageDelete", channelID: channel.id },
        { upsert: true }
      );

      // 📝 Set for messageUpdate
      await Logging.findOneAndUpdate(
        { guildID, logType: "messageUpdate" },
        { guildID, logType: "messageUpdate", channelID: channel.id },
        { upsert: true }
      );

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<:success:1393836747653386362> Message **delete** and **edit** logs will now be sent to ${channel}.`)
        ]
      });
    } catch (err) {
      console.error("Logging setup error:", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Failed to set log channel.")
        ]
      });
    }
  },
};
