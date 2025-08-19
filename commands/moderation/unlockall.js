const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unlockall",
  aliases: ["unlockallchannels", "globalunlock"],
  description: "Unlock all text channels for @everyone (Admin only)",

  run: async (client, message) => {
    // 🔐 Check if user has Administrator permission
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You need **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    const everyone = message.guild.roles.everyone;
    let success = 0;
    let failed = 0;

    const channels = message.guild.channels.cache.filter(c => c.isTextBased() && c.viewable);

    for (const [id, channel] of channels) {
      try {
        await channel.permissionOverwrites.edit(everyone, {
          SendMessages: null,
        });
        success++;
      } catch (e) {
        failed++;
      }
    }

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.success || "#0d0d0d")
      .setTitle(`${client.emojis.unlock || "<:Unlocked:1394397211374125158>"} All Channels Unlocked`)
      .setDescription(`Successfully unlocked **${success}** channels.\nFailed to unlock **${failed}**.`)
      .setFooter({
        text: `Unlocked by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
