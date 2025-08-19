const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "kick",
  aliases: ["kick"],
  description: "Kick a member from the server",
  userPerms: ["KickMembers"],
  botPerms: ["KickMembers"],

  run: async (client, message, args) => {
    // ✅ Manual permission check
    if (!message.member.permissions.has("KickMembers")) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
            .setDescription("You need **Kick Members** permission to use this command.")
            .setTimestamp()
        ]
      });
    }

    const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const reason = args.slice(1).join(" ") || "No reason provided";

    if (!user) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.warn || "#2a2a2a")
            .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Missing Arguments`)
            .setDescription("Please mention a valid user to kick.")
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
            .setDescription("You cannot kick a user with equal or higher role.")
            .setTimestamp()
        ]
      });
    }

    if (!user.kickable) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Action Failed`)
            .setDescription("I can't kick this member. Check my role position.")
            .setTimestamp()
        ]
      });
    }

    await user.kick(reason).catch((err) => {
      console.error(err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Error`)
            .setDescription("Failed to kick user.")
            .setTimestamp()
        ]
      });
    });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.error || "#0b0b0b")
      .setTitle(`${client.emojis.kick || "<:kick:1394330889877721190>"} Member Kicked`)
      .addFields(
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} User`, value: `<@${user.id}> (\`${user.id}\`)`, inline: true },
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Moderator`, value: `<@${message.author.id}>`, inline: true },
        { name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} Reason`, value: reason, inline: false }
      )
      .setFooter({
        text: `User kicked`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
