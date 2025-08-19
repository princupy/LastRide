const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
  name: "vcunlock",
  description: "<:Unlocked:1394397211374125158> Unlock a voice channel so users can join again",
  usage: "vcunlock [channelID]",

  run: async (client, message, args) => {
    if (
      !message.member.permissions.has(PermissionFlagsBits.ManageChannels) &&
      !message.member.permissions.has(PermissionFlagsBits.Administrator)
    ) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:error:1393836926234132493> Permission Denied")
          .setDescription("You need `Manage Channels` or `Administrator` permission.")],
      });
    }

    const channel = args[0]
      ? message.guild.channels.cache.get(args[0])
      : message.member.voice?.channel;

    if (!channel || channel.type !== ChannelType.GuildVoice) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:error:1393836926234132493> Invalid Voice Channel")
          .setDescription("Either provide a valid VC ID or be in a VC.")],
      });
    }

    await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      Connect: true,
    });

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:Unlocked:1394397211374125158> VC Unlocked")
        .setDescription(`Users can now join <#${channel.id}>`)
        .setFooter({ text: "VC Unlock •", iconURL: client.user.displayAvatarURL() })],
    });
  },
};
