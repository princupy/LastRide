const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
  name: "vclock",
  description: "<:Locked:1394397475724595342> Lock a voice channel to prevent users from connecting",
  usage: "vclock [channelID]",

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
      Connect: false,
    });

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:Locked:1394397475724595342> VC Locked")
        .setDescription(`Users can no longer connect to <#${channel.id}>`)
        .setFooter({ text: "VC Lock •", iconURL: client.user.displayAvatarURL() })],
    });
  },
};
