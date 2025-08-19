// commands/leveling/setlbbg.js
const Guild = require("../../models/Guild");
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // ⬅️ Logging utility

module.exports = {
  name: "setlbbg",
  description: "Set custom leaderboard background URL (Admins only)",

  run: async (client, message, args) => {
    // 🔒 Admin Check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xff0000)
          .setDescription("<a:error:1393836926234132493> Only server admins can set leaderboard background.")]
      });
    }

    const url = args[0];
    if (!url || !url.startsWith("http")) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xff9900)
          .setDescription("<a:warning2:1394334405174235258> Please provide a valid image URL.")]
      });
    }

    // 💾 Save to DB
    const guildData = await Guild.findOneAndUpdate(
      { guildID: message.guild.id },
      { leaderboardBg: url },
      { upsert: true, new: true }
    );

    // ✅ Success Response
    const embed = new EmbedBuilder()
      .setColor(0x00ff99)
      .setTitle("Leaderboard Background Set")
      .setDescription(`<:success:1393836747653386362> Successfully updated the leaderboard background.`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> URL", value: url },
        { name: "<a:FH_BlackDot:1394314616535781376> Set By", value: `${message.author.tag} (${message.author.id})` }
      )
      .setImage(url)
      .setFooter({ text: `Guild ID: ${message.guild.id}` })
      .setTimestamp();

    // Send to current channel
    await message.reply({ embeds: [embed] });

    // 🧾 Log to XP log channel (if set)
    await logXPAction(client, message.guild.id, embed);
  }
};
