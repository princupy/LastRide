const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "lock",
  aliases: ["lockchannel"],
  description: "Lock the current channel for @everyone (admin only)",
  run: async (client, message) => {
    // 🔒 Check if author has Administrator
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You need **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    const everyoneRole = message.guild.roles.everyone;
    const channel = message.channel;

    await channel.permissionOverwrites.edit(everyoneRole, {
      SendMessages: false,
    });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.warn || "#0d0d0d")
      .setTitle(`${client.emojis.lock || "<:Locked:1394397475724595342>"} Channel Locked`)
      .setDescription(`This channel is now **locked**. Only admins can send messages.`)
      .setFooter({ text: `Locked by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
