// commands/leveling/resetrank.js
const Level = require("../../models/Level");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // ⬅️ Log utility used here

module.exports = {
  name: "resetrank",
  description: "Reset XP and Level of a user in this server",
  usage: "@user | userID",
  run: async (client, message, args) => {
    // 🔒 Admin Check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You must be an **Administrator** to use this command.")
        ]
      });
    }

    const target = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
    if (!target) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Please mention a valid user or provide a valid user ID.")
        ]
      });
    }

    // 🧹 Delete target XP
    const deleted = await Level.deleteOne({ userID: target.id, guildID: message.guild.id });

    if (deleted.deletedCount === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:warning2:1394334405174235258> No rank data found for **${target.username}** in this server.`)
        ]
      });
    }

    // 📨 Embed for reset confirmation
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("Rank Reset Successful")
      .setDescription(`<:success:1393836747653386362> Successfully **reset XP & level** of **${target.username}** in this server.`)
      .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // Send in current channel
    await message.channel.send({ embeds: [embed] });

    // Log to rank log channel
    await logXPAction(client, message.guild.id, embed);
  }
};
