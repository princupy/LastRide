const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
  name: "vckickall",
  description: "<:kick:1394330889877721190> Kick all users from your current voice channel",
  usage: "vckickall",

  run: async (client, message) => {
    if (
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers) &&
      !message.member.permissions.has(PermissionFlagsBits.Administrator)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Permission Denied")
            .setDescription("You need `Move Members` or `Administrator` permission."),
        ],
      });
    }

    const voiceChannel = message.member.voice?.channel;
    if (!voiceChannel || voiceChannel.type !== ChannelType.GuildVoice) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Not in a Voice Channel")
            .setDescription("Join a voice channel to use this command."),
        ],
      });
    }

    const members = voiceChannel.members;
    if (!members.size) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> VC Empty")
            .setDescription("There are no users in your voice channel."),
        ],
      });
    }

    try {
      members.forEach((member) => {
        if (!member.user.bot) member.voice.disconnect().catch(() => {});
      });

      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:kick:1394330889877721190> All Users Kicked")
            .setDescription(`Kicked ${members.size} member(s) from <#${voiceChannel.id}>`)
            .setFooter({ text: "VC KickAll • InfinityX", iconURL: client.user.displayAvatarURL() }),
        ],
      });
    } catch (error) {
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Failed to Kick All")
            .setDescription(`Error: \`${error.message}\``),
        ],
      });
    }
  },
};
