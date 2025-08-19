const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unmute",
  aliases: ["untimeout", "unmute"],
  description: "Remove timeout from a user",
  userPerms: ["Administrator"], // ✅ Only admins can use
  botPerms: ["ModerateMembers"],

  run: async (client, message, args) => {
    // Admin permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("Only **Administrators** can use this command.")
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    const target = args[0];
    const reason = args.slice(1).join(" ") || "No reason provided";

    if (!target) {
      const usageEmbed = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0a0a0a")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Usage: \`!unmute @user|ID [reason]\``);
      return message.channel.send({ embeds: [usageEmbed] });
    }

    let user = message.mentions.members.first() || await message.guild.members.fetch(target).catch(() => null);

    if (!user) {
      const notFoundEmbed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#0c0c0c")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Cannot find this user.`);
      return message.channel.send({ embeds: [notFoundEmbed] });
    }

    if (!user.isCommunicationDisabled()) {
      const notMutedEmbed = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#2a2a2a")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} This user is not muted.`);
      return message.channel.send({ embeds: [notMutedEmbed] });
    }

    const failedEmbed = new EmbedBuilder()
      .setColor(client.config.colors.error || "#1a1a1a")
      .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Failed to unmute user.`);

    await user.timeout(null, reason).catch(err => {
      console.error(err);
      return message.channel.send({ embeds: [failedEmbed] });
    });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.success || "#0b0b0b")
      .setTitle(`${client.emojis.unmute || "<:untimeout:1394343084220743703>"} Member Unmuted`)
      .addFields(
        {
          name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} User`,
          value: `<@${user.id}> (\`${user.id}\`)`,
          inline: true,
        },
        {
          name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Moderator`,
          value: `<@${message.author.id}>`,
          inline: true,
        },
        {
          name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Reason`,
          value: reason,
          inline: false,
        }
      )
      .setFooter({
        text: "Timeout removed",
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
