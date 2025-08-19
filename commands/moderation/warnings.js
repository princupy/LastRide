const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const Warn = require("../../models/Warn");

module.exports = {
  name: "warnings",
  description: "View a user's warnings",
  aliases: ["warns"],
  userPerms: ["Administrator"], // Also added in runtime check below

  run: async (client, message, args) => {
    // ✅ Extra runtime admin permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const permError = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("Only **Administrators** can use this command.")
        .setTimestamp();

      return message.channel.send({ embeds: [permError] });
    }

    const user = message.mentions.users.first() || client.users.cache.get(args[0]);

    // ❌ No user provided
    if (!user) {
      const noUserEmbed = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0e0e0e")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Please mention a user or provide a valid ID.`);
      return message.channel.send({ embeds: [noUserEmbed] });
    }

    const warnings = await Warn.find({ guildID: message.guild.id, userID: user.id });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.warning || "#0d0d0d")
      .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Warnings for ${user.tag}`)
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    if (!warnings.length) {
      embed.setDescription(`${client.emojis.success || "<:success:1393836747653386362>"} No warnings found for this user.`);
    } else {
      const warnList = warnings
        .map((w, i) => {
          const timestamp = `<t:${Math.floor(w.timestamp.getTime() / 1000)}:R>`;
          return `**#${i + 1}**\n${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} **Reason:** \`${w.reason}\`\n${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} **By:** <@${w.moderatorID}>\n${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} **When:** ${timestamp}`;
        })
        .join("\n\n");

      embed.setDescription(warnList);
    }

    return message.channel.send({ embeds: [embed] });
  },
};
