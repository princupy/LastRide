const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const Level = require("../../models/Level");
const Guild = require("../../models/Guild");

module.exports = {
  name: "xpsettings",
  aliases: ["xpinfo", "rankinfo"],
  description: "Shows XP system settings for this server (Admin only)",

  run: async (client, message) => {
    // 🔒 Admin permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Access Denied")
            .setDescription("Only **Administrators** can use this command.")
        ]
      });
    }

    const guildID = message.guild.id;

    // 📦 Fetch Guild Settings
    let guildData = await Guild.findOne({ guildID });
    if (!guildData) guildData = await Guild.create({ guildID });

    const rankChannel = guildData.rankupChannel
      ? `<#${guildData.rankupChannel}>`
      : "Not Set";

    const bgURL = guildData.leaderboardBg || "Default Background";

    // 📊 Count tracked users
    const totalXPUsers = await Level.countDocuments({ guildID });

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle(`<a:setup:1395067984762114100> XP Settings for ${message.guild.name}`)
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .addFields(
        { name: "<:sm_serverid:1394416849323823216> Server ID", value: `${guildID}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Rank-Up Channel", value: `${rankChannel}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Background Image", value: bgURL.startsWith("http") ? `[Preview](${bgURL})` : bgURL, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Users Tracked", value: `${totalXPUsers}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Cooldown", value: "60 seconds", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> XP Range", value: "10 - 20 XP per message", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Rank System", value: "Canvas based | Global BG", inline: true },
      )
      .setFooter({
        text: `XP & Rank Settings Overview`,
        iconURL: message.author.displayAvatarURL({ dynamic: true })
      })
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  }
};
