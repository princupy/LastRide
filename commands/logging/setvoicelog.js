const VoiceLog = require("../../models/VoiceLog");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "setvoicelog",
  aliases: ["vclog"],
  category: "Logging",
  description: "Set channel to log voice updates.",
  usage: "setvoicelog #channel",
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

    const channel = message.mentions.channels.first();
    if (!channel)
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention a valid text channel.")
        ]
      });

    try {
      await VoiceLog.findOneAndUpdate(
        { guildID: message.guild.id },
        { channelID: channel.id, guildID: message.guild.id },
        { upsert: true }
      );

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<:success:1393836747653386362> Voice logs will now be sent to ${channel}.`)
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
