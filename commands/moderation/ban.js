const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "ban",
  aliases: ["hammer", "permban"],
  description: "Ban a user from the server using mention or user ID",
  userPerms: ["BanMembers"],
  botPerms: ["BanMembers"],

  run: async (client, message, args) => {
    // 🔐 Admin Permission Check
    if (!message.member.permissions.has("Administrator")) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#ff0000")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("You need the `Administrator` permission to use this command.")
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    const target = args[0];
    const reason = args.slice(1).join(" ") || "No reason provided";

    if (!target) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.warning || "#0d0d0d")
        .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Missing Argument`)
        .setDescription("Please mention a user or provide a valid ID to ban.")
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    let user;

    if (message.mentions.members.first()) {
      user = message.mentions.members.first();
    } else {
      try {
        user = await message.guild.members.fetch(target).catch(() => null);
      } catch (err) {
        user = null;
      }
    }

    if (user) {
      if (
        message.member.roles.highest.position <= user.roles.highest.position &&
        message.guild.ownerId !== message.author.id
      ) {
        const embed = new EmbedBuilder()
          .setColor(client.config.colors.error || "#0b0a0a")
          .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
          .setDescription("You cannot ban a user with equal or higher role.")
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      if (!user.bannable) {
        const embed = new EmbedBuilder()
          .setColor(client.config.colors.error || "#0b0a0a")
          .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Action Failed`)
          .setDescription("I can't ban this member. Check my role position.")
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      await user.ban({ reason }).catch((err) => {
        console.error(err);
        const embed = new EmbedBuilder()
          .setColor(client.config.colors.error || "#0b0a0a")
          .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Error`)
          .setDescription("Failed to ban user. Unexpected error.")
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      });
    } else {
      await message.guild.members.ban(target, { reason }).catch((err) => {
        console.error(err);
        const embed = new EmbedBuilder()
          .setColor(client.config.colors.error || "#0b0a0a")
          .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Error`)
          .setDescription("Failed to ban. Make sure the ID is valid.")
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      });
    }

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.error || "#0b0a0a")
      .setTitle(`${client.emojis.ban || "<a:banham:1394332615003213927>"} Member Banned`)
      .addFields(
        {
          name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} User`,
          value: `<@${target}> (\`${target}\`)`,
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
        text: `User banned permanently`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
