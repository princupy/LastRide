const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "nickname",
  aliases: ["setnick", "changenick"],
  description: "Change a member's nickname",

  run: async (client, message, args) => {
    // 🔒 Permission check (Admin OR ManageNicknames)
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.ManageNicknames) &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You need **Manage Nicknames** or **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    // 🔒 Bot permission check
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageNicknames)) {
      const botPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I need **Manage Nicknames** permission to do this.`);
      return message.channel.send({ embeds: [botPerm] });
    }

    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const newNick = args.slice(1).join(" ");

    // ❌ Missing user or nickname
    if (!member || !newNick) {
      const usage = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#2a2a2a")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Usage: \`!nickname @user <new nickname>\``);
      return message.channel.send({ embeds: [usage] });
    }

    // ❌ Trying to nick someone higher or same
    if (message.member.roles.highest.position <= member.roles.highest.position && message.author.id !== message.guild.ownerId) {
      const hierarchy = new EmbedBuilder()
        .setColor(client.config.colors.error || "#2a2a2a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You can't change nickname of someone with a higher or equal role.`);
      return message.channel.send({ embeds: [hierarchy] });
    }

    // ❌ Can't manage that member
    if (!member.manageable) {
      const notManageable = new EmbedBuilder()
        .setColor(client.config.colors.error || "#2a2a2a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I can't change nickname of that user.`);
      return message.channel.send({ embeds: [notManageable] });
    }

    try {
      await member.setNickname(newNick);

      const success = new EmbedBuilder()
        .setColor(client.config.colors.success || "#0d0d0d")
        .setTitle(`${client.emojis.success || "<:success:1393836747653386362>"} Nickname Changed`)
        .addFields(
          {
            name: "User",
            value: `<@${member.id}> (\`${member.id}\`)`,
            inline: true,
          },
          {
            name: "Changed By",
            value: `<@${message.author.id}>`,
            inline: true,
          },
          {
            name: "New Nickname",
            value: `\`${newNick}\``,
            inline: false,
          }
        )
        .setTimestamp();

      return message.channel.send({ embeds: [success] });

    } catch (err) {
      console.error(err);
      const fail = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Failed to change nickname. Maybe I lack permission.`);
      return message.channel.send({ embeds: [fail] });
    }
  },
};
