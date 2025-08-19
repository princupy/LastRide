const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const Warn = require("../../models/Warn");

module.exports = {
  name: "warn",
  description: "Warn a user",
  aliases: [],
  userPerms: ["Administrator"],

  run: async (client, message, args) => {
    // ✅ Extra check for Administrator
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const permError = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("Only **Administrators** can use this command.")
        .setTimestamp();

      return message.channel.send({ embeds: [permError] });
    }

    const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const reason = args.slice(1).join(" ") || "No reason provided.";

    // ❌ No user provided
    if (!user) {
      const noUser = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0e0e0e")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Please mention a valid user or provide a valid ID.`);
      return message.channel.send({ embeds: [noUser] });
    }

    // ❌ Self warn
    if (user.id === message.author.id) {
      const selfWarn = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0c0c0c")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} You can't warn yourself.`);
      return message.channel.send({ embeds: [selfWarn] });
    }

    // ❌ Can't warn unmanageable users
    if (!user.manageable) {
      const notManageable = new EmbedBuilder()
        .setColor(client.config.colors.error || "#191919")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I can't warn this user. Check role hierarchy.`);
      return message.channel.send({ embeds: [notManageable] });
    }

    // ✅ Save to database
    await Warn.create({
      userID: user.id,
      guildID: message.guild.id,
      moderatorID: message.author.id,
      reason,
    });

    // ✅ Confirmation
    const successEmbed = new EmbedBuilder()
      .setColor(client.config.colors.warning || "#0d0d0d")
      .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} User Warned`)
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
        text: `Warn issued`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [successEmbed] });
  },
};
