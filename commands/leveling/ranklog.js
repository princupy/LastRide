const Guild = require("../../models/Guild");
const { PermissionsBitField, EmbedBuilder } = require("discord.js");

module.exports = {
  name: "setranklogchannel",
  aliases: ["ranklog", "ranklogchannel"],
  description: "Set a channel to log all XP & Leveling actions (admin only)",

  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Red")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command.")
        ]
      });
    }

    const channel = message.mentions.channels.first();
    if (!channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Orange")
            .setDescription("⚠️ Please mention a valid channel.\nExample: `!setranklogchannel #rank-logs`")
        ]
      });
    }

    // Update Guild DB
    await Guild.findOneAndUpdate(
      { guildID: message.guild.id },
      { rankLogChannel: channel.id },
      { upsert: true }
    );

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("Green")
          .setTitle("✅ Rank Log Channel Set Successfully")
          .setDescription(`All XP & leveling actions will now be logged in ${channel}`)
          .setFooter({ text: `Action by ${message.author.tag}` })
          .setTimestamp()
      ]
    });
  }
};
