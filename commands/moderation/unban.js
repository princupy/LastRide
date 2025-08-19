const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unban",
  aliases: ["pardon", "unbanuser"],
  description: "Unban a user from the server using their ID (even if not cached)",
  userPerms: ["Administrator"], // ✅ Required admin permission
  botPerms: ["BanMembers"],

  run: async (client, message, args) => {
    // Manual admin check to strictly enforce
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("Only **Administrators** can use this command.")
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    const userID = args[0];
    const reason = args.slice(1).join(" ") || "No reason provided";

    if (!userID || isNaN(userID)) {
      const invalidID = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0c0b0b")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Please provide a valid user ID to unban.`);
      return message.channel.send({ embeds: [invalidID] });
    }

    try {
      await message.guild.members.unban(userID, reason);

      const successEmbed = new EmbedBuilder()
        .setColor(client.config.colors.success || "#0b0b0b")
        .setTitle(`${client.emojis.unban || "<:unban:1394333712577204254>"} User Unbanned`)
        .addFields(
          {
            name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} User`,
            value: `\`${userID}\``,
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
          text: "User unbanned",
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();

      return message.channel.send({ embeds: [successEmbed] });
    } catch (err) {
      console.error(err);
      const failEmbed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Failed to unban the user. Make sure the ID is correct and the user is currently banned.`);

      return message.channel.send({ embeds: [failEmbed] });
    }
  },
};
