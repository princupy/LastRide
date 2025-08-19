// commands/leveling/resetrank-all.js
const Level = require("../../models/Level");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // ⬅️ Logging utility

module.exports = {
  name: "resetrank-all",
  description: "Reset XP and Level of all members in this server",
  run: async (client, message) => {
    // 🔒 Admin check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You must be an **Administrator** to use this command.")
        ]
      });
    }

    // 🧹 Delete all XP data in this server
    const result = await Level.deleteMany({ guildID: message.guild.id });

    // ✅ Embed to show
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Server XP Reset")
      .setDescription(`<a:warning2:1394334405174235258> Successfully **reset all ranks** for this server.\n<:black_limpeza:1394321227262464041> **Entries deleted:** ${result.deletedCount}`)
      .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // Send confirmation to command channel
    await message.channel.send({ embeds: [embed] });

    // 📤 Log in rank log channel
    await logXPAction(client, message.guild.id, embed);
  }
};
