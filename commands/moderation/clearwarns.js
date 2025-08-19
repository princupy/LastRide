const { EmbedBuilder } = require("discord.js");
const Warn = require("../../models/Warn");

module.exports = {
  name: "clearwarns",
  description: "Clear all warnings of a user",
  aliases: [],
  userPerms: ["ModerateMembers"],

  run: async (client, message, args) => {
    // ✅ Extra Permission Check: ADMIN
    if (!message.member.permissions.has("Administrator")) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#090909")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("You need `Administrator` permission to use this command.")
        .setFooter({
          text: `Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    }

    const user = message.mentions.users.first() || client.users.cache.get(args[0]);

    if (!user) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#2a2a2a")
        .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Invalid User`)
        .setDescription("Please mention a valid user or provide their ID.")
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    }

    const data = await Warn.find({ guildID: message.guild.id, userID: user.id });

    if (!data.length) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.success || "#2b2b2b")
        .setTitle(`${client.emojis.success || "<:success:1393836747653386362>"} No Warnings Found`)
        .setDescription(`User **${user.tag}** has no warnings.`)
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    }

    await Warn.deleteMany({ guildID: message.guild.id, userID: user.id });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.success || "#0d0d0d")
      .setTitle(`${client.emojis.cleared || "<:black_limpeza:1394321227262464041>"} Warnings Cleared`)
      .setDescription(`${client.emojis.dot || "•"} Cleared all warnings for **${user.tag}** (\`${user.id}\`)`)
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
