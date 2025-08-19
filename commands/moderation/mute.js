const { EmbedBuilder } = require("discord.js");
const ms = require("ms");

module.exports = {
  name: "mute",
  aliases: ["timeout", "mute"],
  description: "Mute (timeout) a user for specific duration",
  userPerms: ["Administrator"],
  botPerms: ["ModerateMembers"],

  run: async (client, message, args) => {
    // ✅ Proper admin check here
    if (!message.member.permissions.has("Administrator")) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
            .setDescription("You need **Administrator** permission to use this command.")
            .setTimestamp()
        ]
      });
    }

    const target = args[0];
    const duration = args[1];
    const reason = args.slice(2).join(" ") || "No reason provided";

    if (!target || !duration) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.warn || "#2a2a2a")
            .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Missing Arguments`)
            .setDescription("Usage: `!mute @user|ID <duration> [reason]`")
            .setTimestamp()
        ]
      });
    }

    let user = message.mentions.members.first() || await message.guild.members.fetch(target).catch(() => null);
    if (!user) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} User Not Found`)
            .setDescription("Couldn't find that user.")
            .setTimestamp()
        ]
      });
    }

    if (user.id === message.author.id) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Invalid Action`)
            .setDescription("You cannot mute yourself.")
            .setTimestamp()
        ]
      });
    }

    if (
      message.member.roles.highest.position <= user.roles.highest.position &&
      message.guild.ownerId !== message.author.id
    ) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
            .setDescription("You cannot mute a user with equal or higher role.")
            .setTimestamp()
        ]
      });
    }

    if (!user.moderatable) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Action Failed`)
            .setDescription("I can't mute this member. Check my role position.")
            .setTimestamp()
        ]
      });
    }

    const time = ms(duration);
    if (!time || time < 1000 || time > 2.419e9) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.warn || "#2b2b2b")
            .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Invalid Duration`)
            .setDescription("Provide a valid duration between `1s` and `28d`.")
            .setTimestamp()
        ]
      });
    }

    try {
      await user.timeout(time, reason);
    } catch (err) {
      console.error(err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Error`)
            .setDescription("Failed to mute the user.")
            .setTimestamp()
        ]
      });
    }

    const successEmbed = new EmbedBuilder()
      .setColor(client.config.colors.warn || "#0d0d0d")
      .setTitle(`${client.emojis.mute || "<a:timeout:1394341891385856080>"} Member Muted`)
      .addFields(
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} User`, value: `<@${user.id}> (\`${user.id}\`)`, inline: true },
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Moderator`, value: `<@${message.author.id}>`, inline: true },
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Duration`, value: `\`${duration}\``, inline: true },
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Reason`, value: reason, inline: false }
      )
      .setFooter({
        text: "Timeout issued",
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [successEmbed] });
  }
};
