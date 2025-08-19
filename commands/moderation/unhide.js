const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unhide",
  aliases: ["unhidechannel"],
  description: "Unhide the current channel for @everyone (admin only)",

  run: async (client, message) => {
    // 🔐 Check if author has Administrator permission
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You need **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    const channel = message.channel;
    const everyone = message.guild.roles.everyone;

    try {
      await channel.permissionOverwrites.edit(everyone, {
        ViewChannel: true,
      });

      const successEmbed = new EmbedBuilder()
        .setColor(client.config.colors.success || "#0d0d0d")
        .setTitle(`${client.emojis.unhide || "<:MekoUnhidden:1394398725970858195>"} Channel Unhidden`)
        .setDescription(`This channel is now **visible** to everyone.`)
        .setFooter({ text: `Unhidden by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.channel.send({ embeds: [successEmbed] });
    } catch (err) {
      console.error(err);
      const errorEmbed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Failed to unhide the channel.`);
      return message.channel.send({ embeds: [errorEmbed] });
    }
  }
};
