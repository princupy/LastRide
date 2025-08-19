const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unlock",
  aliases: ["unlockchannel"],
  description: "Unlock the current channel for @everyone (admin only)",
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
      SendMessages: true,
    });

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.success || "#0d0d0d")
      .setTitle(`${client.emojis.unlock || "<:Unlocked:1394397211374125158>"} Channel Unlocked`)
      .setDescription(`This channel is now **unlocked**. Everyone can send messages again.`)
      .setFooter({ text: `Unlocked by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
