const { EmbedBuilder } = require("discord.js");
const NoPrefix = require("../../models/NoPrefix");

module.exports = {
  name: "removenoprefix",
  aliases: ["delnoprefix", "npremove"],
  description: "Revoke no-prefix access from a user (Owner Only)",

  run: async (client, message, args) => {
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary || "#0d0d0d")
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    // Owner check
    if (message.author.id !== client.config.ownerID) {
      embed.setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Access Denied`)
        .setDescription(`<a:error:1393836926234132493> Only the bot owner can use this command.`);
      return message.channel.send({ embeds: [embed] });
    }

    // Validate target user
    const user = message.mentions.users.first() || client.users.cache.get(args[0]);
    if (!user) {
      embed.setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Invalid User`)
        .setDescription(`<a:warning2:1394334405174235258> Mention a valid user or provide a user ID.`);
      return message.channel.send({ embeds: [embed] });
    }

    // Fetch from global NoPrefix database
    const existing = await NoPrefix.findOne({ userID: user.id });

    if (!existing) {
      embed.setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} User Not Found`)
        .setDescription(`User: **${user.tag}**\nStatus: <a:error:1393836926234132493> Not in no-prefix list.`);
    } else {
      await existing.deleteOne();
      embed.setTitle(`${client.emojis.success || "<a:Success:1393838068079005827>"} NoPrefix Access Revoked`)
        .setDescription(`User: **${user.tag}**\nStatus: <:black_limpeza:1394321227262464041> Removed from global no-prefix users.`);
    }

    return message.channel.send({ embeds: [embed] });
  },
};
