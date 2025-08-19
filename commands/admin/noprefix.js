const { EmbedBuilder } = require("discord.js");
const NoPrefix = require("../../models/NoPrefix");

module.exports = {
  name: "noprefix",
  aliases: ["npadd"],
  description: "Allow a user to use bot without prefix (Global • Owner Only)",

  run: async (client, message, args) => {
    // ✅ Owner-only access
    if (message.author.id !== client.config.ownerID) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#0d0d0d")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Access Denied`)
        .setDescription(`Only the **bot owner** can use this command.`)
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    // ✅ Get mentioned user or ID
    const user = message.mentions.users.first() || client.users.cache.get(args[0]);
    if (!user) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.warning || "#0d0d0d")
        .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Invalid User`)
        .setDescription(`Please mention a valid user or provide a valid user ID.`)
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    }

    // ✅ Check global access (no guildID)
    const existing = await NoPrefix.findOne({ userID: user.id });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary || "#0d0d0d")
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    if (existing) {
      await existing.deleteOne();
      embed
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Global NoPrefix Removed`)
        .setDescription(`**User:** ${user.tag}\n**Status:** <:black_limpeza:1394321227262464041> Removed from no-prefix list (global)`);
    } else {
      await NoPrefix.create({ userID: user.id });
      embed
        .setTitle(`${client.emojis.success || "<a:Success:1393838068079005827>"} Global NoPrefix Granted`)
        .setDescription(`**User:** ${user.tag}\n**Status:** <a:Success:1393838068079005827> Can now use bot without prefix (global)`);
    }

    return message.channel.send({ embeds: [embed] });
  },
};
